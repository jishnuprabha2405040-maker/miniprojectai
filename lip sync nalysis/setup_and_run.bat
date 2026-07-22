@echo off
echo ===================================================
echo Setting up AI Pronunciation Training System
echo ===================================================

echo [1/5] Checking System Dependencies...
where ffmpeg >nul 2>nul
if %errorlevel% neq 0 (
    echo [WARNING] FFmpeg is not found in your PATH.
    echo Audio analysis requires FFmpeg.
    echo Attempting to install via Winget...
    winget install -e --id Jerky.FFmpeg
    if %errorlevel% neq 0 (
        echo [ERROR] Winget installation failed.
        echo Please manually install FFmpeg from: https://ffmpeg.org/download.html
        echo and make sure to add it to your System PATH.
        echo.
        echo You can still run the app, but Audio Analysis might fail.
        pause
    ) else (
        echo FFmpeg installed successfully! Please restart this script to ensure PATH is updated.
        pause
        exit
    )
) else (
    echo FFmpeg found.
)

echo [2/5] Checking Python Virtual Environment...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
) else (
    echo Virtual environment exists.
)

echo [3/5] Installing Backend Dependencies...
call venv\Scripts\activate
pip install -r backend\requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies.
    pause
    exit /b %errorlevel%
)

echo [4/5] Installing Frontend Dependencies...
cd frontend
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
) else (
    echo Node modules exist.
)
cd ..

echo ===================================================
echo Setup Complete! Starting Services...
echo ===================================================

echo Starting Backend Server...
start "Backend Server" cmd /k "venv\Scripts\activate && cd backend && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo Opening Browser...
timeout /t 5
start http://localhost:5173

echo ===================================================
echo System is running!
echo Close the command windows to stop the servers.
pause
