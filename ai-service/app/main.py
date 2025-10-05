from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import process
from app.core.config import settings
import uvicorn

app = FastAPI(
    title="Project Chimera AI Service",
    description="Processes email threads using a pool of NLP agents and T5 summarization.",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the router that handles processing requests
app.include_router(process.router)

@app.get("/", tags=["Health Check"])
def read_root():
    return {"status": "AI service is running", "version": "1.0.0"}

@app.get("/health", tags=["Health Check"])
def health():
    return {"status": "healthy", "service": "ai-service"}

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=getattr(settings, 'HOST', '127.0.0.1'),
        port=getattr(settings, 'PORT', 8000),
        reload=getattr(settings, 'DEBUG', True)
    )