import { Processor, Process, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { ThreadsService } from '../../threads/threads.service';

export interface CouncilSummaryJobData {
  threadId: string;
  userId: string;
}

@Processor('council-summary')
export class CouncilSummaryProcessor {
  private readonly logger = new Logger(CouncilSummaryProcessor.name);

  constructor(private threadsService: ThreadsService) {}

  @Process('analyze')
  async handleCouncilAnalysis(job: Job<CouncilSummaryJobData>) {
    const { threadId, userId } = job.data;
    this.logger.log(`Processing council analysis for thread ${threadId}`);

    try {
      await job.progress(10);

      const summary = await this.threadsService.generateCouncilSummary(threadId);

      await job.progress(100);

      return {
        threadId,
        summaryId: summary.id,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Council analysis failed: ${error.message}`);
      throw error;
    }
  }

  @OnQueueCompleted()
  onComplete(job: Job, result: any) {
    this.logger.log(`Council analysis ${job.id} completed for thread ${result.threadId}`);
  }

  @OnQueueFailed()
  onError(job: Job, error: Error) {
    this.logger.error(`Council analysis ${job.id} failed: ${error.message}`);
  }
}
