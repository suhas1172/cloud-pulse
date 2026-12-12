@echo off
setlocal
title CloudPulse 1-Click Launcher

echo ===================================================
echo   CloudPulse - Cloud Incident ^& Service Health
echo ===================================================
echo.

:: 1. Ensure .env files exist from .env.example
if not exist "%~dp0server\.env" (
  copy "%~dp0server\.env.example" "%~dp0server\.env" >nul
  echo [+] Created server\.env from server\.env.example
)

if not exist "%~dp0client\.env" (
  copy "%~dp0client\.env.example" "%~dp0client\.env" >nul
  echo [+] Created client\.env from client\.env.example
)

:: 2. Launch Backend API in a new window (using /D avoids nested-quote bugs)
echo [+] Starting CloudPulse Backend API (http://localhost:5000)...
start "CloudPulse API" /D "%~dp0server" cmd /k npm run dev

:: 3. Launch Frontend Vite Dev Server in a new window
echo [+] Starting CloudPulse Frontend (http://localhost:5173)...
start "CloudPulse Client" /D "%~dp0client" cmd /k npm run dev

:: 4. Wait for both servers to initialize, then open browser
echo [+] Waiting for servers to boot...
timeout /t 8 /nobreak >nul
echo [+] Opening http://localhost:5173 in your browser...
start "" "http://localhost:5173"

echo.
echo CloudPulse is running! Close the two terminal windows to stop the servers.
pause
endlocal
