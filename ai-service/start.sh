#!/bin/bash
echo "Starting Chimera AI Service..."
echo

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Start the service
echo
echo "Starting FastAPI server..."
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload