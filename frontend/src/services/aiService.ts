import axios, { AxiosResponse } from 'axios';

const AI_SERVICE_URL = process.env.REACT_APP_AI_SERVICE_URL || 'http://localhost:8000';

export interface EmailData {
  subject?: string;
  body: string;
  sender?: string;
  timestamp?: string;
}

export interface ThreadData {
  emails: EmailData[];
  participants?: string[];
  subject?: string;
}

export interface SummaryResult {
  summary: string;
  word_count: number;
  original_word_count: number;
  compression_ratio: number;
  model_used: string;
}

export interface QAResult {
  question?: string;
  answer: string;
  confidence?: number;
  context_length?: number;
  questions_found?: string[];
}

export interface ProcessThreadResponse {
  results: {
    summarizer?: SummaryResult;
    qa?: QAResult;
  };
  agents_used: string[];
  processing_time?: number;
}

export interface AgentStatus {
  available_agents: string[];
  agent_status: {
    [key: string]: {
      name: string;
      loaded: boolean;
      model: boolean;
    };
  };
}

class AIServiceAPI {
  private baseURL: string;

  constructor() {
    this.baseURL = AI_SERVICE_URL;
  }

  // Health check
  async healthCheck(): Promise<any> {
    try {
      const response = await axios.get(`${this.baseURL}/health`);
      return response.data;
    } catch (error) {
      console.error('AI Service health check failed:', error);
      throw error;
    }
  }

  // Get available agents
  async getAvailableAgents(): Promise<AgentStatus> {
    try {
      const response: AxiosResponse<AgentStatus> = await axios.get(
        `${this.baseURL}/process/agents`
      );
      return response.data;
    } catch (error) {
      console.error('Failed to get available agents:', error);
      throw error;
    }
  }

  // Process email thread with multiple agents
  async processEmailThread(
    threadData: ThreadData,
    agents?: string[]
  ): Promise<ProcessThreadResponse> {
    try {
      const response: AxiosResponse<ProcessThreadResponse> = await axios.post(
        `${this.baseURL}/process/thread`,
        {
          thread_data: threadData,
          agents: agents
        }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to process email thread:', error);
      throw error;
    }
  }

  // Direct text summarization
  async summarizeText(
    text: string,
    options?: {
      max_length?: number;
      min_length?: number;
      do_sample?: boolean;
    }
  ): Promise<{
    summary: string;
    original_length: number;
    summary_length: number;
  }> {
    try {
      const response = await axios.post(`${this.baseURL}/process/summarize`, {
        text,
        ...options
      });
      return response.data;
    } catch (error) {
      console.error('Failed to summarize text:', error);
      throw error;
    }
  }

  // Question answering
  async answerQuestion(
    question: string,
    context: string
  ): Promise<{
    question: string;
    answer: string;
    confidence?: number;
  }> {
    try {
      const response = await axios.post(`${this.baseURL}/process/qa`, {
        question,
        context
      });
      return response.data;
    } catch (error) {
      console.error('Failed to answer question:', error);
      throw error;
    }
  }

  // Check AI service model status
  async getModelStatus(): Promise<any> {
    try {
      const response = await axios.get(`${this.baseURL}/process/health`);
      return response.data;
    } catch (error) {
      console.error('Failed to get model status:', error);
      throw error;
    }
  }
}

export const aiServiceAPI = new AIServiceAPI();