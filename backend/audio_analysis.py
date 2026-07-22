import joblib
import librosa
import numpy as np
import speech_recognition as sr
import io
import tempfile
import os
import json
import base64
from scipy.io import wavfile
from pydub import AudioSegment
import traceback
from textblob import TextBlob
import Levenshtein
import logging
import shutil
from datetime import datetime
import time

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("backend_debug.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Constants
DATASET_DIR = "dataset"
ACCENT_MODEL_PATH = "accent_classifier.pkl"
LIP_MODEL_PATH = "lip_sync_model.pkl"
LIP_DB_PATH = "data/word_lip_database.json"

# Global Models/Engines
accent_clf = None
lip_sync_clf = None
word_lip_db = {}
g2p_engine = None

if not os.path.exists(DATASET_DIR):
    os.makedirs(DATASET_DIR)
if not os.path.exists("data"):
    os.makedirs("data")

# Load Models
try:
    if os.path.exists(ACCENT_MODEL_PATH):
        accent_clf = joblib.load(ACCENT_MODEL_PATH)
    if os.path.exists(LIP_MODEL_PATH):
        lip_sync_clf = joblib.load(LIP_MODEL_PATH)
    if os.path.exists(LIP_DB_PATH):
        with open(LIP_DB_PATH, "r") as f:
            word_lip_db = json.load(f)
except Exception as e:
    logger.error(f"Error loading models: {e}")

def check_ffmpeg():
    if shutil.which("ffmpeg") is None:
        logger.error("ffmpeg not found in PATH.")
        return False
    return True

REGIONAL_WORDS = {
    "en-US": {"biscuit": "cookie", "flat": "apartment", "chips": "fries", "lift": "elevator", "petrol": "gas", "rubber": "eraser"},
    "en-GB": {"cookie": "biscuit", "apartment": "flat", "fries": "chips", "elevator": "lift", "gas": "petrol", "eraser": "rubber"},
    "en-AU": {"cookie": "biscuit", "ketchup": "tomato sauce", "flip-flops": "thongs", "truck": "ute", "gas": "petrol"},
    "ru-RU": {"спасибо": "благодарю", "машина": "автомобиль"},
    "en-IN-TN": {"school": "ischool", "standard": "istandard", "stop": "istop"},
    "en-IN-PB": {"station": "estation", "school": "eschol", "spoon": "espoon"}
}

ACCENT_HINTS = {
    "ru-RU": ["Tip: Roll your 'r' sounds firmly.", "Tip: Palatalize consonants before 'i' or 'e' sounds."],
    "en-GB": ["Tip: Adopt a non-rhotic 'r' (silent at the end of words like 'car').", "Tip: Use a crisp 't' sound in the middle of words."],
    "en-US": ["Tip: Fully pronounce 'r' sounds inside words.", "Tip: Use a flap 'd' sound for 't' between vowels."],
    "en-AU": ["Tip: Elongate vowels towards 'ai' sounds.", "Tip: Keep final 'r' sounds silent/vocalic."],
    "en-IN-TN": ["Tip: Avoid adding an 'i' sound before words starting with 'S'.", "Tip: Keep vowel sounds short and crisp."],
    "en-IN-PB": ["Tip: Avoid adding an 'e' sound before 'st' and 'sp' clusters.", "Tip: Differentiate between 'v' and 'w' sounds clearly."],
    "en-IN-WB": ["Tip: Open your mouth more for 'a' sounds to avoid rounding into 'o'.", "Tip: Clear distinction between 'sh' and 's' is important."]
}

def get_word_visemes(word):
    """Gets the expected viseme ratio sequence for a word, using DB or G2P."""
    global g2p_engine
    word = word.lower()
    if word in word_lip_db:
        return word_lip_db[word]["r"]
    
    # Fallback to G2P for 'all words in the world'
    try:
        from g2p_en import G2p
        if g2p_engine is None: g2p_engine = G2p()
        phonemes = g2p_engine(word)
        clean = [p.replace('0','').replace('1','').replace('2','') for p in phonemes if p.strip()]
        
        PR_MAP = {
            'AA': 0.75, 'AE': 0.65, 'AH': 0.55, 'AO': 0.70, 'AW': 0.40, 'AY': 0.55,
            'EH': 0.45, 'ER': 0.35, 'EY': 0.30, 'IH': 0.40, 'IY': 0.20,
            'OW': 0.25, 'OY': 0.30, 'UH': 0.30, 'UW': 0.20,
            'B': 0.05, 'CH': 0.25, 'D': 0.20, 'DH': 0.20, 'F': 0.15, 'G': 0.25,
            'HH': 0.50, 'JH': 0.25, 'K': 0.25, 'L': 0.35, 'M': 0.05, 'N': 0.15,
            'NG': 0.15, 'P': 0.05, 'R': 0.25, 'S': 0.10, 'SH': 0.15, 'T': 0.15,
            'TH': 0.15, 'V': 0.15, 'W': 0.10, 'Y': 0.30, 'Z': 0.10, 'ZH': 0.15
        }
        return [PR_MAP.get(p, 0.3) for p in clean]
    except Exception as e:
        logger.error(f"G2P Error: {e}")
        return [0.3] * len(word)

def analyze_audio(audio_bytes, mode="free", target_text="", lip_data=None, lip_data_buffer=None, language="en-US"):
    if lip_data is None: lip_data = {}
    if lip_data_buffer is None: lip_data_buffer = []

    temp_webm = None
    temp_wav = None

    result_data = {
        "pronunciation_status": "Analyzing...",
        "accent_detected": "Unknown",
        "transcript": "",
        "overall_feedback": [],
        "lip_status": "Good",
        "lip_score": 100,
        "score": 0,
        "audio_score": 0
    }

    try:
        if not audio_bytes or len(audio_bytes) < 100:
            result_data["overall_feedback"] = ["Speak louder."]
            return result_data

        with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tf:
            tf.write(audio_bytes)
            temp_webm = tf.name
        temp_wav = str(temp_webm).replace(".webm", ".wav")
        
        if not check_ffmpeg():
             result_data["overall_feedback"] = ["FFmpeg error."]
             return result_data

        audio = AudioSegment.from_file(temp_webm)
        audio = audio.set_frame_rate(16000).set_channels(1)
        audio.export(temp_wav, format="wav")

        sample_rate, data = wavfile.read(temp_wav)
        y = data.astype(np.float32) / 32768.0
        
        # Limit to last 5 seconds for efficiency
        samples_5s = 16000 * 5
        if len(y) > samples_5s:
            y = y[-samples_5s:]
        
        audio_duration = float(len(data)) / float(sample_rate)
        rms = float(np.sqrt(np.mean(y**2))) if len(y) > 0 else 0.0
        feedback_points = []
        
        # 1. Accent Detection
        if accent_clf and len(y) > 2000:
            try:
                mfccs = librosa.feature.mfcc(y=y, sr=sample_rate, n_mfcc=13)
                feat = np.mean(mfccs.T, axis=0).reshape(1, -1)
                ml_accent = accent_clf.predict(feat)[0]
                result_data["accent_detected"] = str(ml_accent)
            except: pass

        if result_data["accent_detected"] == "Unknown":
            try:
                pitch_mean = float(np.mean(librosa.feature.spectral_centroid(y=y, sr=sample_rate)[0]))
                if pitch_mean > 2500: result_data["accent_detected"] = f"{language} (High)"
                elif pitch_mean < 1200: result_data["accent_detected"] = f"{language} (Deep)"
                else: result_data["accent_detected"] = f"{language} (Native Flow)"
            except: pass

        # 2. Speech Recognition
        transcript = ""
        offset_time = 0.0
        confidence = 0.8
        
        # Lowered threshold from 0.005 to 0.001 for better sensitivity
        if rms > 0.001: 
            recognizer = sr.Recognizer()
            try:
                with sr.AudioFile(temp_wav) as source:
                    audio_data = recognizer.record(source)
                    res = recognizer.recognize_google(audio_data, language=language, show_all=True)
                    if isinstance(res, dict) and 'alternative' in res:
                        item = res['alternative'][0]
                        transcript = str(item.get('transcript', ""))
                        confidence = float(item.get('confidence', 0.8))
            except sr.UnknownValueError:
                logger.info("Speech Recognition: No speech detected")
            except sr.RequestError as e:
                logger.error(f"Speech Recognition: API Request error: {e}")
            except Exception as e:
                logger.error(f"Speech Recognition: Unexpected error: {e}")
        else:
            feedback_points.append("Please speak closer to the microphone.")

        result_data["transcript"] = transcript
        
        # 3. Audio Scoring
        score = 0
        if mode in ["word", "challenge"] and target_text:
            similarity = float(Levenshtein.ratio(transcript.lower(), target_text.lower()))
            score = int(similarity * 100)
            if score > 80: 
                feedback_points.append("Excellent pronunciation!")
                result_data["pronunciation_status"] = "Native Precision"
            elif score > 40: 
                feedback_points.append(f"Almost! You said '{transcript}'.")
                result_data["pronunciation_status"] = "Good Articulation"
            else: 
                feedback_points.append(f"Try again. Target: {target_text}")
                result_data["pronunciation_status"] = "Practicing..."
        elif mode == "sentence" and target_text:
            similarity = float(Levenshtein.ratio(transcript.lower(), target_text.lower()))
            score = int(similarity * 100)
            if score < 70: 
                feedback_points.append("Try to follow the sentence rhythm.")
                result_data["pronunciation_status"] = "Rhythm Training"
            else:
                result_data["pronunciation_status"] = "Fluent Flow"
        else:
            audio_part = float(confidence) * 100.0
            len_part = float(min(15, len(transcript.split()) * 2))
            score = int(min(100.0, audio_part + len_part))
            if score > 70: result_data["pronunciation_status"] = "Natural Speech"
            else: result_data["pronunciation_status"] = "Capturing Audio..."
        
        if not transcript:
            score = int(40 if rms > 0.05 else 0)
            if rms > 0.05: result_data["pronunciation_status"] = "Voice Detected"
            else: result_data["pronunciation_status"] = "Silence"

        # 4. Lip Sync Analysis (ML Model)
        lip_score = 100
        words = transcript.lower().split()
        if words and lip_data_buffer and lip_sync_clf:
            lip_data_buffer.sort(key=lambda x: x.get('time', 0))
            time_per_word = audio_duration / float(len(words))
            
            total_matches = 0
            total_tests = 0
            open_more_words = set()
            too_open_words = set()
            
            for i, word in enumerate(words):
                word_start = float(i) * time_per_word
                word_end = float(i + 1) * time_per_word
                
                ideal_ratios = get_word_visemes(word)
                observed_window = [float(d.get('ratio', 0)) for d in lip_data_buffer 
                                   if word_start - 0.1 <= float(d.get('time', 0)) <= word_end + 0.1]
                
                if not observed_window: continue
                
                sub_segments = np.array_split(observed_window, len(ideal_ratios))
                for idx, ideal in enumerate(ideal_ratios):
                    if len(sub_segments[idx]) == 0: continue
                    obs_avg = float(np.mean(sub_segments[idx]))
                    
                    pred = lip_sync_clf.predict([[ideal, obs_avg, abs(ideal - obs_avg)]])[0]
                    total_matches += int(pred)
                    total_tests += 1
                    
                    if pred == 0:
                        if ideal > obs_avg + 0.2: open_more_words.add(word)
                        elif ideal < obs_avg - 0.2: too_open_words.add(word)

            if open_more_words:
                feedback_points.append(f"Open mouth more for: {', '.join(list(open_more_words)[:3])}")
            if too_open_words:
                feedback_points.append(f"Lips too open for: {', '.join(list(too_open_words)[:3])}")

            if total_tests > 0:
                lip_score = int((total_matches / total_tests) * 100)

        # 5. Result Synthesis
        if language in ACCENT_HINTS:
            for hint in ACCENT_HINTS[language]:
                if len(feedback_points) < 4: feedback_points.append(hint)

        result_data["lip_score"] = int(max(0, lip_score))
        result_data["audio_score"] = int(score)
        result_data["score"] = int((score * 0.6) + (lip_score * 0.4)) if transcript else 0
        
        # Clean and combine feedback into a single line
        unique_fb = []
        for fb in feedback_points:
            if fb not in unique_fb and len(unique_fb) < 2:
                unique_fb.append(str(fb))
                
        combined_feedback = " • ".join(unique_fb) if unique_fb else "Keep practicing, you're doing great!"
        
        result_data["overall_feedback"] = [combined_feedback]
        
        return result_data

    except Exception:
        logger.error(traceback.format_exc())
        return result_data
    finally:
        for f in [temp_webm, temp_wav]:
            if f and os.path.exists(f):
                try: os.remove(f)
                except: pass
