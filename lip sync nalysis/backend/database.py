import json
import os
import time
from datetime import datetime, timedelta

DB_FILE = "user_data.json"

def load_data():
    if not os.path.exists(DB_FILE):
        return {
            "streak": 0,
            "last_practice_date": None,
            "total_sessions": 0,
            "history": [],
            "profile": {
                "preferred_accent": "en-US",
                "mode": "free",
                "goal": "Improve fluency"
            }
        }
    try:
        with open(DB_FILE, "r") as f:
            data = json.load(f)
            if "profile" not in data:
                data["profile"] = {"preferred_accent": "en-US", "mode": "free", "goal": "Improve fluency"}
            return data
    except:
         return {"streak": 0, "last_practice_date": None, "total_sessions": 0, "history": [], "profile": {"preferred_accent": "en-US", "mode": "free", "goal": "Improve fluency"}}

def save_data(data):
    with open(DB_FILE, "w") as f:
        json.dump(data, f, indent=4)

def update_streak(data):
    today = datetime.now().date().isoformat()
    last_date = data.get("last_practice_date")
    
    if last_date == today:
        return data
    
    if last_date:
        last = datetime.fromisoformat(last_date).date()
        curr = datetime.now().date()
        if (curr - last).days == 1:
            data["streak"] += 1
        elif (curr - last).days > 1:
            data["streak"] = 1
    else:
        data["streak"] = 1
        
    data["last_practice_date"] = today
    data["total_sessions"] += 1
    return data

def log_training_data(transcript, audio_score, lip_score, language):
    csv_file = "training_data.csv"
    exists = os.path.exists(csv_file)
    try:
        with open(csv_file, "a", encoding="utf-8") as f:
            if not exists:
                f.write("timestamp,transcript,audio_score,lip_score,language\n")
            timestamp = datetime.now().isoformat()
            clean_t = str(transcript).replace('"', '""').replace("\n", " ")
            f.write(f'"{timestamp}","{clean_t}",{audio_score},{lip_score},"{language}"\n')
    except:
        pass

def get_stats():
    data = load_data()
    history = data.get("history", [])
    
    total_score = 0.0
    valid_count = 0
    if isinstance(history, list):
        for item in history:
            if isinstance(item, dict):
                s = item.get("s", 0)
                if s:
                    total_score += float(s)
                    valid_count += 1
                    
    avg = total_score / valid_count if valid_count > 0 else 0.0
    
    return {
        "history": history,
        "average_score": int(avg),
        "total_sessions": valid_count,
        "streak": int(data.get("streak", 0)),
        "profile": data.get("profile")
    }

def update_profile(profile_data):
    data = load_data()
    data["profile"] = profile_data
    save_data(data)

def add_session_result(score, mode, feedback, audio_score=None, lip_score=None, transcript="", language="en-US"):
    data = load_data()
    data = update_streak(data)
    
    # Store full feedback list (up to 5 items) so HistoryPage can display them
    feedback_list = list(feedback[:5]) if isinstance(feedback, (list, tuple)) else [str(feedback)]
    
    entry = {
        "s": int(score),
        "m": str(mode),
        "f": feedback_list,          # full list for rich display
        "t": int(time.time()),
        "l": str(language),
        "as": int(audio_score or 0),
        "ls": int(lip_score or 0),
        "tr": str(transcript),
    }
    
    if "history" not in data: data["history"] = []
    data["history"].append(entry)
    
    # Increased storage capacity: keep last 500 sessions
    MAX_HISTORY = 500
    if len(data["history"]) > MAX_HISTORY:
        data["history"] = data["history"][-MAX_HISTORY:]
        
    save_data(data)
    print(f"--- DEBUG: Saved Session. Score: {score}, Transcript Length: {len(transcript)} ---")
    
    if score > 70 and len(transcript) > 5:
        log_training_data(transcript, audio_score, lip_score, language)
    return data
