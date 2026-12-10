@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\activate.bat" (
  echo Create and activate the project environment first.
  echo python -m venv .venv
  echo .venv\Scripts\activate
  pause
  exit /b 1
)
call .venv\Scripts\activate.bat
python scripts/run_disease_experiments.py --epochs 15 --batch-size 24 --patience 4
pause
