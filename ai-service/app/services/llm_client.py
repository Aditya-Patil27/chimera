"""
LLM Client for Gemini API

Provides a unified interface for calling Gemini API for the Council agents.
"""

import os
import logging
from typing import Optional
import google.generativeai as genai

logger = logging.getLogger(__name__)


class LLMClient:
    """Client for interacting with Gemini API"""

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            logger.warning("GEMINI_API_KEY not set. Council features will be limited.")
            self.client = None
        else:
            genai.configure(api_key=self.api_key)
            self.client = genai.GenerativeModel('gemini-pro')
            logger.info("Gemini API client initialized")

    def is_available(self) -> bool:
        """Check if LLM client is available"""
        return self.client is not None

    def generate(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        max_tokens: int = 1024,
        temperature: float = 0.7,
        model: str = "gemini-pro"
    ) -> str:
        """
        Generate a response from Gemini

        Args:
            prompt: The user prompt
            system_prompt: Optional system message (prepended to prompt)
            max_tokens: Maximum tokens in response
            temperature: Sampling temperature
            model: Gemini model to use

        Returns:
            Generated text response
        """
        if not self.client:
            raise RuntimeError("Gemini API client not available. Set GEMINI_API_KEY.")

        try:
            # Combine system prompt with user prompt if provided
            full_prompt = prompt
            if system_prompt:
                full_prompt = f"{system_prompt}\n\n{prompt}"

            # Configure generation parameters
            generation_config = genai.types.GenerationConfig(
                max_output_tokens=max_tokens,
                temperature=temperature,
            )

            # Generate response
            response = self.client.generate_content(
                full_prompt,
                generation_config=generation_config
            )

            # Extract text from response
            if response.text:
                return response.text
            return ""

        except Exception as e:
            logger.error(f"Gemini API error: {str(e)}")
            raise


# Singleton instance
_llm_client: Optional[LLMClient] = None


def get_llm_client() -> LLMClient:
    """Get the singleton LLM client instance"""
    global _llm_client
    if _llm_client is None:
        _llm_client = LLMClient()
    return _llm_client
