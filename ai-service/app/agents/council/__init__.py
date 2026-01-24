"""
Council Agents Package

The LLM Council consists of three agents that work together to produce
high-quality, hallucination-free email summaries:

1. Drafter - Generates an initial detailed summary
2. Critic - Reviews the draft for errors and omissions
3. Judge - Produces the final summary incorporating feedback
"""

from .drafter import DrafterAgent
from .critic import CriticAgent
from .judge import JudgeAgent

__all__ = ['DrafterAgent', 'CriticAgent', 'JudgeAgent']
