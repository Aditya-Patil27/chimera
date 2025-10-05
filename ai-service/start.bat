@echo off
echo Starting Chimera AI Service...
echo.

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate

REM Install dependencies
echo Installing dependencies...
pip install -r requirements.txt

REM Start the service
echo.
echo Starting FastAPI server...
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload