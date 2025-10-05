@echo off
echo ========================================
echo    CHIMERA - Full Stack Startup
echo ========================================
echo.

REM Check if node is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python is not installed or not in PATH
    echo Please install Python from https://python.org/
    pause
    exit /b 1
)

echo Starting Chimera services...
echo.

REM Start AI Service
echo [1/3] Starting AI Service (FastAPI)...
start "Chimera AI Service" cmd /k "cd ai-service && start.bat"
timeout /t 3 /nobreak >nul

REM Start Backend
echo [2/3] Starting Backend (NestJS)...
start "Chimera Backend" cmd /k "cd backend && npm install && npm run dev"
timeout /t 3 /nobreak >nul

REM Start Frontend
echo [3/3] Starting Frontend (React)...
start "Chimera Frontend" cmd /k "cd frontend && npm install && npm start"

echo.
echo ========================================
echo All services are starting...
echo.
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:3001
echo AI Service: http://localhost:8000
echo.
echo Backend Docs: http://localhost:3001/api/docs
echo AI Service Docs: http://localhost:8000/docs
echo ========================================
echo.
echo Press any key to exit...
pause >nul