@echo off
setlocal

set "GAME_DIR=%~dp0"
set "GAME_HTML=%GAME_DIR%\index.html"
set "PORT=8000"

if not exist "%GAME_HTML%" (
  echo Game file not found:
  echo %GAME_HTML%
  exit /b 1
)

where py >nul 2>&1
if %errorlevel%==0 (
  start "Tank Game Server" cmd /k "cd /d \"%GAME_DIR%\" && py -m http.server %PORT%"
  start "" "http://localhost:%PORT%/"
  exit /b 0
)

where python >nul 2>&1
if %errorlevel%==0 (
  start "Tank Game Server" cmd /k "cd /d \"%GAME_DIR%\" && python -m http.server %PORT%"
  start "" "http://localhost:%PORT%/"
  exit /b 0
)

echo Python was not found on PATH.
echo Install Python, then run again.
exit /b 1
