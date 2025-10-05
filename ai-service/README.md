# Chimera AI Service

A FastAPI-based microservice for AI/NLP processing of email threads using T5 models.

## Features

- **Text Summarization**: Summarize email threads using Google T5-small model
- **Question Answering**: Answer questions about email content
- **Multi-Agent Processing**: Orchestrate multiple AI agents for comprehensive analysis
- **RESTful API**: Easy integration with other services
- **Docker Support**: Containerized deployment

## Quick Start

### Prerequisites

- Python 3.11+
- pip

### Installation & Running

**Windows:**
```bash
# Run the start script
start.bat
```

**Linux/macOS:**
```bash
# Make script executable and run
chmod +x start.sh
./start.sh
```

**Manual Setup:**
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the service
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Docker

```bash
# Build image
docker build -t chimera-ai-service .

# Run container
docker run -p 8000:8000 chimera-ai-service
```

## API Endpoints

### Health Check
- `GET /` - Basic health check
- `GET /health` - Detailed health status
- `GET /process/health` - Model readiness check

### AI Processing
- `POST /process/thread` - Process complete email thread
- `POST /process/summarize` - Summarize text
- `POST /process/qa` - Answer questions
- `GET /process/agents` - List available agents

### Training (Development)
- `POST /process/train` - Training step for model fine-tuning

## Usage Examples

### Summarize Text
```python
import requests

response = requests.post("http://localhost:8000/process/summarize", json={
    "text": "Long email content here...",
    "max_length": 150,
    "min_length": 40
})

summary = response.json()["summary"]
```

### Process Email Thread
```python
import requests

response = requests.post("http://localhost:8000/process/thread", json={
    "thread_data": {
        "emails": [
            {
                "subject": "Project Update",
                "body": "Email content...",
                "sender": "user@example.com"
            }
        ],
        "participants": ["user@example.com"],
        "subject": "Project Update"
    },
    "agents": ["summarizer", "qa"]
})

results = response.json()["results"]
```

### Question Answering
```python
import requests

response = requests.post("http://localhost:8000/process/qa", json={
    "question": "When is the meeting?",
    "context": "The meeting is scheduled for next Tuesday."
})

answer = response.json()["answer"]
```

## Model Information

The service uses Google's T5-small model for both summarization and question answering:
- Model: `google-t5/t5-small`
- Framework: Hugging Face Transformers
- Backend: PyTorch

## Architecture

```
app/
├── main.py              # FastAPI application
├── core/
│   └── config.py        # Configuration settings
├── routes/
│   └── process.py       # API endpoints
├── agents/              # AI agents
│   ├── base.py          # Base agent class
│   ├── summarizer.py    # T5 summarization agent
│   └── qa.py           # T5 Q&A agent
└── services/
    └── orchestrator.py  # Agent orchestration
```

## Testing

```bash
# Run tests
pytest tests/

# Run specific test
pytest tests/test_process.py::test_summarize_simple -v
```

## Configuration

Environment variables can be set in `.env` file:

```env
HOST=127.0.0.1
PORT=8000
DEBUG=true
MODEL_NAME=google-t5/t5-small
MAX_LENGTH=512
```

## Performance Notes

- First request may be slower due to model loading
- Model runs on CPU by default (GPU support can be added)
- Memory usage: ~1-2GB for T5-small model
- Response time: 1-5 seconds depending on input length

## Development

### Adding New Agents

1. Create agent class inheriting from `Agent` base class
2. Implement required methods: `name` property and `process` method
3. Register agent in `AgentOrchestrator`
4. Add tests for the new agent

### Model Updates

To use a different T5 model, update the `MODEL_NAME` in configuration:
- `google-t5/t5-small` (default, ~60MB)
- `google-t5/t5-base` (~220MB)
- `google-t5/t5-large` (~770MB)

## License

MIT License