import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { ConfigService } from '@nestjs/config';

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

export interface ProcessThreadResponse {
  results: {
    summarizer?: {
      summary: string;
      word_count: number;
      original_word_count: number;
      compression_ratio: number;
      model_used: string;
    };
    qa?: {
      question?: string;
      answer: string;
      confidence?: number;
      context_length?: number;
      questions_found?: string[];
    };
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

@Injectable()
export class AIServiceClient {
  private readonly logger = new Logger(AIServiceClient.name);
  private readonly httpClient: AxiosInstance;
  private readonly aiServiceUrl: string;

  constructor(private configService: ConfigService) {
    this.aiServiceUrl = this.configService.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    
    this.httpClient = axios.create({
      baseURL: this.aiServiceUrl,
      timeout: 30000, // 30 seconds timeout
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request/response interceptors for logging
    this.httpClient.interceptors.request.use(
      (config) => {
        this.logger.debug(`Making request to AI service: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        this.logger.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    this.httpClient.interceptors.response.use(
      (response) => {
        this.logger.debug(`AI service response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        this.logger.error(`AI service error: ${error.response?.status} ${error.config?.url}`, error.response?.data);
        return Promise.reject(error);
      }
    );
  }

  async healthCheck(): Promise<any> {
    try {
      const response = await this.httpClient.get('/health');
      return response.data;
    } catch (error) {
      this.logger.error('AI Service health check failed:', error);
      throw new Error('AI Service is not available');
    }
  }

  async getAvailableAgents(): Promise<AgentStatus> {
    try {
      const response = await this.httpClient.get('/process/agents');
      return response.data;
    } catch (error) {
      this.logger.error('Failed to get available agents:', error);
      throw new Error('Failed to retrieve available agents');
    }
  }

  async processEmailThread(
    threadData: ThreadData,
    agents?: string[]
  ): Promise<ProcessThreadResponse> {
    try {
      const response = await this.httpClient.post('/process/thread', {
        thread_data: threadData,
        agents: agents
      });
      return response.data;
    } catch (error) {
      this.logger.error('Failed to process email thread:', error);
      throw new Error('Failed to process email thread with AI service');
    }
  }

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
      const response = await this.httpClient.post('/process/summarize', {
        text,
        ...options
      });
      return response.data;
    } catch (error) {
      this.logger.error('Failed to summarize text:', error);
      throw new Error('Failed to summarize text');
    }
  }

  async answerQuestion(
    question: string,
    context: string
  ): Promise<{
    question: string;
    answer: string;
    confidence?: number;
  }> {
    try {
      const response = await this.httpClient.post('/process/qa', {
        question,
        context
      });
      return response.data;
    } catch (error) {
      this.logger.error('Failed to answer question:', error);
      throw new Error('Failed to answer question');
    }
  }

  async getModelStatus(): Promise<any> {
    try {
      const response = await this.httpClient.get('/process/health');
      return response.data;
    } catch (error) {
      this.logger.error('Failed to get model status:', error);
      throw new Error('Failed to get AI model status');
    }
  }
}