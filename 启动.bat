@echo off
chcp 65001 >nul
title OhMyOpenAgent Config Editor

echo ============================================
echo   OhMyOpenAgent Config Editor
echo ============================================
echo.

cd /d "%~dp0"

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3456 " ^| findstr LISTENING') do (
    echo [INFO] Port 3456 in use, releasing...
    taskkill /f /pid %%a >nul 2>&1
    timeout /t 1 /nobreak >nul
)

echo [INFO] Starting server...
echo.
echo   URL: http://localhost:3456
echo.
echo ------------------------------------------------------------
node server.js
echo.
pause
