@echo off
cd /d "%~dp0"
echo [1/3] Checking Docker daemon...
docker info >nul 2>&1
if errorlevel 1 (
    echo Docker Desktop is not ready yet. Please open Docker Desktop and wait until it says running, then run this script again.
    pause
    exit /b 1
)
echo [2/3] Building and starting SmartCrop AI containers...
docker compose up -d --build
if errorlevel 1 (
    echo Docker Compose failed.
    pause
    exit /b 1
)
echo [3/3] Running smoke tests...
if exist "ml-pipeline\.venv\Scripts\python.exe" (
    ml-pipeline\.venv\Scripts\python.exe ml-pipeline\smoke_test.py
) else (
    python ml-pipeline\smoke_test.py
)
echo.
echo Frontend: http://localhost:8080
echo Backend Swagger Docs: http://localhost:8000/docs
pause
