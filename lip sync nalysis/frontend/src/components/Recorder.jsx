import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors } from '@mediapipe/drawing_utils';

const MAX_RECORDING_MINUTES = 10;
const MAX_RECORDING_MS = MAX_RECORDING_MINUTES * 60 * 1000;

const Recorder = ({ onAudioData, onLipData, onStop, onStart }) => {
    const webcamRef = useRef(null);
    const canvasRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const [isRecording, setIsRecording] = useState(false);
    const isRecordingRef = useRef(false);
    const lipDataBufferRef = useRef([]);
    const chunksRef = useRef([]); // Store all chunks for cumulative sending
    const recordingStartTimeRef = useRef(0);
    const maxTimerRef = useRef(null); // Auto-stop after MAX_RECORDING_MINUTES

    const [cameraReady, setCameraReady] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0); // seconds elapsed
    const timerDisplayRef = useRef(null);

    // Initialize MediaPipe Face Mesh
    useEffect(() => {
        let camera = null;
        let faceMesh = null;
        let isMounted = true;

        const init = async () => {
            faceMesh = new FaceMesh({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
            });

            faceMesh.setOptions({
                maxNumFaces: 1,
                refineLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5,
            });

            faceMesh.onResults(onResults);

            const startCamera = () => {
                if (!isMounted) return;
                if (webcamRef.current && webcamRef.current.video) {
                    camera = new Camera(webcamRef.current.video, {
                        onFrame: async () => {
                            if (webcamRef.current && webcamRef.current.video) {
                                await faceMesh.send({ image: webcamRef.current.video });
                            }
                        },
                        width: 640,
                        height: 480
                    });
                    camera.start().then(() => {
                        if (isMounted) setCameraReady(true);
                    });
                } else {
                    setTimeout(startCamera, 500);
                }
            };

            startCamera();
        };

        init();

        return () => {
            isMounted = false;
            if (camera) camera.stop();
            if (faceMesh) faceMesh.close();
        };
    }, []);

    const onResults = (results) => {
        if (!canvasRef.current) return;
        const canvasCtx = canvasRef.current.getContext('2d');
        canvasCtx.save();
        canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

        if (results.multiFaceLandmarks) {
            for (const landmarks of results.multiFaceLandmarks) {
                drawConnectors(canvasCtx, landmarks, FaceMesh.FACEMESH_TESSELATION,
                    { color: 'rgba(255, 255, 255, 0.2)', lineWidth: 1 });
                drawConnectors(canvasCtx, landmarks, FaceMesh.FACEMESH_LIPS,
                    { color: '#3B82F6', lineWidth: 3 });

                const upper = landmarks[13];
                const lower = landmarks[14];
                const left = landmarks[61];
                const right = landmarks[291];

                if (upper && lower && left && right) {
                    const height = Math.abs(upper.y - lower.y);
                    const width = Math.abs(left.x - right.x);
                    const ratio = height / width;

                    onLipData({ ratio, height, width });

                    if (isRecordingRef.current) {
                        const timeOffset = (Date.now() - recordingStartTimeRef.current) / 1000.0;
                        lipDataBufferRef.current.push({ time: timeOffset, ratio });
                    }
                }
            }
        }
        canvasCtx.restore();
    };

    const startRecording = async () => {
        setIsRecording(true);
        isRecordingRef.current = true;
        lipDataBufferRef.current = [];
        chunksRef.current = [];
        recordingStartTimeRef.current = Date.now();
        setRecordingTime(0);
        if (onStart) onStart();

        // Live timer display update every second
        timerDisplayRef.current = setInterval(() => {
            const elapsed = Math.floor((Date.now() - recordingStartTimeRef.current) / 1000);
            setRecordingTime(elapsed);
        }, 1000);

        // Auto-stop after MAX_RECORDING_MINUTES
        maxTimerRef.current = setTimeout(() => {
            console.log(`Auto-stopping recording after ${MAX_RECORDING_MINUTES} minutes.`);
            stopRecording();
        }, MAX_RECORDING_MS);

        try {
            const audioStream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                } 
            });
            let mimeType = 'audio/webm';
            if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                mimeType = 'audio/webm;codecs=opus';
            }

            // Increased bitrate for clearer speech recognition
            const recorder = new MediaRecorder(audioStream, {
                mimeType,
                audioBitsPerSecond: 128000, 
            });
            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                    // Create a valid cumulative blob (includes the header)
                    const blob = new Blob(chunksRef.current, { type: mimeType });
                    const reader = new FileReader();
                    reader.readAsDataURL(blob);
                    reader.onloadend = () => {
                        if (isRecordingRef.current) {
                            onAudioData(reader.result, lipDataBufferRef.current);
                        }
                    };
                }
            };

            // Request data every 1.5s for real-time feedback
            recorder.start(1500);

        } catch (err) {
            console.error("Mic access denied:", err);
            setIsRecording(false);
            isRecordingRef.current = false;
            clearInterval(timerDisplayRef.current);
            clearTimeout(maxTimerRef.current);
        }
    };

    const stopRecording = () => {
        setIsRecording(false);
        isRecordingRef.current = false;
        clearInterval(timerDisplayRef.current);
        clearTimeout(maxTimerRef.current);
        setRecordingTime(0);
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        if (onStop) onStop();
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const remainingSeconds = MAX_RECORDING_MINUTES * 60 - recordingTime;
    const progressPct = (recordingTime / (MAX_RECORDING_MINUTES * 60)) * 100;

    return (
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video ring-4 ring-white/10 shadow-3xl">
            <Webcam
                ref={webcamRef}
                audio={false}
                className="absolute inset-0 w-full h-full object-cover invisible"
                videoConstraints={{ width: 640, height: 480 }}
            />
            <canvas
                ref={canvasRef}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${cameraReady ? 'opacity-100' : 'opacity-0'}`}
                width={640}
                height={480}
            />

            {!cameraReady && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-md z-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                    <p className="text-white font-black text-sm tracking-widest animate-pulse">INITIALIZING CAMERA AI...</p>
                </div>
            )}

            {isRecording && (
                <>
                    {/* REC badge + live timer */}
                    <div className="absolute top-4 left-4 flex items-center gap-3 rounded-full px-4 py-1.5 text-xs font-bold text-white glass border-[#F43F5E]/30 z-10">
                        <span className="live-dot" />
                        REC LIVE &nbsp;
                        <span className="font-mono text-[#F43F5E]">{formatTime(recordingTime)}</span>
                        <span className="opacity-60">/ {MAX_RECORDING_MINUTES}:00</span>
                    </div>

                    {/* Progress bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-white/10 z-10">
                        <div
                            className="h-full transition-all duration-1000"
                            style={{
                                width: `${progressPct}%`,
                                background: progressPct > 80
                                    ? 'linear-gradient(90deg, #F43F5E, #FF6B00)'
                                    : 'linear-gradient(90deg, #2563EB, #3B82F6)'
                            }}
                        />
                    </div>

                    {/* Warning when < 1 min left */}
                    {remainingSeconds <= 60 && (
                        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 bg-[#F43F5E]/90 text-white text-xs font-black px-4 py-1.5 rounded-full animate-pulse">
                            ⚠️ {remainingSeconds}s remaining — auto-stop soon
                        </div>
                    )}
                </>
            )}

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
                {!isRecording ? (
                    <button
                        onClick={startRecording}
                        className="btn-primary flex items-center gap-2"
                    >
                        <span className="text-lg">🎙️</span> Start Practice
                    </button>
                ) : (
                    <button
                        onClick={stopRecording}
                        className="recording-ring text-white px-10 py-3 rounded-full font-bold shadow-2xl transition-all"
                    >
                        ■ Stop Recording
                    </button>
                )}
            </div>
        </div>
    );
};

export default Recorder;
