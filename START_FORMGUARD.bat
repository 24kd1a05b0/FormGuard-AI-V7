@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js 22.13 or newer from nodejs.org.
  pause
  exit /b 1
)
node -e "try{require('node:sqlite');}catch(e){process.exit(1)}" >nul 2>nul
if errorlevel 1 (
  echo This version of Node.js does not include SQLite. Install a newer Node.js LTS.
  pause
  exit /b 1
)
echo Start FormGuard, then open http://localhost:3006 in your browser.
echo Press Ctrl+C to stop the server.
node --disable-warning=ExperimentalWarning server.js
pause
