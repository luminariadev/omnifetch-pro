@echo off
title OmniFetch - Universal Media & Video Downloader
cd /d "%~dp0"

echo ===================================================
echo     OmniFetch PRO - Universal Media Downloader
echo ===================================================
echo.
echo Membuka server aplikasi di http://127.0.0.1:8000 ...
echo Tekan Ctrl+C untuk mematikan server.
echo.

:: Launch browser in background after 2 seconds
start "" timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000

:: Run FastAPI server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

pause
