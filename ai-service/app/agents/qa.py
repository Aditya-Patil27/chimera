from .base import Agent
from transformers import AutoTokenizer, T5ForConditionalGeneration
import torch
import logging

logger = logging.getLogger(__name__)

class QAAgent(Agent):
    """Agent for question answering using T5 model"""
    
    def __init__(self):
        self.tokenizer = None
        self.model = None
        self.is_loaded = False
        self._load_model()
    
    @property
    def name(self) -> str:
        return "qa"
    
    def _load_model(self):
        """Load the T5 model and tokenizer"""
        try:
            logger.info("Loading T5 model for QA...")
            self.tokenizer = AutoTokenizer.from_pretrained("google-t5/t5-small")
            self.model = T5ForConditionalGeneration.from_pretrained("google-t5/t5-small")
            self.is_loaded = True
            logger.info("T5 model for QA loaded successfully")
        except Exception as e:
            logger.error(f"Error loading T5 model for QA: {str(e)}")
            raise e
    
    def process(self, thread_data: dict) -> dict:
        """
        Process email thread data and extract potential questions/answers
        
        Args:
            thread_data: Dictionary containing email thread information
            Expected keys: 'emails', 'question' (optional)
        
        Returns:
            Dictionary with questions, answers and metadata
        """
        if not self.is_loaded:
            raise RuntimeError("Model not loaded")
        
        try:
            emails = thread_data.get('emails', [])
            question = thread_data.get('question', '')
            
            if not emails:
                return {
                    "answer": "No email content to analyze",
                    "confidence": 0.0,
                    "questions_found": []
                }
            
            # Extract text content
            context = self._extract_text_content(emails)
            
            # If a specific question is provided, answer it
            if question:
                answer = self._answer_question(question, context)
                return {
                    "question": question,
                    "answer": answer,
                    "context_length": len(context.split()),
                    "model_used": "google-t5/t5-small"
                }
            
            # Otherwise, find potential questions in the emails
            questions_found = self._extract_questions(context)
            
            return {
                "questions_found": questions_found,
                "context_length": len(context.split()),
                "model_used": "google-t5/t5-small"
            }
            
        except Exception as e:
            logger.error(f"Error during QA processing: {str(e)}")
            return {
                "answer": f"Error processing QA: {str(e)}",
                "confidence": 0.0,
                "error": str(e)
            }
    
    def _extract_text_content(self, emails: list) -> str:
        """Extract and combine text content from emails"""
        combined_text = []
        
        for email in emails:
            body = email.get('body', '') or email.get('content', '')
            if body:
                combined_text.append(body)
        
        return " ".join(combined_text)
    
    def _answer_question(self, question: str, context: str) -> str:
        """Answer a specific question using the context"""
        # Format input for T5 QA
        input_text = f"question: {question} context: {context}"
        
        # Tokenize input
        input_ids = self.tokenizer(
            input_text,
            return_tensors="pt",
            max_length=512,
            truncation=True
        ).input_ids
        
        # Generate answer
        with torch.no_grad():
            outputs = self.model.generate(
                input_ids,
                max_length=100,
                min_length=10,
                do_sample=False,
                early_stopping=True
            )
        
        # Decode the answer
        answer = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
        return answer
    
    def _extract_questions(self, text: str) -> list:
        """Extract potential questions from the text"""
        # Simple question extraction based on question marks
        sentences = text.split('.')
        questions = []
        
        for sentence in sentences:
            sentence = sentence.strip()
            if sentence.endswith('?'):
                questions.append(sentence + '?')
        
        return questions[:5]  # Return up to 5 questions