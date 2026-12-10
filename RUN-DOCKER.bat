@echo off
cd /d "%~dp0"
echo [1/3] Checking Docker daemon...
docker info >nul 2>&1
if errorlevel 1 (
    echo Docker Desktop is not running yet. Starting Docker Desktop automatically...
    docker desktop start --timeout 120
    if errorlevel 1 (
        if exist "%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop.exe" (
            start "" "%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop.exe"
        )
        echo Waiting for Docker Desktop engine...
        timeout /t 15 /nobreak >nul
    )
)
docker info >nul 2>&1
if errorlevel 1 (
    echo Docker Desktop is still starting or WSL2 is not ready. Wait until the Docker whale icon stops animating, then run RUN-DOCKER.bat again.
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
