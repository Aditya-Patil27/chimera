import { Injectable, Logger } from '@nestjs/common';
import { AIServiceClient, ThreadData, ProcessThreadResponse } from './ai-service.client';

@Injectable()
export class AgentsService {
  private readonly logger = new Logger(AgentsService.name);

  constructor(private readonly aiServiceClient: AIServiceClient) {}

  async processEmailThread(
    threadData: ThreadData,
    requestedAgents?: string[]
  ): Promise<ProcessThreadResponse> {
    this.logger.log(`Processing email thread with ${threadData.emails.length} emails`);
    
    try {
      const result = await this.aiServiceClient.processEmailThread(
        threadData,
        requestedAgents
      );
      
      this.logger.log(`Thread processing completed in ${result.processing_time}s`);
      return result;
    } catch (error) {
      this.logger.error('Error processing email thread:', error);
      throw error;
    }
  }

  async summarizeEmailThread(threadData: ThreadData): Promise<string> {
    this.logger.log('Summarizing email thread');
    
    try {
      const result = await this.aiServiceClient.processEmailThread(
        threadData,
        ['summarizer']
      );
      
      return result.results.summarizer?.summary || 'No summary available';
    } catch (error) {
      this.logger.error('Error summarizing email thread:', error);
      throw error;
    }
  }

  async extractQuestionsFromThread(threadData: ThreadData): Promise<string[]> {
    this.logger.log('Extracting questions from email thread');
    
    try {
      const result = await this.aiServiceClient.processEmailThread(
        threadData,
        ['qa']
      );
      
      return result.results.qa?.questions_found || [];
    } catch (error) {
      this.logger.error('Error extracting questions:', error);
      throw error;
    }
  }

  async answerQuestionAboutThread(
    question: string,
    threadData: ThreadData
  ): Promise<string> {
    this.logger.log(`Answering question: ${question}`);
    
    try {
      // Combine all email content as context
      const context = threadData.emails
        .map(email => `${email.subject || ''} ${email.body}`)
        .join(' ');

      const result = await this.aiServiceClient.answerQuestion(question, context);
      return result.answer;
    } catch (error) {
      this.logger.error('Error answering question:', error);
      throw error;
    }
  }

  async getAvailableAgents() {
    this.logger.log('Getting available AI agents');
    
    try {
      return await this.aiServiceClient.getAvailableAgents();
    } catch (error) {
      this.logger.error('Error getting available agents:', error);
      throw error;
    }
  }

  async checkAIServiceHealth() {
    this.logger.log('Checking AI service health');
    
    try {
      const health = await this.aiServiceClient.healthCheck();
      const modelStatus = await this.aiServiceClient.getModelStatus();
      
      return {
        service: health,
        models: modelStatus
      };
    } catch (error) {
      this.logger.error('AI service health check failed:', error);
      return {
        service: { status: 'unhealthy', error: error.message },
        models: { status: 'unavailable' }
      };
    }
  }
}