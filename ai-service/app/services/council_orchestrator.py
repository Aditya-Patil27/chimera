"""
Council Orchestrator

Coordinates the three-agent Council system:
1. Drafter generates initial summary
2. Critic reviews for errors
3. Judge produces final result

This provides hallucination-free, high-quality email summaries.
"""

import logging
import time
from typing import Dict, Any
from ..agents.council import DrafterAgent, CriticAgent, JudgeAgent

logger = logging.getLogger(__name__)


class CouncilOrchestrator:
    """Orchestrates the LLM Council for deep email analysis"""

    def __init__(self):
        self.drafter = None
        self.critic = None
        self.judge = None
        self._initialize_agents()

    def _initialize_agents(self):
        """Initialize all council agents"""
        try:
            logger.info("Initializing Council agents...")
            self.drafter = DrafterAgent()
            self.critic = CriticAgent()
            self.judge = JudgeAgent()
            logger.info("Council agents initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Council agents: {str(e)}")
            raise

    def process(self, thread_data: dict) -> Dict[str, Any]:
        """
        Run the full Council analysis on an email thread

        Args:
            thread_data: Dictionary with 'emails' key containing email list

        Returns:
            {
                "final_summary": "The refined summary...",
                "drafter_output": {...},
                "critic_feedback": [...],
                "judge_reasoning": "...",
                "confidence": 0-100,
                "processing_time": float,
                "stages": {
                    "drafter_time": float,
                    "critic_time": float,
                    "judge_time": float
                }
            }
        """
        start_time = time.time()
        stages = {}

        try:
            # Stage 1: Drafter
            logger.info("Council Stage 1: Drafter generating initial summary...")
            drafter_start = time.time()
            drafter_output = self.drafter.process(thread_data)
            stages["drafter_time"] = time.time() - drafter_start
            logger.info(f"Drafter completed in {stages['drafter_time']:.2f}s")

            # Stage 2: Critic
            logger.info("Council Stage 2: Critic reviewing draft...")
            critic_start = time.time()
            critic_output = self.critic.process(
                thread_data,
                draft_output=drafter_output
            )
            stages["critic_time"] = time.time() - critic_start
            logger.info(f"Critic completed in {stages['critic_time']:.2f}s")

            # Stage 3: Judge
            logger.info("Council Stage 3: Judge producing final summary...")
            judge_start = time.time()
            judge_output = self.judge.process(
                thread_data,
                draft_output=drafter_output,
                critic_output=critic_output
            )
            stages["judge_time"] = time.time() - judge_start
            logger.info(f"Judge completed in {stages['judge_time']:.2f}s")

            total_time = time.time() - start_time
            logger.info(f"Council analysis completed in {total_time:.2f}s")

            return {
                "final_summary": judge_output.get("final_summary", ""),
                "drafter_output": drafter_output.get("draft", ""),
                "critic_feedback": critic_output.get("issues", []) + critic_output.get("corrections", []),
                "judge_reasoning": judge_output.get("reasoning", ""),
                "confidence": judge_output.get("confidence", 75),
                "key_takeaways": judge_output.get("key_takeaways", []),
                "action_items": judge_output.get("action_items", []),
                "processing_time": total_time,
                "stages": stages,
                "accuracy_score": critic_output.get("accuracy_score", 75)
            }

        except Exception as e:
            logger.error(f"Council processing error: {str(e)}")
            total_time = time.time() - start_time
            return {
                "final_summary": f"Error during Council analysis: {str(e)}",
                "drafter_output": "",
                "critic_feedback": [],
                "judge_reasoning": "",
                "confidence": 0,
                "key_takeaways": [],
                "action_items": [],
                "processing_time": total_time,
                "stages": stages,
                "error": str(e)
            }

    def get_status(self) -> Dict[str, Any]:
        """Get the status of all council agents"""
        return {
            "drafter": {
                "name": "drafter",
                "loaded": self.drafter is not None and self.drafter.is_loaded
            },
            "critic": {
                "name": "critic",
                "loaded": self.critic is not None and self.critic.is_loaded
            },
            "judge": {
                "name": "judge",
                "loaded": self.judge is not None and self.judge.is_loaded
            }
        }


# Singleton instance
_council_orchestrator = None


def get_council_orchestrator() -> CouncilOrchestrator:
    """Get the singleton Council orchestrator instance"""
    global _council_orchestrator
    if _council_orchestrator is None:
        _council_orchestrator = CouncilOrchestrator()
    return _council_orchestrator
