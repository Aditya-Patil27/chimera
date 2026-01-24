"""
Critic Agent - Second stage of the Council

Reviews the Drafter's summary for errors, omissions, and hallucinations.
Compares the summary against the original email content.
"""

import logging
from typing import Dict, Any, List
from ..base import Agent
from ...services.llm_client import get_llm_client

logger = logging.getLogger(__name__)

CRITIC_SYSTEM_PROMPT = """You are a critical reviewer whose job is to find errors and omissions in email summaries.

Your role is to:
1. Compare the summary against the original emails carefully
2. Identify any factual errors or hallucinations (information not in the emails)
3. Point out any important information that was missed
4. Note any unclear or ambiguous statements
5. Check that all dates, names, and commitments are accurate

Be thorough and critical - your feedback will be used to improve the summary.
Focus on factual accuracy and completeness."""


class CriticAgent(Agent):
    """Council agent that reviews and critiques the draft summary"""

    def __init__(self):
        self.llm = get_llm_client()
        self.is_loaded = True
        logger.info("Critic agent initialized")

    @property
    def name(self) -> str:
        return "critic"

    def process(self, thread_data: dict, draft_output: dict = None, **kwargs) -> Dict[str, Any]:
        """
        Review the draft summary and identify issues

        Args:
            thread_data: Original email thread data
            draft_output: Output from the Drafter agent

        Returns:
            {
                "issues": ["issue1", "issue2", ...],
                "missing_info": ["info1", "info2", ...],
                "corrections": ["correction1", "correction2", ...],
                "accuracy_score": 0-100
            }
        """
        try:
            if not draft_output:
                return {
                    "issues": ["No draft provided to review"],
                    "missing_info": [],
                    "corrections": [],
                    "accuracy_score": 0
                }

            emails = thread_data.get('emails', [])
            draft = draft_output.get('draft', '')

            if not draft:
                return {
                    "issues": ["Empty draft provided"],
                    "missing_info": [],
                    "corrections": [],
                    "accuracy_score": 0
                }

            # Format emails for comparison
            email_text = self._format_emails(emails)

            prompt = f"""Review the following email summary for accuracy and completeness.

ORIGINAL EMAILS:
{email_text}

DRAFT SUMMARY:
{draft}

KEY POINTS IDENTIFIED:
{self._format_list(draft_output.get('key_points', []))}

ACTION ITEMS IDENTIFIED:
{self._format_list(draft_output.get('action_items', []))}

Please provide your critical review in the following format:

ISSUES FOUND:
- [List any factual errors or hallucinations - things stated that aren't in the emails]

MISSING INFORMATION:
- [List important details from the emails that weren't included in the summary]

SUGGESTED CORRECTIONS:
- [For each issue, suggest how to correct it]

ACCURACY SCORE: [0-100]
- 90-100: Highly accurate, no significant errors
- 70-89: Mostly accurate, minor issues
- 50-69: Some accuracy problems
- Below 50: Significant inaccuracies"""

            # Check if LLM is available
            if not self.llm.is_available():
                return self._fallback_review(draft, emails)

            response = self.llm.generate(
                prompt=prompt,
                system_prompt=CRITIC_SYSTEM_PROMPT,
                max_tokens=1200,
                temperature=0.2  # Lower temperature for more consistent critique
            )

            return self._parse_response(response)

        except Exception as e:
            logger.error(f"Critic error: {str(e)}")
            return {
                "issues": [f"Error during review: {str(e)}"],
                "missing_info": [],
                "corrections": [],
                "accuracy_score": 50,
                "error": str(e)
            }

    def _format_emails(self, emails: list) -> str:
        """Format emails for the prompt"""
        formatted = []
        for i, email in enumerate(emails, 1):
            sender = email.get('from', '') or email.get('sender', 'Unknown')
            subject = email.get('subject', 'No Subject')
            body = email.get('body', '') or email.get('content', '')

            formatted.append(f"""
--- Email {i} ---
From: {sender}
Subject: {subject}
{body[:1000]}  # Limit for context window
""")
        return "\n".join(formatted)

    def _format_list(self, items: list) -> str:
        """Format a list as bullet points"""
        if not items:
            return "- None identified"
        return "\n".join(f"- {item}" for item in items)

    def _parse_response(self, response: str) -> Dict[str, Any]:
        """Parse the critic's response"""
        result = {
            "issues": [],
            "missing_info": [],
            "corrections": [],
            "accuracy_score": 75
        }

        sections = {
            "ISSUES FOUND:": "issues",
            "MISSING INFORMATION:": "missing_info",
            "SUGGESTED CORRECTIONS:": "corrections"
        }

        current_section = None
        current_content = []

        for line in response.split('\n'):
            line_stripped = line.strip()
            line_upper = line_stripped.upper()

            # Check for accuracy score
            if "ACCURACY SCORE:" in line_upper:
                try:
                    # Extract number from line
                    score_str = line_stripped.split(':')[-1].strip()
                    score = int(''.join(c for c in score_str.split()[0] if c.isdigit()))
                    result["accuracy_score"] = min(100, max(0, score))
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
                    self._save_items(result, current_section, current_content)
                current_section = section_found
                current_content = []
            elif current_section:
                if line_stripped.startswith('-') or line_stripped.startswith('•'):
                    current_content.append(line_stripped[1:].strip())
                elif line_stripped and not line_stripped.startswith('['):
                    current_content.append(line_stripped)

        if current_section:
            self._save_items(result, current_section, current_content)

        return result

    def _save_items(self, result: dict, section: str, items: list):
        """Save parsed items to result"""
        result[section] = [item for item in items if item and item.lower() != 'none']

    def _fallback_review(self, draft: str, emails: list) -> Dict[str, Any]:
        """Simple fallback when LLM is not available"""
        # Basic heuristic checks
        issues = []
        missing_info = []

        # Check if draft mentions participants
        participants_in_emails = set()
        for email in emails:
            sender = email.get('from', '') or email.get('sender', '')
            if sender:
                participants_in_emails.add(sender.lower())

        # Check draft length relative to email content
        total_email_length = sum(
            len(email.get('body', '') or email.get('content', ''))
            for email in emails
        )

        if len(draft) > total_email_length * 1.5:
            issues.append("Summary may contain fabricated content (longer than source)")

        if len(draft) < 50:
            missing_info.append("Summary appears too brief")

        return {
            "issues": issues,
            "missing_info": missing_info,
            "corrections": [],
            "accuracy_score": 70 if not issues else 50
        }
