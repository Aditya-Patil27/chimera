# 🚀 Chimera Quick Reference Card

## 📍 Service URLs

| Service | URL | Port | Status Check |
|---------|-----|------|--------------|
| **Frontend** | http://localhost:3001 | 3001 | Open in browser |
| **Backend** | http://localhost:8080 | 8080 | http://localhost:8080/health |
| **AI Service** | http://localhost:8000 | 8000 | http://localhost:8000/docs |

---

## ⚡ Quick Start Commands

### Frontend
```cmd
cd frontend
npm install
npm run dev
```

### Backend
```cmd
cd backend-java
mvnw.cmd spring-boot:run
```

### AI Service
```cmd
cd ai-service
venv\Scripts\activate
python -m uvicorn app.main:app --reload --port 8000
```

---

## 🎯 Main Features

### Dashboard (http://localhost:3001)
- 📧 **Email Thread Card** - View email conversations
- 🤖 **AI Processing Card** - Process with AI agents
- 🔗 **Integration Status Card** - Monitor all services
- 🔐 **Auth Score** - Check email security
- 👤 **Profile** - View user stats
- 🌓 **Dark/Light Mode** - Toggle theme

---

## 📡 Backend API Endpoints

### Health & Monitoring
```
GET  /health                          → Backend health
GET  /agents/health                   → AI service health
GET  /agents/integration-status       → All services status
GET  /agents/dashboard/stats          → Dashboard statistics
```

### Email Processing
```
GET  /agents/available                → List AI agents
POST /agents/process-thread           → Process with agents
POST /agents/summarize-thread         → Summarize only
POST /agents/answer-question          → Q&A only
```

### User Features
```
POST /agents/auth-score               → Check email security
GET  /agents/profile?userId={id}      → Get user profile
```

---

## 🧪 Test Commands

```cmd
# Test Backend
curl http://localhost:8080/health
curl http://localhost:8080/agents/available

# Test AI Service
curl http://localhost:8000/health

# Test Frontend
# Open http://localhost:3001 in browser
```

---

## 🎨 Dashboard Navigation

| Button | View | Description |
|--------|------|-------------|
| 📊 Dashboard | Main | 3-card layout view |
| 🔐 Check Auth Score | Auth | Email security checker |
| 📝 Summary Agent | Processing | AI email processing |
| 👤 Profile | User | User info & stats |
| 🌓 Theme Toggle | - | Dark/light mode |

---

## 🔧 Configuration Files

| File | Purpose | Key Settings |
|------|---------|--------------|
| `backend-java/src/main/resources/application.yml` | Backend config | Port: 8080, AI URL: 8000 |
| `frontend/vite.config.ts` | Frontend build | Port: 3000 (auto 3001) |
| `frontend/tailwind.config.js` | Styling | Dark mode enabled |

---

## 📦 Tech Stack

### Frontend
- **React** 18.2.0
- **TypeScript** 4.9.5
- **Vite** 4.4.0
- **Tailwind CSS** 3.4.0

### Backend
- **Spring Boot** 3.5.0
- **Java** 21
- **PostgreSQL** (Supabase)
- **WebFlux** (Reactive)

### AI Service
- **FastAPI** 0.104.1
- **Python** 3.8+
- **Transformers** 4.36.0
- **PyTorch** 2.1.0

---

## 🐛 Common Issues

### Port Already in Use
```cmd
# Find process using port (Windows)
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### CORS Error
- Check backend `application.yml`
- Verify frontend port matches CORS config
- Default allowed: 3000, 3001, 5173

### AI Service Not Connecting
- Check port 8000 is free
- Verify `AI_SERVICE_URL` in application.yml
- Check AI service logs

---

## 📁 Key Files

### Backend Controllers
```
AgentsController.java          → All API endpoints
HealthController.java          → Health checks
```

### Frontend Components
```
Navbar.tsx                     → Top navigation
EmailThreadCard.tsx            → Email display
EmailThreadProcessor.tsx       → AI processing
IntegrationStatusCard.tsx      → Service status
ProfileCard.tsx                → User profile
AuthScoreCard.tsx             → Security checker
ThemeContext.tsx              → Dark mode
```

### Configuration
```
application.yml                → Backend settings
tailwind.config.js            → Tailwind config
tsconfig.json                 → TypeScript config
```

---

## 🎯 Feature Checklist

### Dashboard
- ✅ 3-card responsive layout
- ✅ Email thread display
- ✅ AI agent selection
- ✅ Service status monitoring
- ✅ Real-time health checks

### Theme
- ✅ Dark/light mode toggle
- ✅ System preference detection
- ✅ LocalStorage persistence
- ✅ Smooth transitions

### Processing
- ✅ Multi-agent support
- ✅ Loading states
- ✅ Error handling
- ✅ Results display

### Monitoring
- ✅ Frontend status
- ✅ Backend health
- ✅ AI service connectivity
- ✅ Response time tracking

---

## 📚 Documentation

| Document | Location | Description |
|----------|----------|-------------|
| Startup Guide | `/STARTUP_GUIDE.md` | Complete setup |
| API Docs | `/backend-java/API_DOCUMENTATION.md` | Backend API |
| Dashboard Guide | `/frontend/DASHBOARD_GUIDE.md` | Frontend features |
| Update Summary | `/BACKEND_UPDATE_SUMMARY.md` | What changed |

---

## 🔗 External Links

- [Spring Boot Docs](https://spring.io/projects/spring-boot)
- [React Docs](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [FastAPI Docs](https://fastapi.tiangolo.com/)

---

## 💡 Pro Tips

1. **Start AI service first** - Backend needs it
2. **Check health endpoints** - Before testing features
3. **Use dark mode** - Easier on the eyes
4. **Monitor integration status** - Real-time service health
5. **Check browser console** - For frontend errors

---

## 🎉 Success Indicators

✅ Backend health returns `{"status": "UP"}`  
✅ Frontend loads at localhost:3001  
✅ AI service docs show at localhost:8000/docs  
✅ Integration status shows 3/3 healthy  
✅ Email processing works  
✅ Dark mode toggles smoothly  

---

**🚀 Ready to Build Amazing Email AI Features!**

*Keep this card handy for quick reference during development.*
