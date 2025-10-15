# 🚀 Chimera Backend API Documentation

## Spring Boot Backend Service

### Server Configuration
- **Port**: `8080` (configurable via `SERVER_PORT` env variable)
- **Framework**: Spring Boot 3.5.0
- **Java Version**: 21
- **Database**: PostgreSQL (Supabase)

## 📋 API Endpoints

### 1. Health & Status

#### `GET /health` or `GET /`
Check backend service health
```json
{
  "status": "UP",
  "service": "chimera-backend",
  "timestamp": 1729012345678
}
```

#### `GET /agents/health`
Check AI service health status
```json
{
  "status": "healthy",
  "aiService": "UP",
  "timestamp": 1729012345678
}
```

---

### 2. Agent Management

#### `GET /agents/available`
Get list of available AI agents
```json
{
  "available_agents": ["summarizer", "qa"],
  "count": 2
}
```

---

### 3. Email Processing

#### `POST /agents/process-thread`
Process email thread with selected agents

**Request Body:**
```json
{
  "threadData": {
    "emails": [
      {
        "subject": "Project Kickoff",
        "body": "Meeting scheduled for Tuesday...",
        "sender": "john@company.com",
        "timestamp": "2025-10-04T10:00:00Z"
      }
    ],
    "participants": ["john@company.com", "jane@company.com"],
    "subject": "Project Kickoff Meeting"
  },
  "agents": ["summarizer", "qa"]
}
```

**Response:**
```json
{
  "results": {
    "summarizer": {
      "summary": "Team scheduled project kickoff for Tuesday...",
      "compression_ratio": 0.45,
      "original_word_count": 120,
      "summary_word_count": 54
    },
    "qa": {
      "questions_found": [
        "What time works for everyone?",
        "Should we invite the QA team?"
      ]
    }
  },
  "agents_used": ["summarizer", "qa"],
  "processing_time": 2.34,
  "status": "success"
}
```

#### `POST /agents/summarize-thread`
Summarize email thread (uses only summarizer agent)

**Request/Response**: Same as `/process-thread`

#### `POST /agents/answer-question`
Answer questions about email thread

**Request Body:**
```json
{
  "threadData": { /* email thread data */ },
  "question": "When is the meeting scheduled?"
}
```

---

### 4. Authentication Score

#### `POST /agents/auth-score`
Check email authentication security score

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "score": 85,
  "status": "Good",
  "securityChecks": {
    "spf": "Valid",
    "dkim": "Valid",
    "dmarc": "Partial"
  }
}
```

**Score Ranges:**
- 90-100: Excellent
- 70-89: Good
- 0-69: Needs Improvement

---

### 5. User Profile

#### `GET /agents/profile?userId={userId}`
Get user profile and statistics

**Response:**
```json
{
  "name": "John Doe",
  "email": "john.doe@company.com",
  "role": "Product Manager",
  "joinDate": "January 2024",
  "avatar": "👨‍💼",
  "statistics": {
    "emailsProcessed": 1234,
    "aiSessions": 89,
    "averageProcessingTime": 2.5
  }
}
```

---

### 6. Integration Status

#### `GET /agents/integration-status`
Get status of all integrated services

**Response:**
```json
{
  "services": [
    {
      "name": "Frontend",
      "status": "healthy",
      "technology": "React + TypeScript",
      "icon": "⚛️",
      "responseTime": 10
    },
    {
      "name": "Backend",
      "status": "healthy",
      "technology": "Spring Boot",
      "icon": "🍃",
      "responseTime": 5
    },
    {
      "name": "AI Service",
      "status": "healthy",
      "technology": "FastAPI + T5",
      "icon": "🤖",
      "responseTime": 45
    }
  ],
  "totalServices": 3,
  "healthyServices": 3,
  "overallStatus": "healthy"
}
```

**Status Values:**
- `healthy`: Service is operational
- `unhealthy`: Service has issues
- `disconnected`: Service is unreachable

---

### 7. Dashboard Statistics

#### `GET /agents/dashboard/stats`
Get overall dashboard statistics

**Response:**
```json
{
  "uptime": "99.9%",
  "latency": "45ms",
  "totalEmails": 1234,
  "activeUsers": 89,
  "aiSessions": 567
}
```

---

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `SERVER_PORT` | 8080 | Backend server port |
| `AI_SERVICE_URL` | http://localhost:8000 | AI service base URL |
| `CORS_ALLOWED_ORIGINS` | http://localhost:3000,http://localhost:3001,http://localhost:5173 | Allowed CORS origins |
| `DB_USERNAME` | postgres | Database username |

### Application Properties (`application.yml`)

```yaml
server:
  port: 8080

