@echo off
title Starting Government Tender Platform...
echo ====================================================
echo   Starting Government Tender Platform
echo ====================================================
echo.

echo [1/2] Starting Backend Express API (Port 5000)...
start "Backend Server - Port 5000" cmd /k "cd /d %~dp0server && node server.js"

timeout /t 2 /nobreak >nul

echo [2/2] Starting Frontend Vite App (Port 5173)...
start "Frontend Client - Port 5173" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo ====================================================
echo   Both services started successfully!
echo   Frontend Web App: http://localhost:5173
echo   Backend API:      http://localhost:5000
echo ====================================================
echo Keep the opened terminal windows running while working.
