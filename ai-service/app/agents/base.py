from abc import ABC, abstractmethod

class Agent(ABC):
    """Abstract base class for all AI/NLP agents."""
    
    @property
    @abstractmethod
    def name(self) -> str:
        """A unique name for the agent's output key."""
        pass

    @abstractmethod
    def process(self, thread_data: dict) -> dict:
        """Processes the thread data and returns a structured dictionary."""
        pass