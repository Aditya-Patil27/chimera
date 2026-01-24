"""
Scribe Agent - Fast 2-second email summarization

This agent is optimized for speed, producing quick TL;DR summaries
for the inbox view. Uses T5-Small with aggressive optimization.
"""

from .base import Agent
from transformers import AutoTokenizer, T5ForConditionalGeneration
import torch
import logging
import time

logger = logging.getLogger(__name__)


class ScribeAgent(Agent):
    """Fast summarization agent for inbox TL;DR generation"""

    def __init__(self):
        self.tokenizer = None
        self.model = None
        self.is_loaded = False
        self._load_model()

    @property
    def name(self) -> str:
        return "scribe"

    def _load_model(self):
        """Load the T5 model optimized for speed"""
        try:
            logger.info("Loading T5 model for Scribe agent...")
            self.tokenizer = AutoTokenizer.from_pretrained("google-t5/t5-small")
            self.model = T5ForConditionalGeneration.from_pretrained("google-t5/t5-small")

            # Optimize for inference
            self.model.eval()
            if torch.cuda.is_available():
                self.model = self.model.cuda()
                logger.info("Scribe agent using CUDA")

            self.is_loaded = True
            logger.info("Scribe agent loaded successfully")
        except Exception as e:
            logger.error(f"Error loading Scribe model: {str(e)}")
            raise e

    def process(self, thread_data: dict) -> dict:
        """
        Generate fast TL;DR summary for inbox display

        Returns:
            {
                "tldr": "Short summary...",
                "from": "Primary sender",
                "action_required": bool,
                "sentiment": "neutral|positive|negative|urgent"
            }
        """
        if not self.is_loaded:
            raise RuntimeError("Scribe model not loaded")

        start_time = time.time()

        try:
            emails = thread_data.get('emails', [])
            if not emails:
                return {
                    "tldr": "Empty thread",
                    "from": "",
                    "action_required": False,
                    "sentiment": "neutral"
                }

            # Get primary sender (first email's sender)
            primary_sender = self._extract_primary_sender(emails)

            # Extract combined text (limited for speed)
            combined_text = self._extract_text_fast(emails)

            # Generate quick summary
            tldr = self._generate_fast_summary(combined_text)

            # Detect action items and sentiment
            action_required = self._detect_action_required(combined_text)
            sentiment = self._detect_sentiment(combined_text)

            processing_time = time.time() - start_time
            logger.info(f"Scribe summary generated in {processing_time:.2f}s")

            return {
                "tldr": tldr,
                "from": primary_sender,
                "action_required": action_required,
                "sentiment": sentiment,
                "processing_time": processing_time
            }

        except Exception as e:
            logger.error(f"Scribe error: {str(e)}")
            return {
                "tldr": "Summary unavailable",
                "from": "",
                "action_required": False,
                "sentiment": "neutral",
                "error": str(e)
            }

    def _extract_primary_sender(self, emails: list) -> str:
        """Get the primary sender (first non-user sender)"""
        for email in emails:
            sender = email.get('from', '') or email.get('sender', '')
            if sender:
                # Clean up email format
                if '<' in sender:
                    # Extract name from "Name <email@example.com>"
                    return sender.split('<')[0].strip().strip('"')
                return sender
        return "Unknown"

    def _extract_text_fast(self, emails: list) -> str:
        """Extract text quickly, limiting to most recent content"""
        parts = []

        # Focus on subject and most recent emails for speed
        for email in emails[-3:]:  # Only last 3 emails
            subject = email.get('subject', '')
            body = email.get('body', '') or email.get('content', '')

            if subject and subject not in parts:
                parts.append(subject)
            if body:
                # Limit body to first 500 chars for speed
                parts.append(body[:500])

        return " ".join(parts)[:1000]  # Total limit 1000 chars

    def _generate_fast_summary(self, text: str) -> str:
        """Generate a very short summary optimized for speed"""
        input_text = f"summarize: {text}"

        input_ids = self.tokenizer(
            input_text,
            return_tensors="pt",
            max_length=256,  # Shorter input for speed
            truncation=True
        ).input_ids

        if torch.cuda.is_available():
            input_ids = input_ids.cuda()

        with torch.no_grad():
            outputs = self.model.generate(
                input_ids,
                max_length=50,      # Very short output
                min_length=10,
                do_sample=False,
                num_beams=1,        # Greedy for speed
                early_stopping=True
            )

        summary = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
        return summary

    def _detect_action_required(self, text: str) -> bool:
        """Quick heuristic check for action items"""
        action_keywords = [
            'please', 'asap', 'urgent', 'deadline', 'by tomorrow',
            'need you to', 'can you', 'could you', 'action required',
            'response needed', 'follow up', 'reminder', 'overdue',
            'waiting for', 'let me know', 'confirm'
        ]
        text_lower = text.lower()
        return any(kw in text_lower for kw in action_keywords)

    def _detect_sentiment(self, text: str) -> str:
        """Quick heuristic sentiment detection"""
        text_lower = text.lower()

        # Urgent indicators
        urgent_keywords = ['urgent', 'asap', 'emergency', 'critical', 'immediately']
        if any(kw in text_lower for kw in urgent_keywords):
            return "urgent"

        # Positive indicators
        positive_keywords = ['thanks', 'great', 'excellent', 'wonderful', 'appreciate', 'congrats']
        positive_count = sum(1 for kw in positive_keywords if kw in text_lower)

        # Negative indicators
        negative_keywords = ['problem', 'issue', 'error', 'failed', 'concern', 'disappointed']
        negative_count = sum(1 for kw in negative_keywords if kw in text_lower)

        if positive_count > negative_count:
            return "positive"
        elif negative_count > positive_count:
            return "negative"
        return "neutral"
