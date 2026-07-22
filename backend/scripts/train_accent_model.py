import os
import numpy as np
import librosa
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DATASET_DIR = "dataset"
MODEL_PATH = "accent_classifier.pkl"
LANGUAGES = ["en-US", "en-GB", "en-AU", "ru-RU"]

def extract_features(file_path):
    try:
        y, sr = librosa.load(file_path, sr=16000, duration=5)
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        return np.mean(mfccs.T, axis=0)
    except Exception as e:
        logger.error(f"Error processing {file_path}: {e}")
        return None

def train_model():
    X = []
    y = []

    # 1. Collect real data from dataset folder
    found_real_data = False
    for lang in LANGUAGES:
        lang_dir = os.path.join(DATASET_DIR, lang)
        if os.path.exists(lang_dir):
            for file in os.listdir(lang_dir):
                if file.endswith(".wav"):
                    feat = extract_features(os.path.join(lang_dir, file))
                    if feat is not None:
                        X.append(feat)
                        y.append(lang)
                        found_real_data = True

    # 2. If no real data, generate synthetic samples for demonstration
    if not found_real_data:
        logger.info("No real data found in 'dataset/'. Generating synthetic samples for demo...")
        for i, lang in enumerate(LANGUAGES):
            for _ in range(50):
                # Create synthetic MFCC-like features with different means per language
                base_feat = np.array([-200, 120, -20, 30, -10, 5, -5, 2, -2, 1, -1, 0, 0], dtype=np.float32)
                noise = np.random.normal(0, 10, 13)
                # Shift features based on language "accent signature"
                shift = i * 15 
                X.append(base_feat + shift + noise)
                y.append(lang)

    X = np.array(X)
    y = np.array(y)

    # 3. Train
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)

    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    logger.info(f"Model trained with accuracy: {acc * 100:.2f}%")

    # 4. Save
    joblib.dump(clf, MODEL_PATH)
    logger.info(f"Model saved to {MODEL_PATH}")

if __name__ == "__main__":
    if not os.path.exists(DATASET_DIR):
        os.makedirs(DATASET_DIR)
    train_model()
