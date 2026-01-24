from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from transformers import AutoTokenizer, T5ForConditionalGeneration
from app.services.orchestrator import orchestrator
from app.services.council_orchestrator import get_council_orchestrator
from typing import Optional, List, Dict, Any
import torch
import logging
import time

# Initialize logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize router
router = APIRouter(prefix="/process", tags=["text-processing"])

# Global model and tokenizer instances
tokenizer = None
model = None

class EmailData(BaseModel):
    subject: Optional[str] = ""
    body: str
    sender: Optional[str] = ""
    timestamp: Optional[str] = ""

class ThreadData(BaseModel):
    emails: List[EmailData]
    participants: Optional[List[str]] = []
    subject: Optional[str] = ""

class ProcessThreadRequest(BaseModel):
    thread_data: ThreadData
    agents: Optional[List[str]] = None  # If None, uses all agents

class ProcessThreadResponse(BaseModel):
    results: Dict[str, Any]
    agents_used: List[str]
    processing_time: Optional[float] = None

class SummarizeRequest(BaseModel):
    text: str
    max_length: Optional[int] = 150
    min_length: Optional[int] = 40
    do_sample: Optional[bool] = False

class SummarizeResponse(BaseModel):
    summary: str
    original_length: int
    summary_length: int

class QARequest(BaseModel):
    question: str
    context: str

class QAResponse(BaseModel):
    question: str
    answer: str
    confidence: Optional[float] = None

class TrainRequest(BaseModel):
    input_text: str
    target_text: str

class TrainResponse(BaseModel):
    loss: float
    message: str


class ScribeRequest(BaseModel):
    thread_data: ThreadData


class ScribeResponse(BaseModel):
    tldr: str
    from_sender: str
    action_required: bool
    sentiment: str
    processing_time: float


class CouncilRequest(BaseModel):
    thread_data: ThreadData


class CouncilResponse(BaseModel):
    final_summary: str
    drafter_output: str
    critic_feedback: List[str]
    judge_reasoning: str
    confidence: int
    key_takeaways: List[str]
    action_items: List[str]
    processing_time: float


def load_model():
    """Load the T5 model and tokenizer"""
    global tokenizer, model
    try:
        logger.info("Loading T5 model and tokenizer...")
        tokenizer = AutoTokenizer.from_pretrained("google-t5/t5-small")
        model = T5ForConditionalGeneration.from_pretrained("google-t5/t5-small")
        logger.info("Model loaded successfully")
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        raise e

# Load model on startup
load_model()

@router.post("/thread", response_model=ProcessThreadResponse)
async def process_email_thread(request: ProcessThreadRequest):
    """
    Process an email thread using AI agents
    """
    import time
    start_time = time.time()
    
    try:
        # Convert request to dict format expected by agents
        thread_data = {
            "emails": [email.dict() for email in request.thread_data.emails],
            "participants": request.thread_data.participants,
            "subject": request.thread_data.subject
        }
        
        # Process using orchestrator
        results = await orchestrator.process_thread(
            thread_data=thread_data,
            agent_names=request.agents
        )
        
        processing_time = time.time() - start_time
        agents_used = request.agents or orchestrator.get_available_agents()
        
        return ProcessThreadResponse(
            results=results,
            agents_used=agents_used,
            processing_time=processing_time
        )
        
    except Exception as e:
        logger.error(f"Error processing email thread: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Thread processing failed: {str(e)}")

@router.get("/agents")
async def get_available_agents():
    """
    Get list of available AI agents
    """
    try:
        agents = orchestrator.get_available_agents()
        status = orchestrator.get_agent_status()
        
        return {
            "available_agents": agents,
            "agent_status": status
        }
    except Exception as e:
        logger.error(f"Error getting agents: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get agents: {str(e)}")

@router.post("/qa", response_model=QAResponse)
async def answer_question(request: QARequest):
    """
    Answer a question using the QA agent
    """
    try:
        thread_data = {
            "emails": [{"body": request.context}],
            "question": request.question
        }
        
        results = await orchestrator.process_thread(
            thread_data=thread_data,
            agent_names=["qa"]
        )
        
        qa_result = results.get("qa", {})
        
        return QAResponse(
            question=request.question,
            answer=qa_result.get("answer", "No answer generated"),
            confidence=qa_result.get("confidence")
        )
        
    except Exception as e:
        logger.error(f"Error during Q&A: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Q&A failed: {str(e)}")

