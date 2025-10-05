from .base import Agent
from transformers import AutoTokenizer, T5ForConditionalGeneration
import torch
import logging

logger = logging.getLogger(__name__)

class SummarizerAgent(Agent):
    """Agent for summarizing email threads using T5 model"""
    
    def __init__(self):
        self.tokenizer = None
        self.model = None
        self.is_loaded = False
        self._load_model()
    
    @property
    def name(self) -> str:
        return "summarizer"
    
    def _load_model(self):
        """Load the T5 model and tokenizer"""
        try:
            logger.info("Loading T5 model for summarization...")
            self.tokenizer = AutoTokenizer.from_pretrained("google-t5/t5-small")
            self.model = T5ForConditionalGeneration.from_pretrained("google-t5/t5-small")
            self.is_loaded = True
            logger.info("T5 model loaded successfully")
        except Exception as e:
            logger.error(f"Error loading T5 model: {str(e)}")
            raise e
    
    def process(self, thread_data: dict) -> dict:
        """
        Process email thread data and return summary
        
        Args:
            thread_data: Dictionary containing email thread information
            Expected keys: 'emails', 'subject', 'participants'
        
        Returns:
            Dictionary with summary and metadata
        """
        if not self.is_loaded:
            raise RuntimeError("Model not loaded")
        
        try:
            # Extract text content from emails
            emails = thread_data.get('emails', [])
            if not emails:
                return {
                    "summary": "No email content to summarize",
                    "word_count": 0,
                    "compression_ratio": 0.0
                }
            
            # Combine all email content
            combined_text = self._extract_text_content(emails)
            
            # Generate summary
            summary = self._generate_summary(combined_text)
            
            # Calculate metrics
            original_word_count = len(combined_text.split())
            summary_word_count = len(summary.split())
            compression_ratio = summary_word_count / original_word_count if original_word_count > 0 else 0.0
            
            return {
                "summary": summary,
                "word_count": summary_word_count,
                "original_word_count": original_word_count,
                "compression_ratio": compression_ratio,
                "model_used": "google-t5/t5-small"
            }
            
        except Exception as e:
            logger.error(f"Error during summarization: {str(e)}")
            return {
                "summary": f"Error generating summary: {str(e)}",
                "word_count": 0,
                "compression_ratio": 0.0,
                "error": str(e)
            }
    
    def _extract_text_content(self, emails: list) -> str:
        """Extract and combine text content from emails"""
        combined_text = []
        
        for email in emails:
            # Extract subject
            subject = email.get('subject', '')
            if subject:
                combined_text.append(f"Subject: {subject}")
            
            # Extract body
            body = email.get('body', '') or email.get('content', '')
            if body:
                combined_text.append(body)
            
            # Extract sender info if relevant
            sender = email.get('from', '') or email.get('sender', '')
            if sender:
                combined_text.append(f"From: {sender}")
        
        return " ".join(combined_text)
    
    def _generate_summary(self, text: str, max_length: int = 150, min_length: int = 40) -> str:
        """Generate summary using T5 model"""
        # Prepare input with summarize prefix
        input_text = f"summarize: {text}"
        
        # Tokenize input
        input_ids = self.tokenizer(
            input_text,
            return_tensors="pt",
            max_length=512,
            truncation=True
        ).input_ids
        
        # Generate summary
        with torch.no_grad():
            outputs = self.model.generate(
                input_ids,
                max_length=max_length,
                min_length=min_length,
                do_sample=False,
                early_stopping=True
            )
        
        # Decode the summary
        summary = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
        return summary