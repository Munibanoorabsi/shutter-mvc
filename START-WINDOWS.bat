@echo off
REM Double-click this file. It does everything.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org then run this again.
  start https://nodejs.org
  pause
  exit /b 1
)
echo Installing packages (first time only)...
call npm install
if errorlevel 1 ( echo npm install failed. & pause & exit /b 1 )
start "" cmd /c "timeout /t 6 >nul & start http://localhost:3000"
echo Starting Shutter at http://localhost:3000  (close this window to stop)
call npm start
pause
