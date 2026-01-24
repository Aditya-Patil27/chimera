# Chimera - Smart Email Client with AI Council

A Gmail-integrated Smart Email Client (like Superhuman or Shortwave) that uses a multi-agent AI council to read, critique, and summarize emails.

## Features

- **Gmail Integration**: OAuth 2.0 login with full inbox sync
- **Fast TL;DR Summaries**: 2-second scribe summaries for every thread
- **LLM Council Analysis**: 3-agent deep analysis (Drafter → Critic → Judge)
- **RAG Search**: Ask questions about your email history
- **Real-time Sync**: Background job queue for email synchronization

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   AI Service    │
│ (React + Vite)  │◄──►│   (NestJS)      │◄──►│   (FastAPI)     │
│   Port: 5173    │    │   Port: 5000    │    │   Port: 8000    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                      │                      │
        │                      ▼                      │
        │              ┌───────────────┐              │
        │              │    Redis      │              │
        │              │ (Job Queue)   │              │
        │              │  Port: 6379   │              │
        │              └───────────────┘              │
        │                      │                      │
        └──────────────────────┼──────────────────────┘
                               ▼
                    ┌───────────────────┐
                    │    Supabase       │
                    │  (PostgreSQL +    │
                    │   Auth + pgvector)│
                    └───────────────────┘
```

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Docker (for Redis)
- Supabase account
- Google Cloud Console project (for Gmail OAuth)
- Anthropic API key (for Council agents)

### 1. Start Redis
```bash
docker-compose up -d
```

### 2. Set up Database
Run the SQL migrations in your Supabase SQL editor (see `backend/.env.example` for schema).

### 3. Start AI Service
```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your ANTHROPIC_API_KEY
uvicorn app.main:app --reload --port 8000
```

### 4. Start Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run start:dev
```

### 5. Start Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your Supabase keys
npm run dev
```

### 6. Open the App
Navigate to http://localhost:5173 and sign in with Google.

## Tech Stack

| Component | Technology | Role |
|-----------|------------|------|
| Frontend | React + Vite + Tailwind | UI (Inbox, Thread View, AI Sidebar) |
| Backend | NestJS (Node.js) | API, Gmail Sync, Job Orchestration |
| Database | Supabase (PostgreSQL) | User data, Email cache, Vector embeddings |
| AI Service | Python (FastAPI) | T5 models, LLM Council, RAG search |
| Queue | BullMQ + Redis | Background jobs (sync, summarization) |

## Key Workflows

### Morning Sync (Fast Mode)
1. User logs in via Google OAuth
2. Backend fetches last 50 unread threads from Gmail
3. Scribe Agent generates 2-second TL;DR for each
4. Inbox displays with summaries

### Deep Analysis (Council Mode)
1. User clicks "Deep Analyze" on a thread
2. **Drafter Agent** generates detailed summary
3. **Critic Agent** reviews for errors/hallucinations
4. **Judge Agent** produces final, verified summary
5. Result appears in AI Sidebar

### RAG Search (Memory Mode)
1. User asks: "What did John say about the budget?"
2. Query converted to vector embedding
3. pgvector finds similar email chunks
4. QA Agent generates answer with citations

## API Endpoints

### Backend (NestJS)
```
GET    /auth/google              # OAuth login
GET    /api/threads              # List threads
GET    /api/threads/:id          # Get thread with emails
POST   /api/threads/:id/summarize     # Scribe summary
POST   /api/threads/:id/deep-analyze  # Council analysis
POST   /api/sync/trigger         # Manual sync
POST   /api/search/semantic      # RAG search
```

### AI Service (FastAPI)
```
POST   /process/scribe           # Fast 2-second summary
POST   /process/council          # 3-agent deep analysis
POST   /process/thread           # Multi-agent processing
GET    /process/agents           # Available agents
GET    /process/health           # Service health
```

## Environment Variables

### Backend (.env)
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_service_key
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback
REDIS_HOST=localhost
REDIS_PORT=6379
AI_SERVICE_URL=http://localhost:8000
JWT_SECRET=your_jwt_secret
PORT=5000
```

### AI Service (.env)
```env
ANTHROPIC_API_KEY=your_anthropic_api_key
```

### Frontend (.env)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_API_URL=http://localhost:5000
```

## Database Schema

```sql
-- Core tables
user_tokens     -- Encrypted Google OAuth tokens
threads         -- Email thread metadata
emails          -- Individual messages
summaries       -- AI-generated summaries (scribe/council)
email_embeddings -- pgvector for RAG search
```

## Project Structure

```
chimera/
├── frontend/               # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/     # UI components
│   │   │   ├── inbox/      # ThreadList, ThreadListItem
│   │   │   └── thread/     # MessageList, AISidebar
│   │   ├── pages/          # Login, Inbox, ThreadView
│   │   ├── store/          # Zustand stores
│   │   └── services/       # API clients
├── backend/                # NestJS
│   └── src/
│       ├── auth/           # Google OAuth
│       ├── gmail/          # Gmail API integration
│       ├── threads/        # Thread management
│       ├── ai/             # AI service client
│       ├── jobs/           # BullMQ processors
│       └── database/       # Supabase service
├── ai-service/             # Python FastAPI
│   └── app/
│       ├── agents/         # AI agents
│       │   ├── scribe.py   # Fast summarization
│       │   └── council/    # Drafter, Critic, Judge
│       └── services/       # Orchestrators, LLM client
└── docker-compose.yml      # Redis setup
```

## Development

### Running Tests
```bash
# Backend
cd backend && npm test

# AI Service
cd ai-service && pytest

# Frontend
cd frontend && npm test
```

### Building for Production
```bash
# Backend
cd backend && npm run build

# Frontend
cd frontend && npm run build

# AI Service
# Use gunicorn or uvicorn in production mode
```

## License

MIT
