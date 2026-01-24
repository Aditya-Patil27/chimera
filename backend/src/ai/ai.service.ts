import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ThreadData,
  ScribeSummaryResult,
  CouncilSummaryResult,
  SemanticSearchResult,
} from './dto/ai.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly aiServiceUrl: string;

  constructor(private configService: ConfigService) {
    this.aiServiceUrl = this.configService.get<string>('aiService.url') || 'http://localhost:8000';
  }

  private async makeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' = 'POST',
    body?: any,
  ): Promise<T> {
    const url = `${this.aiServiceUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`AI service error: ${response.status} - ${errorText}`);
        throw new HttpException(
          `AI service error: ${errorText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      return response.json();
    } catch (error) {
      if (error instanceof HttpException) throw error;

      this.logger.error(`AI service connection error: ${error.message}`);
      throw new HttpException(
        'AI service unavailable',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async checkHealth(): Promise<{ status: string; ready: boolean }> {
    return this.makeRequest('/process/health', 'GET');
  }

  async getAvailableAgents(): Promise<{ available_agents: string[] }> {
    return this.makeRequest('/process/agents', 'GET');
  }

  async generateScribeSummary(threadData: ThreadData): Promise<ScribeSummaryResult> {
    this.logger.log('Generating scribe summary');
    const startTime = Date.now();

    const result = await this.makeRequest<any>('/process/scribe', 'POST', {
      thread_data: threadData,
    });

    const processingTime = (Date.now() - startTime) / 1000;
    this.logger.log(`Scribe summary generated in ${processingTime}s`);

    return {
      ...result,
      processing_time: processingTime,
    };
  }

  async generateCouncilSummary(threadData: ThreadData): Promise<CouncilSummaryResult> {
    this.logger.log('Generating council summary (deep analysis)');
    const startTime = Date.now();

    const result = await this.makeRequest<any>('/process/council', 'POST', {
      thread_data: threadData,
    });

    const processingTime = (Date.now() - startTime) / 1000;
    this.logger.log(`Council summary generated in ${processingTime}s`);

    return {
      ...result,
      processing_time: processingTime,
    };
  }

  async semanticSearch(
    userId: string,
    query: string,
    maxResults = 5,
  ): Promise<SemanticSearchResult> {
    this.logger.log(`Semantic search: "${query}"`);
    const startTime = Date.now();

    const result = await this.makeRequest<any>('/search/semantic', 'POST', {
      user_id: userId,
      query,
      max_results: maxResults,
    });

    const processingTime = (Date.now() - startTime) / 1000;
    this.logger.log(`Semantic search completed in ${processingTime}s`);

    return {
      ...result,
      processing_time: processingTime,
    };
  }

  async processThread(
    threadData: ThreadData,
    agents: string[] = ['summarizer'],
  ): Promise<any> {
    return this.makeRequest('/process/thread', 'POST', {
      thread_data: threadData,
      agents,
    });
  }
}
