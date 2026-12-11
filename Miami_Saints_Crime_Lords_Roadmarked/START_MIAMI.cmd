@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo   MIAMI SAINTS - START GAME
echo ==========================================
echo.
where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher "py" was not found. Install Python 3 and try again.
  pause
  exit /b 1
)
py run_game.py
if errorlevel 1 (
  echo.
  echo Miami could not start. Read the error above.
  pause
)
