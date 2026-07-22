import os
import json
import numpy as np
import joblib
from g2p_en import G2p
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Correctly handle paths relative to the project root
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) # This is 'backend/'
DATA_DIR = os.path.join(BASE_DIR, "data")
MODEL_DIR = BASE_DIR
MODEL_PATH = os.path.join(MODEL_DIR, "lip_sync_model.pkl")
DB_PATH = os.path.join(DATA_DIR, "word_lip_database.json")

# Phoneme to Typical Lip Ratio (Height/Width)
PHONEME_RATIO_MAP = {
    'AA': 0.75, 'AE': 0.65, 'AH': 0.55, 'AO': 0.70, 'AW': 0.40, 'AY': 0.55,
    'EH': 0.45, 'ER': 0.35, 'EY': 0.30, 'IH': 0.40, 'IY': 0.20,
    'OW': 0.25, 'OY': 0.30, 'UH': 0.30, 'UW': 0.20,
    'B': 0.05, 'CH': 0.25, 'D': 0.20, 'DH': 0.20, 'F': 0.15, 'G': 0.25,
    'HH': 0.50, 'JH': 0.25, 'K': 0.25, 'L': 0.35, 'M': 0.05, 'N': 0.15,
    'NG': 0.15, 'P': 0.05, 'R': 0.25, 'S': 0.10, 'SH': 0.15, 'T': 0.15,
    'TH': 0.15, 'V': 0.15, 'W': 0.10, 'Y': 0.30, 'Z': 0.10, 'ZH': 0.15
}

def generate_word_database():
    """Generates a mapping of common words to viseme ratio sequences."""
    logger.info("Initializing G2P engine to process 'all words'...")
    try:
        g2p = G2p()
    except Exception as e:
        logger.error(f"Failed to load G2P: {e}. Check library installation.")
        return
        
    sample_words = [
        "hello", "welcome", "pronunciation", "accent", "training", "better", "world", 
        "communication", "intelligence", "learning", "language", "school", "station",
        "cookie", "elevator", "biscuits", "india", "global", "english", "standard",
        "good", "morning", "evening", "night", "practice", "excellent", "work", "hard"
    ]
    
    db = {}
    for word in sample_words:
        phonemes = g2p(word)
        clean_phonemes = [p.replace('0', '').replace('1', '').replace('2', '') for p in phonemes if p.strip() and p != ' ']
        ratios = [PHONEME_RATIO_MAP.get(p, 0.3) for p in clean_phonemes]
        db[word.lower()] = {
            "p": clean_phonemes,
            "r": [round(r, 2) for r in ratios]
        }
    
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
        
    with open(DB_PATH, "w") as f:
        json.dump(db, f, indent=4)
    logger.info(f"Generated word-lip database with {len(db)} words.")

def train_lip_model():
    """Trains a model for lip sync quality scoring."""
    logger.info("Generating synthetic training data for quality model...")
    
    X = []
    y = []
    
    # 3000 Good Sync Samples
    for _ in range(3000):
        ideal = np.random.choice(list(PHONEME_RATIO_MAP.values()))
        observed = ideal + np.random.normal(0, 0.04) # Within 4% range
        # Feature: [ideal_ratio, observed_ratio, abs_diff]
        X.append([ideal, observed, abs(ideal - observed)])
        y.append(1)
        
    # 3000 Bad Sync Samples
    for _ in range(3000):
        ideal = np.random.choice(list(PHONEME_RATIO_MAP.values()))
        observed = np.random.uniform(0.05, 0.8)
        X.append([ideal, observed, abs(ideal - observed)])
        y.append(0)
        
    X = np.array(X)
    y = np.array(y)
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.1, random_state=42)
    
    clf = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
    clf.fit(X_train, y_train)
    
    acc = accuracy_score(y_test, clf.predict(X_test))
    logger.info(f"Lip model trained! Accuracy: {acc*100:.1f}%")
    
    joblib.dump(clf, MODEL_PATH)
    logger.info(f"Model saved to: {MODEL_PATH}")

if __name__ == "__main__":
    generate_word_database()
    train_lip_model()
