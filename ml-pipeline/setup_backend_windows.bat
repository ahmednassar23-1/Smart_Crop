@echo off
cd /d %~dp0
py -3.11 -m venv .venv
if errorlevel 1 goto error
call .venv\Scripts\activate
python -m pip install --upgrade pip
if errorlevel 1 goto error
pip install -r requirements.txt
if errorlevel 1 goto error
python scripts\train_crop_model.py
if errorlevel 1 goto error
echo.
echo Backend dependencies installed and crop model rebuilt.
pause
exit /b 0
:error
echo Setup failed. Read the error above before continuing.
pause
exit /b 1
