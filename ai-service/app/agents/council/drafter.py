"""
Drafter Agent - First stage of the Council

Generates an initial detailed summary of the email thread.
Uses Claude API for high-quality summarization.
"""

import logging
from typing import Dict, Any
from ..base import Agent
from ...services.llm_client import get_llm_client

logger = logging.getLogger(__name__)

DRAFTER_SYSTEM_PROMPT = """You are a meticulous email analyst tasked with creating comprehensive summaries.

Your role is to:
1. Read the email thread carefully
2. Identify ALL key points, decisions, and action items
3. Note important dates, deadlines, and commitments
4. Capture the main participants and their positions
5. Summarize in a structured, detailed format

Be thorough - it's better to include more detail than to miss something important.
The summary will be reviewed and refined by other agents, so focus on completeness."""


class DrafterAgent(Agent):
    """Council agent that creates the initial draft summary"""

    def __init__(self):
        self.llm = get_llm_client()
        self.is_loaded = True
        logger.info("Drafter agent initialized")

    @property
    def name(self) -> str:
        return "drafter"

    def process(self, thread_data: dict, **kwargs) -> Dict[str, Any]:
        """
        Generate initial draft summary of the email thread

        Args:
            thread_data: Dictionary containing 'emails' list

        Returns:
            {
                "draft": "Detailed summary...",
                "key_points": ["point1", "point2", ...],
                "participants": ["name1", "name2", ...],
                "action_items": ["action1", "action2", ...]
            }
        """
        try:
            emails = thread_data.get('emails', [])
            if not emails:
                return {
                    "draft": "No email content to analyze.",
                    "key_points": [],
                    "participants": [],
                    "action_items": []
                }

            # Format emails for the prompt
            email_text = self._format_emails(emails)

            prompt = f"""Analyze the following email thread and provide a comprehensive summary.

EMAIL THREAD:
{email_text}

Provide your analysis in the following format:

SUMMARY:
[Write a detailed 2-3 paragraph summary covering all important points]

KEY POINTS:
- [List each key point on a new line]

PARTICIPANTS:
- [List each participant and their role/position]

ACTION ITEMS:
- [List any action items, deadlines, or commitments]"""

            # Check if LLM is available
            if not self.llm.is_available():
                # Fallback to simple extraction
                return self._fallback_process(emails)

            response = self.llm.generate(
                prompt=prompt,
                system_prompt=DRAFTER_SYSTEM_PROMPT,
                max_tokens=1500,
                temperature=0.3
            )

            # Parse the response
            return self._parse_response(response)

        except Exception as e:
            logger.error(f"Drafter error: {str(e)}")
            return {
                "draft": f"Error generating draft: {str(e)}",
                "key_points": [],
                "participants": [],
                "action_items": [],
                "error": str(e)
            }

    def _format_emails(self, emails: list) -> str:
        """Format emails for the prompt"""
        formatted = []
        for i, email in enumerate(emails, 1):
            sender = email.get('from', '') or email.get('sender', 'Unknown')
            subject = email.get('subject', 'No Subject')
            body = email.get('body', '') or email.get('content', '')
            timestamp = email.get('timestamp', '')

            formatted.append(f"""
--- Email {i} ---
From: {sender}
Subject: {subject}
Date: {timestamp}
Content:
{body}
""")
        return "\n".join(formatted)

    def _parse_response(self, response: str) -> Dict[str, Any]:
        """Parse the LLM response into structured format"""
        result = {
            "draft": "",
            "key_points": [],
            "participants": [],
            "action_items": []
        }

        sections = {
            "SUMMARY:": "draft",
            "KEY POINTS:": "key_points",
            "PARTICIPANTS:": "participants",
            "ACTION ITEMS:": "action_items"
        }

        current_section = None
        current_content = []

        for line in response.split('\n'):
            line_upper = line.strip().upper()

            # Check if this is a section header
            section_found = None
            for header, key in sections.items():
                if line_upper.startswith(header.rstrip(':')):
                    section_found = key
                    break

            if section_found:
                # Save previous section
                if current_section:
                    self._save_section(result, current_section, current_content)
                current_section = section_found
                current_content = []
            elif current_section:
                current_content.append(line)

        # Save last section
        if current_section:
            self._save_section(result, current_section, current_content)

        return result

    def _save_section(self, result: dict, section: str, content: list):
        """Save parsed section content"""
        if section == "draft":
            result["draft"] = "\n".join(content).strip()
        else:
            # Parse bullet points
            items = []
            for line in content:
                line = line.strip()
                if line.startswith('-') or line.startswith('•'):
                    items.append(line[1:].strip())
                elif line and not line.startswith('['):
                    items.append(line)
            result[section] = items

    def _fallback_process(self, emails: list) -> Dict[str, Any]:
        """Simple fallback when LLM is not available"""
        participants = set()
        subjects = []

        for email in emails:
            sender = email.get('from', '') or email.get('sender', '')
            if sender:
                participants.add(sender.split('<')[0].strip())
            subject = email.get('subject', '')
            if subject and subject not in subjects:
                subjects.append(subject)

        body_preview = ""
        if emails:
            body = emails[-1].get('body', '') or emails[-1].get('content', '')
            body_preview = body[:500] if body else ""

        return {
            "draft": f"Thread about: {', '.join(subjects[:3])}. {body_preview}",
            "key_points": subjects[:5],
            "participants": list(participants)[:10],
            "action_items": []
        }
