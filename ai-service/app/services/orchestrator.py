from typing import Dict, List, Any
from app.agents.summarizer import SummarizerAgent
from app.agents.qa import QAAgent
from app.agents.scribe import ScribeAgent
import logging

logger = logging.getLogger(__name__)

class AgentOrchestrator:
    """Orchestrates multiple AI agents for email thread processing"""

    def __init__(self):
        self.agents = {}
        self._initialize_agents()

    def _initialize_agents(self):
        """Initialize all available agents"""
        try:
            logger.info("Initializing AI agents...")

            # Initialize summarizer agent
            self.agents['summarizer'] = SummarizerAgent()

            # Initialize QA agent
            self.agents['qa'] = QAAgent()

            # Initialize scribe agent (fast summarization)
            self.agents['scribe'] = ScribeAgent()

            logger.info(f"Initialized {len(self.agents)} agents: {list(self.agents.keys())}")

        except Exception as e:
            logger.error(f"Error initializing agents: {str(e)}")
            raise e

    async def process_thread(self, thread_data: Dict[str, Any], agent_names: List[str] = None) -> Dict[str, Any]:
        """
        Process email thread using specified agents

        Args:
            thread_data: Email thread data
            agent_names: List of agent names to use (if None, uses all agents)

        Returns:
            Dictionary with results from each agent
        """
        if agent_names is None:
            agent_names = list(self.agents.keys())

        results = {}

        for agent_name in agent_names:
            if agent_name not in self.agents:
                logger.warning(f"Agent '{agent_name}' not found")
                results[agent_name] = {"error": f"Agent '{agent_name}' not available"}
                continue

            try:
                logger.info(f"Processing with agent: {agent_name}")
                agent_result = self.agents[agent_name].process(thread_data)
                results[agent_name] = agent_result

            except Exception as e:
                logger.error(f"Error processing with agent '{agent_name}': {str(e)}")
                results[agent_name] = {"error": str(e)}

        return results

    def process_scribe(self, thread_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Fast processing with Scribe agent for inbox TL;DR

        Args:
            thread_data: Email thread data

        Returns:
            Scribe summary result
        """
        if 'scribe' not in self.agents:
            raise RuntimeError("Scribe agent not initialized")

        return self.agents['scribe'].process(thread_data)

    def get_available_agents(self) -> List[str]:
        """Get list of available agent names"""
        return list(self.agents.keys())

    def get_agent_status(self) -> Dict[str, Dict[str, Any]]:
        """Get status of all agents"""
        status = {}

        for name, agent in self.agents.items():
            status[name] = {
                "name": agent.name,
                "loaded": getattr(agent, 'is_loaded', False),
                "model": getattr(agent, 'model', None) is not None
            }

        return status

# Global orchestrator instance
orchestrator = AgentOrchestrator()
