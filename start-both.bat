@echo off
echo Starting both Backend and Frontend...
echo.
echo Starting FastAPI Backend in new window...
start "FastAPI Backend" cmd /k "cd backend && python -m venv venv && call venv\Scripts\activate && pip install -r requirements.txt && python main.py"
echo.
echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul
echo.
echo Starting Next.js Frontend in new window...
start "Next.js Frontend" cmd /k "cd frontend && npm install && npm run dev"
echo.
echo Both services are starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
pause

