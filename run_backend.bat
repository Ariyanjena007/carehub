@echo off
echo ===================================================
echo     Starting CARE HUB Medicine AI Backend Server
echo ===================================================

cd backend

echo Installing required Python dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies. Make sure Python is installed.
    pause
    exit /b %errorlevel%
)

echo.
echo Starting FastAPI Server on port 8000...
echo.
python main.py

pause
