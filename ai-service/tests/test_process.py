import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    """Test the health check endpoint"""
    response = client.get("/")
    assert response.status_code == 200
    assert "AI service is running" in response.json()["status"]

def test_health_endpoint():
    """Test the health endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_process_health():
    """Test the process module health check"""
    response = client.get("/process/health")
    assert response.status_code == 200
    data = response.json()
    assert "status" in data
    assert "model" in data

def test_available_agents():
    """Test getting available agents"""
    response = client.get("/process/agents")
    assert response.status_code == 200
    data = response.json()
    assert "available_agents" in data
    assert "agent_status" in data

def test_summarize_simple():
    """Test simple text summarization"""
    request_data = {
        "text": "This is a test email about a project meeting. We need to discuss the budget and timeline. The meeting is scheduled for next week.",
        "max_length": 50,
        "min_length": 10
    }
    
    response = client.post("/process/summarize", json=request_data)
    assert response.status_code == 200
    data = response.json()
    assert "summary" in data
    assert "original_length" in data
    assert "summary_length" in data

def test_qa_simple():
    """Test simple question answering"""
    request_data = {
        "question": "When is the meeting?",
        "context": "The project meeting is scheduled for next Tuesday at 2 PM in the conference room."
    }
    
    response = client.post("/process/qa", json=request_data)
    assert response.status_code == 200
    data = response.json()
    assert "question" in data
    assert "answer" in data
    assert data["question"] == request_data["question"]

def test_process_thread():
    """Test processing an email thread"""
    request_data = {
        "thread_data": {
            "emails": [
                {
                    "subject": "Project Update",
                    "body": "Hi team, here's the latest update on our project. We've completed the first phase and are moving to phase two.",
                    "sender": "john@example.com"
                },
                {
                    "subject": "Re: Project Update", 
                    "body": "Thanks for the update! When do you expect phase two to be completed?",
                    "sender": "jane@example.com"
                }
            ],
            "participants": ["john@example.com", "jane@example.com"],
            "subject": "Project Update"
        },
        "agents": ["summarizer"]
    }
    
    response = client.post("/process/thread", json=request_data)
    assert response.status_code == 200
    data = response.json()
    assert "results" in data
    assert "agents_used" in data
    assert "processing_time" in data
    assert "summarizer" in data["results"]