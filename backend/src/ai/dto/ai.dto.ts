export interface EmailData {
  subject?: string;
  body: string;
  sender?: string;
  timestamp?: string;
}

export interface ThreadData {
  emails: EmailData[];
}

export interface ScribeSummaryResult {
  tldr: string;
  from: string;
  action_required: boolean;
  sentiment: string;
  processing_time: number;
}

export interface CouncilSummaryResult {
  final_summary: string;
  drafter_output: string;
  critic_feedback: string[];
  judge_reasoning: string;
  confidence: number;
  processing_time: number;
}

export interface SemanticSearchResult {
  answer: string;
  sources: {
    thread_id: string;
    email_id: string;
    snippet: string;
    relevance_score: number;
  }[];
  processing_time: number;
}
