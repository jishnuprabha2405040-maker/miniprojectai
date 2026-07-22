from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import json
import base64
from audio_analysis import analyze_audio
import database
import asyncio
from deep_translator import GoogleTranslator
import time

app = FastAPI()

# Simple translation cache
translation_cache = {}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "API Running"}

@app.get("/api/accent-lessons")
def get_accent_lessons():
    try:
        with open("data/accent_lessons.json", "r") as f:
            return json.load(f)
    except:
        return []

from g2p_en import G2p
import string
g2p_lesson = G2p()

@app.get("/api/generate-lesson")
def generate_dynamic_lesson(word: str):
    """Dynamically generate an AccentIQ lesson for ANY word."""
    word = word.strip().lower()
    if not word: return {}
    
    phonemes = g2p_lesson(word)
    clean = [p for p in phonemes if p.strip() and p not in string.punctuation]
    correct_phonetic = " ".join(clean).lower()
    
    # Simulate a generic Indian English MTI (Mother Tongue Influence) Accent
    accented_phonemes = []
    for p in clean:
        if p == 'V': accented_phonemes.append('W')
        elif p == 'W': accented_phonemes.append('V')
        elif p == 'TH': accented_phonemes.append('D')
        elif p == 'DH': accented_phonemes.append('D')
        elif p == 'Z': accented_phonemes.append('S')
        elif p == 'ZH': accented_phonemes.append('JH')
        else: accented_phonemes.append(p)
    
    if len(accented_phonemes) > 1 and clean[0] == 'S' and clean[1] not in ['AA', 'AE', 'AH', 'IY', 'UW', 'OW', 'EY', 'EH']:
        accented_phonemes.insert(0, 'IH') # "iskool" effect
    
    accented_phonetic = " ".join(accented_phonemes).lower()
    
    return {
        "category": "India Accent",
        "input": word.capitalize(),
        "region": "Dynamic AI",
        "native_pronunciation": {
            "phonetic": accented_phonetic,
            "mother_tongue_influence": f"Direct translation of phonetic structure for '{word}', replacing soft TH with D, and neutralizing specific English vowels.",
            "common_errors": [
                "Substituting specific fricatives (V/W, TH/D).",
                "Altering vowel length or adding prefix sounds."
            ]
        },
        "correct_pronunciation": {
            "phonetic": correct_phonetic,
            "syllable_break": word,
            "stress_pattern": "Standard",
            "tips": f"Focus on matching the exact consonants: /{correct_phonetic}/"
        },
        "variants": {
            "accented": word,
            "correct": word
        },
        "example_sentences": [
            {
                "sentence": f"Let's practice the word {word}.",
                "native_way": f"Let's practice the word {word}.",
                "correct_way": f"Let's practice the word {word}."
            }
        ]
    }

@app.get("/api/progress")
def get_progress():
    return database.get_stats()

from pydantic import BaseModel
class HistoryPayload(BaseModel):
    score: int
    mode: str
    feedback: list
    audio_score: int
    lip_score: int
    transcript: str
    language: str

@app.post("/api/save-history")
def save_history(payload: HistoryPayload):
    try:
        database.add_session_result(
            payload.score, payload.mode, payload.feedback,
            audio_score=payload.audio_score, lip_score=payload.lip_score,
            transcript=payload.transcript, language=payload.language
        )
        return {"status": "success"}
    except Exception as e:
        print(f"History Save Error: {e}")
        return {"status": "error"}

# Global sessions tracking for summarization
session_data = {}

def summarize_long_transcript(transcript):
    """Simple rule-based summarization for >1hr sessions to save space."""
    if len(transcript) < 500: return transcript
    words = transcript.split()
    # Keep first and last segments + middle keywords
    summary = words[:50] + ["..."] + words[len(words)//2 : len(words)//2 + 20] + ["..."] + words[-50:]
    return " ".join(summary)

@app.websocket("/ws/analyze")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    latest_lip_data = {}
    session_id = id(websocket)
    session_data[session_id] = {"start": time.time(), "transcript": ""}
    
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            
            # Handle rating if sent
            if payload.get("type") == "rate_feedback":
                print(f"User rated feedback: {payload.get('rating')}")
                continue

            audio_b64 = payload.get("audio")
            if "lip_data" in payload:
                latest_lip_data = payload["lip_data"]
                
            lip_data_buffer = payload.get("lip_data_buffer", [])
            mode = payload.get("mode", "free")
            target_text = payload.get("target_text", "")
            language = payload.get("language", "en-US")

            start_time = time.time()
            
            if not audio_b64 or len(audio_b64) < 10:
                await websocket.send_json({"type": "result", "transcript": "", "feedback": [], "score": None})
                continue

            try:
                if "base64," in audio_b64: audio_b64 = audio_b64.split("base64,")[1]
                audio_bytes = base64.b64decode(audio_b64)
            except: continue

            # 3. Analyze Audio
            analysis = await asyncio.to_thread(
                analyze_audio, audio_bytes, mode=mode, target_text=target_text,
                lip_data=latest_lip_data, lip_data_buffer=lip_data_buffer, language=language
            )

            # Update session transcript
            new_text = analysis.get("transcript", "")
            if new_text and session_id in session_data:
                current_transcript = str(session_data[session_id].get("transcript", ""))
                session_data[session_id]["transcript"] = current_transcript + " " + (new_text if isinstance(new_text, str) else "")
            
            # 4. Adaptive Difficulty
            stats = database.get_stats()
            avg_score = 70
            if stats.get("history"):
                scores = [h.get("s", 0) for h in stats["history"] if h.get("s")]
                if scores: avg_score = sum(scores) / len(scores)
            
            difficulty_multiplier = 1.0
            if avg_score > 85: difficulty_multiplier = 0.9 # Harder
            elif avg_score < 50: difficulty_multiplier = 1.2 # Easier

            # 5. Prepare Response
            audio_accuracy = float(analysis.get("audio_score", 0)) * difficulty_multiplier
            lip_score = float(analysis.get("lip_score", 100))
            
            transcript = str(analysis.get("transcript", ""))
            final_score = int((audio_accuracy * 0.6) + (lip_score * 0.4)) if transcript and transcript.strip() else None

            response = {
                "type": "result",
                "pronunciation": analysis.get("pronunciation_status", "Checking..."),
                "accent": analysis.get("accent_detected", "Scanning..."),
                "transcript": transcript,
                "score": final_score,
                "audio_score_val": int(audio_accuracy),
                "lip_score_val": int(lip_score)
            }

            if final_score is not None:
                if final_score >= 90: response["grade"] = "S"
                elif final_score >= 80: response["grade"] = "A"
                elif final_score >= 65: response["grade"] = "B"
                else: response["grade"] = "C"

            feedback_list = list(analysis.get("overall_feedback", []))
            response["feedback"] = feedback_list

            # 6. Session Management (Long Sessions > 1hr)
            if session_id in session_data:
                start_ts = session_data[session_id].get("start")
                if start_ts:
                    elapsed = time.time() - float(start_ts)
                    if elapsed > 3600: # 1 hour
                        full_transcript = str(session_data[session_id].get("transcript", ""))
                        summarized = summarize_long_transcript(full_transcript)
                        session_data[session_id]["transcript"] = summarized
                        print("Session summarized to save space.")

            await websocket.send_json(response)

    except WebSocketDisconnect:
        if session_id in session_data:
            session_data.pop(session_id, None)
        print("WS Disconnected")
    except Exception as e:
        print(f"WS Error: {e}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
