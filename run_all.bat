@echo off
title CARE HUB — Medicine AI System (Unified Boot)
echo ============================================================
echo   CARE HUB — Starting Medicine AI System
echo ============================================================
echo.

:: ── 1. Kill old processes ───────────────────────────────────
echo [1/4] Checking for existing processes on ports 8000 and 5173...

:: Kill backend on 8000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do (
    echo killing backend process %%a
    taskkill /F /PID %%a >nul 2>&1
)

:: Kill frontend on 5173
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do (
    echo killing frontend process %%a
    taskkill /F /PID %%a >nul 2>&1
)

:: ── 2. Update Backend ───────────────────────────────────────
echo [2/4] Updating AI Backend dependencies...
cd /d "%~dp0backend"
:: Explicitly uninstall old package to fix FutureWarning
pip uninstall google-generativeai -y -q >nul 2>&1
:: Install new package
pip install google-genai fastapi uvicorn[standard] python-multipart python-dotenv pydantic Pillow -q
if %errorlevel% neq 0 (
    echo [ERROR] Dependency installation failed. Check your internet connection.
    pause
    exit /b %errorlevel%
)

:: ── 3. Start Servers ────────────────────────────────────────
echo [3/4] Starting AI Backend (Gemini 1.5 Pro)...
start "Medicine AI Backend" cmd /c "title Medicine AI Backend && python main.py"

echo.
echo Waiting for AI Backend to initialize (5s)...
timeout /t 5 /nobreak >nul

echo [4/4] Starting Frontend Dev Server...
cd /d "%~dp0"
start "Frontend Dev Server" cmd /c "title Frontend Dev Server && npm run dev"

echo.
echo ============================================================
echo   ✅ SUCCESS: Unified System Started!
echo.
echo   - Frontend:    http://localhost:5173
echo   - AI Backend:  http://localhost:8000
echo   - API Docs:    http://localhost:8000/docs
echo ============================================================
echo.
echo Closing this window in 5 seconds...
timeout /t 5 /nobreak >nul

:: Open browser
start http://localhost:5173
exit
