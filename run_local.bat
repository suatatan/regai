@echo off
echo [1/3] Backend bagimliliklari yukleniyor...
cd backend
pip install -r requirements.txt
echo [2/3] Frontend bagimliliklari yukleniyor...
cd ../frontend
npm install
echo [3/3] Uygulama baslatiliyor...
echo.
echo Lutfen iki ayri terminal acin:
echo 1. Backend: cd backend ^&^& python -m main
echo 2. Frontend: cd frontend ^&^& npm run dev
timeout /t 5