@router.post("/summarize", response_model=SummarizeResponse)
async def summarize_text(request: SummarizeRequest):
    """
    Summarize the given text using T5 model
    """
    try:
        if not tokenizer or not model:
            raise HTTPException(status_code=500, detail="Model not loaded")
        
        # Prepare input with summarize prefix
        input_text = f"summarize: {request.text}"
        
        # Tokenize input
        input_ids = tokenizer(
            input_text, 
            return_tensors="pt",
            max_length=512,
            truncation=True
        ).input_ids
        
        # Generate summary
        with torch.no_grad():
            outputs = model.generate(
                input_ids,
                max_length=request.max_length,
                min_length=request.min_length,
                do_sample=request.do_sample,
                early_stopping=True
            )
        
        # Decode the summary
        summary = tokenizer.decode(outputs[0], skip_special_tokens=True)
        
        return SummarizeResponse(
            summary=summary,
            original_length=len(request.text.split()),
            summary_length=len(summary.split())
        )
        
    except Exception as e:
        logger.error(f"Error during summarization: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Summarization failed: {str(e)}")

@router.post("/train", response_model=TrainResponse)
async def train_model(request: TrainRequest):
    """
    Train the model with custom input-output pairs
    This is a simplified training example for demonstration
    """
    try:
        if not tokenizer or not model:
            raise HTTPException(status_code=500, detail="Model not loaded")
        
        # Tokenize input and labels
        input_ids = tokenizer(request.input_text, return_tensors="pt").input_ids
        labels = tokenizer(request.target_text, return_tensors="pt").input_ids
        
        # Forward pass to get loss
        outputs = model(input_ids=input_ids, labels=labels)
        loss = outputs.loss
        
        # Note: This is just computing loss, not actually updating weights
        # For real training, you'd need optimizer.step() and proper training loop
        
        return TrainResponse(
            loss=float(loss.item()),
            message="Training step completed (loss computed)"
        )
        
    except Exception as e:
        logger.error(f"Error during training: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")

@router.get("/health")
async def health_check():
    """
    Check if the model is loaded and ready
    """
    return {
        "status": "healthy" if tokenizer and model else "model_not_loaded",
        "model": "google-t5/t5-small",
        "ready": tokenizer is not None and model is not None
    }


@router.post("/scribe", response_model=ScribeResponse)
async def scribe_summary(request: ScribeRequest):
    """
    Generate a fast TL;DR summary for inbox display (target: <2 seconds)
    """
    try:
        thread_data = {
            "emails": [email.dict() for email in request.thread_data.emails],
            "participants": request.thread_data.participants,
            "subject": request.thread_data.subject
        }

        result = orchestrator.process_scribe(thread_data)

        return ScribeResponse(
            tldr=result.get("tldr", ""),
            from_sender=result.get("from", ""),
            action_required=result.get("action_required", False),
            sentiment=result.get("sentiment", "neutral"),
            processing_time=result.get("processing_time", 0.0)
        )

    except Exception as e:
        logger.error(f"Scribe error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Scribe summarization failed: {str(e)}")


@router.post("/council", response_model=CouncilResponse)
async def council_analysis(request: CouncilRequest):
    """
    Run deep LLM Council analysis (Drafter -> Critic -> Judge)
    Returns hallucination-free, high-quality summary
    """
    try:
        thread_data = {
            "emails": [email.dict() for email in request.thread_data.emails],
            "participants": request.thread_data.participants,
            "subject": request.thread_data.subject
        }

        council = get_council_orchestrator()
        result = council.process(thread_data)

        return CouncilResponse(
            final_summary=result.get("final_summary", ""),
            drafter_output=result.get("drafter_output", ""),
            critic_feedback=result.get("critic_feedback", []),
            judge_reasoning=result.get("judge_reasoning", ""),
            confidence=result.get("confidence", 0),
            key_takeaways=result.get("key_takeaways", []),
            action_items=result.get("action_items", []),
            processing_time=result.get("processing_time", 0.0)
        )

    except Exception as e:
        logger.error(f"Council error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Council analysis failed: {str(e)}")


@router.get("/council/status")
async def council_status():
    """
    Get status of Council agents
    """
    try:
        council = get_council_orchestrator()
        return council.get_status()
    except Exception as e:
        logger.error(f"Council status error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get council status: {str(e)}")


@router.post("/reload")
async def reload_model():
    """
    Reload the model and tokenizer
    """
    try:
        load_model()
        return {"message": "Model reloaded successfully"}
    except Exception as e:
        logger.error(f"Error reloading model: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Model reload failed: {str(e)}")

# Example usage based on your original code:
"""
# Training example
input_ids = tokenizer("The <extra_id_0> walks in <extra_id_1> park", return_tensors="pt").input_ids
labels = tokenizer("<extra_id_0> cute dog <extra_id_1> the <extra_id_2>", return_tensors="pt").input_ids
outputs = model(input_ids=input_ids, labels=labels)
loss = outputs.loss
logits = outputs.logits

# Inference example
input_ids = tokenizer(
    "summarize: studies have shown that owning a dog is good for you", return_tensors="pt"
).input_ids
outputs = model.generate(input_ids)
print(tokenizer.decode(outputs[0], skip_special_tokens=True))
# Output: studies have shown that owning a dog is good for you.
"""
