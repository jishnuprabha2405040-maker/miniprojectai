@echo off
echo [1/2] Cleaning up old backend instances...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do taskkill /F /PID %%a > nul 2>&1

echo [2/2] Launching Backend in Hidden Mode...
start Run_Backend_Hidden.vbs

echo SUCCESS: Backend is now running in the background.
echo You can now run 'npm run dev' in the frontend folder.
timeout /t 3
exit
