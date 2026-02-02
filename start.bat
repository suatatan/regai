@echo off
title Resmi Gazete Intelligence - Startup
echo ============================================
echo   Resmi Gazete Intelligence - Baslatiliyor
echo ============================================
echo.

cd /d "%~dp0"

echo [1/3] Backend virtual environment kontrol ediliyor...
if not exist "venv" (
    echo Virtual environment olusturuluyor...
    python -m venv venv
    call venv\Scripts\activate
    pip install -r backend\requirements.txt
)

echo [2/3] Backend baslatiliyor...
start "Backend Server" cmd /k "cd /d %~dp0 && venv\Scripts\activate && python -m uvicorn backend.main:app --reload --port 8000"

echo [3/3] Frontend baslatiliyor...
timeout /t 5 /nobreak > nul
start "Frontend Server" cmd /k "cd /d %~dp0\frontend && npm run dev"

echo.
echo ============================================
echo   Uygulama Hazir!
echo   Arayuz: http://localhost:5173
echo   Giris: admin / admin123
echo ============================================
echo.
pause
