# Chimera - Integrated AI Email Processing Platform

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- Git

### One-Command Startup

**Windows:**
```bash
start-all.bat
```

**Linux/macOS:**
```bash
chmod +x start-all.sh
./start-all.sh
```

This will automatically start all three services:
- **Frontend** (React): http://localhost:3000
- **Backend** (NestJS): http://localhost:3001  
- **AI Service** (FastAPI): http://localhost:8000

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   AI Service    │
│   (React)       │◄──►│   (NestJS)      │◄──►│   (FastAPI)     │
│   Port: 3000    │    │   Port: 3001    │    │   Port: 8000    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 🎯 Integration Flow

1. **Frontend** → **Backend**: REST API calls for email processing
2. **Backend** → **AI Service**: Forwards requests to AI agents
3. **AI Service**: Processes with T5 model (summarization, Q&A)
4. **Results** flow back through the chain to the UI

## 📚 API Documentation

- **Backend API**: http://localhost:3001/api/docs (Swagger)
- **AI Service API**: http://localhost:8000/docs (FastAPI)

## 🔧 Manual Setup

### 1. AI Service (Python FastAPI)
```bash
cd ai-service
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/macOS
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

### 2. Backend (Node.js NestJS) 
```bash
cd backend
npm install
npm run dev
```

### 3. Frontend (React)
```bash
cd frontend
npm install
npm start
```

## 🔗 Key Integration Features

### Frontend Components
- `EmailThreadProcessor`: Main AI processing interface
- Real-time AI service health monitoring
- Interactive agent selection (summarizer, Q&A)
- Results visualization with compression metrics

### Backend API Endpoints
- `POST /agents/process-thread`: Process email threads
- `POST /agents/summarize-thread`: Get thread summaries
- `POST /agents/answer-question`: Q&A functionality
- `GET /agents/available`: List available AI agents
- `GET /agents/health`: Check AI service status

### AI Service Capabilities
- **T5 Summarization**: Email thread summarization
- **Question Answering**: Context-aware Q&A
- **Multi-agent Processing**: Orchestrated AI workflows
- **Health Monitoring**: Service status endpoints

## 🧪 Testing the Integration

1. **Start all services** using the startup script
2. **Open frontend** at http://localhost:3000
3. **View sample emails** in the left panel
4. **Select AI agents** (summarizer, qa)
5. **Click "Process Emails"** to see AI analysis
6. **Monitor results** with compression ratios and extracted questions

## 🔧 Environment Variables

### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=chimera
AI_SERVICE_URL=http://localhost:8000
PORT=3001
```

### Frontend (.env)
```env
REACT_APP_BACKEND_URL=http://localhost:3001
REACT_APP_AI_SERVICE_URL=http://localhost:8000
```

### AI Service (.env)
```env
HOST=127.0.0.1
PORT=8000
DEBUG=True
MODEL_NAME=google-t5/t5-small
```

## 🔍 Troubleshooting

### Common Issues

1. **AI Service not loading models**: Check Python dependencies
2. **CORS errors**: Verify frontend/backend URLs in config
3. **Port conflicts**: Ensure ports 3000, 3001, 8000 are available
4. **Node/Python not found**: Check PATH environment variables

### Service Health Checks

- Backend: `curl http://localhost:3001/agents/health`
- AI Service: `curl http://localhost:8000/health`
- Frontend: Browser to http://localhost:3000

## 📊 Features Demo

The integrated platform demonstrates:

- **Email Thread Processing**: Multi-email conversation analysis
- **AI Summarization**: Intelligent content compression  
- **Question Extraction**: Automatic question identification
- **Context-Aware Q&A**: Answer questions about email content
- **Real-time Status**: Live service health monitoring
- **Cross-Service Communication**: Seamless API integration

## 🚀 Next Steps

- Add authentication (OAuth2, JWT)
- Implement email aliasing
- Add task extraction and calendar integration
- Set up collaborative editing with Yjs
- Deploy with Docker containers
- Add database persistence