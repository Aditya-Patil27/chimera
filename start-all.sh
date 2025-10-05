#!/bin/bash

echo "========================================"
echo "    CHIMERA - Full Stack Startup"
echo "========================================"
echo

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed or not in PATH"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if python is installed
if ! command -v python3 &> /dev/null; then
    echo "Python is not installed or not in PATH"
    echo "Please install Python from https://python.org/"
    exit 1
fi

echo "Starting Chimera services..."
echo

# Start AI Service
echo "[1/3] Starting AI Service (FastAPI)..."
cd ai-service
chmod +x start.sh
gnome-terminal --title="Chimera AI Service" -- bash -c "./start.sh; exec bash" 2>/dev/null || \
xterm -title "Chimera AI Service" -e "./start.sh; exec bash" 2>/dev/null || \
./start.sh &
cd ..

sleep 3

# Start Backend
echo "[2/3] Starting Backend (NestJS)..."
cd backend
gnome-terminal --title="Chimera Backend" -- bash -c "npm install && npm run dev; exec bash" 2>/dev/null || \
xterm -title "Chimera Backend" -e "npm install && npm run dev; exec bash" 2>/dev/null || \
(npm install && npm run dev) &
cd ..

sleep 3

# Start Frontend
echo "[3/3] Starting Frontend (React)..."
cd frontend
gnome-terminal --title="Chimera Frontend" -- bash -c "npm install && npm start; exec bash" 2>/dev/null || \
xterm -title "Chimera Frontend" -e "npm install && npm start; exec bash" 2>/dev/null || \
(npm install && npm start) &
cd ..

echo
echo "========================================"
echo "All services are starting..."
echo
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:3001"
echo "AI Service: http://localhost:8000"
echo
echo "Backend Docs: http://localhost:3001/api/docs"
echo "AI Service Docs: http://localhost:8000/docs"
echo "========================================"
echo