ai:
  service:
    base-url: http://localhost:8000

cors:
  allowed-origins: http://localhost:3000,http://localhost:3001,http://localhost:5173
```

---

## 🏗️ Architecture

### Components

1. **Controllers** (`agents.controller`)
   - `AgentsController`: Main API endpoints
   - `HealthController`: Health check endpoints

2. **Services** (`agents.service`)
   - `AgentsService`: Business logic and AI service integration

3. **DTOs** (`agents.dto`)
   - `EmailDto`: Email data transfer object
   - `ThreadDataDto`: Email thread data
   - `ProcessThreadRequest`: Processing request
   - `ProcessThreadResponse`: Processing response
   - `AuthScoreResponse`: Authentication score
   - `UserProfileDto`: User profile data
   - `ServiceStatusDto`: Service status data

4. **Configuration** (`config`)
   - `WebConfig`: CORS and WebClient configuration
   - `DataSourceConfig`: Database configuration

---

## 🚀 Running the Backend

### Using Maven Wrapper (Windows)
```cmd
cd backend-java
mvnw.cmd spring-boot:run
```

### Using Maven Wrapper (Linux/Mac)
```bash
cd backend-java
./mvnw spring-boot:run
```

### Using Installed Maven
```bash
cd backend-java
mvn spring-boot:run
```

### Access Backend
- **API Base URL**: http://localhost:8080
- **Health Check**: http://localhost:8080/health

---

## 🔗 Integration with Frontend

The backend is configured to accept requests from:
- `http://localhost:3000` (original frontend port)
- `http://localhost:3001` (Vite fallback port)
- `http://localhost:5173` (Vite default port)

Frontend should make requests to:
```javascript
const API_BASE_URL = 'http://localhost:8080';

// Example
fetch(`${API_BASE_URL}/agents/health`)
```

---

## 🔗 Integration with AI Service

The backend acts as a proxy/gateway to the AI service:
- AI Service URL: `http://localhost:8000` (configurable)
- Forwards processing requests to AI service
- Handles errors and timeouts gracefully
- Returns unified response format

---

## 🛡️ CORS Configuration

CORS is enabled for all endpoints with:
- **Allowed Origins**: Multiple localhost ports
- **Allowed Methods**: All (GET, POST, PUT, DELETE, etc.)
- **Allowed Headers**: All
- **Credentials**: Enabled

---

## 📦 Dependencies

Key dependencies in `pom.xml`:
- Spring Boot Starter Web
- Spring Boot Starter WebFlux (for WebClient)
- Spring Boot Starter Data JPA
- Spring Boot Starter Validation
- Spring Boot Starter Actuator
- PostgreSQL Driver

---

## 🔍 Error Handling

All endpoints return appropriate HTTP status codes:
- `200 OK`: Success
- `400 Bad Request`: Invalid request data
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

Error responses include error messages for debugging.

---

## 📝 Notes

1. **Port Change**: Backend now runs on port `8080` (was `3001`)
2. **AI Service**: Expects AI service on port `8000`
3. **Database**: Connected to PostgreSQL (Supabase)
4. **CORS**: Configured for multiple frontend ports
5. **Mock Data**: Some endpoints return mock data (profile, auth score)

---

**Made with ❤️ for Chimera AI Email Assistant**
