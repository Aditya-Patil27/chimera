# 🚀 Chimera Project - Complete Startup Guide

## Overview
Chimera is a modern SaaS platform for AI-powered email processing with 3 main services:
- **Frontend** (React + TypeScript + Vite) - Port 3001
- **Backend** (Spring Boot + Java 21) - Port 8080
- **AI Service** (FastAPI + Python) - Port 8000

---

## 📋 Prerequisites

### Required Software
- **Node.js** 18+ (for frontend)
- **Java** 21+ (for backend)
- **Maven** 3.8+ (for building backend)
- **Python** 3.8+ (for AI service)

### Check Versions
```cmd
node --version
java --version
mvn --version
python --version
```

---

## 🚀 Quick Start (All Services)

### 1. Start AI Service (Port 8000)
```cmd
cd ai-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

**Verify**: Open http://localhost:8000/docs

---

### 2. Start Backend (Port 8080)
```cmd
cd backend-java
mvnw.cmd spring-boot:run
```

**Verify**: Open http://localhost:8080/health

---

### 3. Start Frontend (Port 3001)
```cmd
cd frontend
npm install
npm run dev
```

**Verify**: Open http://localhost:3001

---

## 📊 Dashboard Features

Once all services are running, you can access:

### Main Dashboard (http://localhost:3001)
- **Dashboard View**: 3-card layout
  - Card 1: Email Thread List
  - Card 2: AI Processing
  - Card 3: Integration Status

- **Check Auth Score**: Email security analyzer
- **Summary Agent**: AI email summarization
- **Profile**: User statistics
- **Dark/Light Mode**: Theme toggle

---

## 🔧 Service Details

### Frontend (Port 3001)
- **Technology**: React 18, TypeScript, Vite, Tailwind CSS
- **Features**:
  - Modern SaaS dashboard
  - Dark/light mode
  - Email thread processing
  - Real-time service status
  - Authentication score checker
  - User profile

### Backend (Port 8080)
- **Technology**: Spring Boot 3.5, Java 21
- **Database**: PostgreSQL (Supabase)
- **Features**:
  - RESTful API
  - AI service proxy
  - CORS enabled
  - Health monitoring

### AI Service (Port 8000)
- **Technology**: FastAPI, Python, Transformers (T5)
- **Features**:
  - Email summarization
  - Question answering
  - Multi-agent orchestration

---

## 🔗 API Endpoints

### Backend API (http://localhost:8080)
```
GET  /health                        - Backend health
GET  /agents/health                 - AI service health
GET  /agents/available              - Available AI agents
POST /agents/process-thread         - Process emails
POST /agents/auth-score             - Check auth score
GET  /agents/profile                - Get user profile
GET  /agents/integration-status     - Service status
GET  /agents/dashboard/stats        - Dashboard stats
```

### AI Service API (http://localhost:8000)
```
GET  /health                        - AI service health
POST /process-thread                - Process with agents
GET  /docs                          - API documentation
```

---

## 🎨 Using the Dashboard

### 1. Navigate Views
Click the top navigation buttons:
- **Dashboard** (📊): Main 3-card layout
- **Check Auth Score** (🔐): Security checker
- **Summary Agent** (📝): Email processing
- **Profile** (👤): User details

### 2. Toggle Dark Mode
Click the moon/sun icon in top-right corner

### 3. Process Emails
1. Go to Dashboard or Summary Agent view
2. Select AI agents (checkboxes)
3. Click "Process X Email(s)" button
4. View results in colored cards

### 4. Check Auth Score
1. Click "Check Auth Score" in navbar
2. Click "Check Auth Score" button
3. View security score and checks
4. Click "Check Again" to retry

### 5. Monitor Services
- View real-time status in "Integration Status" card
- Green = Healthy
- Yellow = Unhealthy
- Red = Disconnected

---

## 🛠️ Troubleshooting

### Port Already in Use

**Frontend (3001):**
```cmd
# Vite will auto-select another port
# Check terminal output for actual port
```

**Backend (8080):**
```cmd
# Change port in application.yml or use env variable
set SERVER_PORT=8081
mvnw.cmd spring-boot:run
```

**AI Service (8000):**
```cmd
# Specify different port
python -m uvicorn app.main:app --reload --port 8001
```

### CORS Issues
Backend is configured for:
- http://localhost:3000
- http://localhost:3001
- http://localhost:5173

If using different port, update `application.yml`:
```yaml
cors:
  allowed-origins: http://localhost:YOUR_PORT
```

### AI Service Not Responding
1. Check if AI service is running: http://localhost:8000/docs
2. Check backend logs for connection errors
3. Verify AI_SERVICE_URL in application.yml

### Database Connection Issues
Check PostgreSQL connection in `application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://...
    username: postgres
    password: your_password
```

---

## 📁 Project Structure

```
chimera/
├── frontend/                    # React Frontend
│   ├── src/
│   │   ├── components/         # UI Components
│   │   │   ├── Navbar.tsx
│   │   │   ├── EmailThreadCard.tsx
│   │   │   ├── EmailThreadProcessor.tsx
│   │   │   ├── IntegrationStatusCard.tsx
│   │   │   ├── ProfileCard.tsx
│   │   │   └── AuthScoreCard.tsx
│   │   ├── contexts/
│   │   │   └── ThemeContext.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── tailwind.config.js
│
├── backend-java/               # Spring Boot Backend
│   ├── src/main/java/com/chimera/
│   │   ├── agents/
│   │   │   ├── controller/
│   │   │   │   └── AgentsController.java
│   │   │   ├── service/
│   │   │   │   └── AgentsService.java
│   │   │   └── dto/
│   │   ├── config/
│   │   ├── health/
│   │   └── ChimeraApplication.java
│   ├── src/main/resources/
│   │   └── application.yml
│   └── pom.xml
│
└── ai-service/                 # FastAPI AI Service
    ├── app/
    │   ├── main.py
    │   ├── agents/
    │   └── routes/
    └── requirements.txt
```

---

## 🔥 Development Tips

### Hot Reload
- **Frontend**: Vite auto-reloads on file changes
- **Backend**: Use Spring DevTools or restart manually
- **AI Service**: `--reload` flag enables auto-reload

### Check Logs
- **Frontend**: Browser console + terminal
- **Backend**: Terminal output
- **AI Service**: Terminal output

### Test Endpoints
Use browser, Postman, or curl:
```cmd
curl http://localhost:8080/health
curl http://localhost:8000/health
```

---

## 🎯 Next Steps

1. ✅ Start all 3 services
2. ✅ Open http://localhost:3001
3. ✅ Try processing emails
4. ✅ Check auth score
5. ✅ Toggle dark mode
6. ✅ View service status

---

## 📚 Documentation

- Frontend: `frontend/DASHBOARD_GUIDE.md`
- Backend: `backend-java/API_DOCUMENTATION.md`
- Main README: `README.md`

---

## ⚠️ Important Notes

1. **Port Changes**:
   - Backend changed from 3001 → **8080**
   - AI Service changed from 9000 → **8000**
   - Frontend uses **3001** (or auto-selected)

2. **CORS**: Backend configured for multiple frontend ports

3. **Dark Mode**: Theme persists in localStorage

4. **Mock Data**: Some features use mock data (profile, auth score)

---

**Made with ❤️ for Chimera AI Email Assistant**
