"""
Judge Agent - Final stage of the Council

Synthesizes the Drafter's summary with the Critic's feedback
to produce the final, hallucination-free summary.
"""

import logging
from typing import Dict, Any
from ..base import Agent
from ...services.llm_client import get_llm_client

logger = logging.getLogger(__name__)

JUDGE_SYSTEM_PROMPT = """You are the final judge in an email summarization council.

Your role is to:
1. Consider the original draft summary
2. Apply the critic's feedback and corrections
3. Produce a final, polished summary that is accurate and complete
4. Ensure no hallucinations or unsupported claims remain
5. Make the summary clear, concise, and actionable

You are the last line of defense against inaccuracies. Only include information
that can be directly traced to the original emails."""


class JudgeAgent(Agent):
    """Council agent that produces the final refined summary"""

    def __init__(self):
        self.llm = get_llm_client()
        self.is_loaded = True
        logger.info("Judge agent initialized")

    @property
    def name(self) -> str:
        return "judge"

    def process(
        self,
        thread_data: dict,
        draft_output: dict = None,
        critic_output: dict = None,
        **kwargs
    ) -> Dict[str, Any]:
        """
        Produce final summary incorporating all feedback

        Args:
            thread_data: Original email thread data
            draft_output: Output from the Drafter agent
            critic_output: Output from the Critic agent

        Returns:
            {
                "final_summary": "Refined summary...",
                "confidence": 0-100,
                "key_takeaways": ["point1", "point2", ...],
                "action_items": ["action1", "action2", ...],
                "reasoning": "Explanation of changes made..."
            }
        """
        try:
            draft = draft_output.get('draft', '') if draft_output else ''
            issues = critic_output.get('issues', []) if critic_output else []
            corrections = critic_output.get('corrections', []) if critic_output else []
            missing_info = critic_output.get('missing_info', []) if critic_output else []
            accuracy_score = critic_output.get('accuracy_score', 75) if critic_output else 75

            emails = thread_data.get('emails', [])
            email_text = self._format_emails(emails)

            prompt = f"""You are the final judge in an email summarization council.

ORIGINAL EMAILS:
{email_text}

DRAFT SUMMARY:
{draft}

CRITIC'S FEEDBACK:
Issues Found:
{self._format_list(issues)}

Missing Information:
{self._format_list(missing_info)}

Suggested Corrections:
{self._format_list(corrections)}

Critic's Accuracy Score: {accuracy_score}/100

Please produce the FINAL SUMMARY by:
1. Keeping accurate parts of the draft
2. Correcting any errors the critic identified
3. Adding any missing important information
4. Removing any hallucinated content

Respond in this format:

FINAL SUMMARY:
[Write the refined, accurate summary - 2-3 paragraphs]

KEY TAKEAWAYS:
- [Most important points from the thread]

ACTION ITEMS:
- [Any actions, deadlines, or commitments]

CHANGES MADE:
[Brief explanation of what you corrected or added]

CONFIDENCE: [0-100]
- How confident you are in the accuracy of this summary"""

            # Check if LLM is available
            if not self.llm.is_available():
                return self._fallback_judge(draft, draft_output, critic_output)

            response = self.llm.generate(
                prompt=prompt,
                system_prompt=JUDGE_SYSTEM_PROMPT,
                max_tokens=1500,
                temperature=0.2
            )

            return self._parse_response(response)

        except Exception as e:
            logger.error(f"Judge error: {str(e)}")
            return {
                "final_summary": draft_output.get('draft', 'Error generating summary') if draft_output else 'Error',
                "confidence": 30,
                "key_takeaways": draft_output.get('key_points', []) if draft_output else [],
                "action_items": draft_output.get('action_items', []) if draft_output else [],
                "reasoning": f"Error in judge processing: {str(e)}",
                "error": str(e)
            }

    def _format_emails(self, emails: list) -> str:
        """Format emails for context (abbreviated)"""
        formatted = []
        for i, email in enumerate(emails[-5:], 1):  # Last 5 emails for context
            sender = email.get('from', '') or email.get('sender', 'Unknown')
            body = email.get('body', '') or email.get('content', '')
            formatted.append(f"[{sender}]: {body[:500]}")
        return "\n\n".join(formatted)

    def _format_list(self, items: list) -> str:
        """Format a list as bullet points"""
        if not items:
            return "- None"
        return "\n".join(f"- {item}" for item in items[:10])  # Limit to 10 items

    def _parse_response(self, response: str) -> Dict[str, Any]:
        """Parse the judge's response"""
        result = {
            "final_summary": "",
            "confidence": 75,
            "key_takeaways": [],
            "action_items": [],
            "reasoning": ""
        }

        sections = {
            "FINAL SUMMARY:": "final_summary",
            "KEY TAKEAWAYS:": "key_takeaways",
            "ACTION ITEMS:": "action_items",
            "CHANGES MADE:": "reasoning"
        }

        current_section = None
        current_content = []

        for line in response.split('\n'):
            line_stripped = line.strip()
            line_upper = line_stripped.upper()

            # Check for confidence score
            if "CONFIDENCE:" in line_upper:
                try:
                    score_str = line_stripped.split(':')[-1].strip()
                    score = int(''.join(c for c in score_str.split()[0] if c.isdigit()))
                    result["confidence"] = min(100, max(0, score))
                except:
                    pass
                continue

            # Check if this is a section header
            section_found = None
            for header, key in sections.items():
                if line_upper.startswith(header.rstrip(':')):
                    section_found = key
                    break

            if section_found:
                if current_section:
                    self._save_section(result, current_section, current_content)
                current_section = section_found
                current_content = []
            elif current_section:
                current_content.append(line)

        if current_section:
            self._save_section(result, current_section, current_content)

        return result

    def _save_section(self, result: dict, section: str, content: list):
        """Save parsed section content"""
        if section in ["final_summary", "reasoning"]:
            result[section] = "\n".join(content).strip()
        else:
            items = []
            for line in content:
                line = line.strip()
                if line.startswith('-') or line.startswith('•'):
                    items.append(line[1:].strip())
                elif line and not line.startswith('['):
                    items.append(line)
            result[section] = [item for item in items if item]

    def _fallback_judge(
        self,
        draft: str,
        draft_output: dict,
        critic_output: dict
    ) -> Dict[str, Any]:
        """Fallback when LLM is not available"""
        # Use draft with basic adjustments based on critic feedback
        accuracy_score = critic_output.get('accuracy_score', 75) if critic_output else 75

        return {
            "final_summary": draft if draft else "Summary unavailable without LLM.",
            "confidence": accuracy_score,
            "key_takeaways": draft_output.get('key_points', [])[:5] if draft_output else [],
            "action_items": draft_output.get('action_items', [])[:5] if draft_output else [],
            "reasoning": "Fallback mode - LLM not available for refinement."
        }
