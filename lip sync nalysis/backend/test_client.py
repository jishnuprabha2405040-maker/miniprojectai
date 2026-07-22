import asyncio
import websockets
import json
import base64
import os
import wave

import logging

# Configure logging
logging.basicConfig(level=logging.INFO, filename="client_debug.log", filemode="w")

def create_dummy_wav():
    # Create a small dummy wav file
    import numpy as np
    from scipy.io import wavfile
    
    sample_rate = 44100
    duration = 1 # seconds
    frequency = 440
    
    t = np.linspace(0, duration, int(sample_rate * duration), endpoint=False)
    x = 0.5 * np.sin(2 * np.pi * frequency * t)
    
    wav_path = "test_audio.wav"
    wavfile.write(wav_path, sample_rate, (x * 32767).astype(np.int16))
    return wav_path

async def test_client():
    uri = "ws://localhost:8001/ws/analyze"
    
    # Create dummy wav if not exists
    if not os.path.exists("test_audio.wav"):
        create_dummy_wav()
        
    with open("test_audio.wav", "rb") as f:
        audio_data = f.read()
        audio_b64 = base64.b64encode(audio_data).decode("utf-8")
        
    try:
        async with websockets.connect(uri) as websocket:
            logging.info("Connected to WebSocket")
            
            # Simulating specific scenarios based on args
            lip_data = {}
            import sys
            if len(sys.argv) > 1 and sys.argv[1] == "lip_issue":
                lip_data = {"issue": "Mouth too flat/closed", "ratio": 0.05}
            
            payload = {
                "audio": "data:audio/wav;base64," + audio_b64,
                "mode": "free",
                "target_text": "",
                "lip_data": lip_data
            }
            
            await websocket.send(json.dumps(payload))
            logging.info(f"Sent audio data with lip_data: {lip_data}")
            
            while True:
                response = await websocket.recv()
                data = json.loads(response)
                logging.info(f"Received: {json.dumps(data, indent=2)}")
                
                # Check for "Please record audio" in silence case coverage
                if data.get("transcript") == "Please record audio...":
                    logging.info("Silence detected successfully.")
                    break
                    
                if data.get("type") == "result" and (data.get("transcript") or data.get("pronunciation") != "Listening..."):
                    break
                    
    except Exception as e:
        logging.error(f"Connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_client())
