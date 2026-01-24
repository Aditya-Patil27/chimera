from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Server configuration
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    DEBUG: bool = True

    # Model Configuration
    MODEL_NAME: str = "google-t5/t5-small"
    MAX_LENGTH: int = 512
    GEMINI_API_KEY: Optional[str] = None

    # API configuration
    API_V1_STR: str = "/api/v1"

    # CORS settings
    BACKEND_CORS_ORIGINS: list = ["*"]

    model_config = {
        "env_file": ".env",
        "case_sensitive": True
    }

settings = Settings()