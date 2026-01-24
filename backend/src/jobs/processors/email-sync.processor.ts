import { Processor, Process, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { GmailService } from '../../gmail/gmail.service';
import { ThreadsService } from '../../threads/threads.service';
import { SupabaseService } from '../../database/supabase.service';

export interface EmailSyncJobData {
  userId: string;
  maxResults?: number;
  generateSummaries?: boolean;
}

@Processor('email-sync')
export class EmailSyncProcessor {
  private readonly logger = new Logger(EmailSyncProcessor.name);

  constructor(
    private gmailService: GmailService,
    private threadsService: ThreadsService,
    private supabaseService: SupabaseService,
  ) {}

  @Process('sync')
  async handleSync(job: Job<EmailSyncJobData>) {
    const { userId, maxResults = 50, generateSummaries = true } = job.data;
    this.logger.log(`Processing email sync for user ${userId}`);

    try {
      // Step 1: Sync emails from Gmail
      const syncedCount = await this.gmailService.syncInbox(userId, maxResults);
      await job.progress(50);

      // Step 2: Generate scribe summaries for new threads
      if (generateSummaries) {
        const threads = await this.supabaseService.getThreads(userId, maxResults);

        for (let i = 0; i < threads.length; i++) {
          const thread = threads[i];

          // Check if summary already exists
          const existingSummary = await this.supabaseService.getSummary(
            thread.id,
            'scribe',
          );

          if (!existingSummary) {
            try {
              await this.threadsService.generateScribeSummary(thread.id);
              this.logger.debug(`Generated summary for thread ${thread.id}`);
            } catch (error) {
              this.logger.warn(`Failed to generate summary for ${thread.id}: ${error.message}`);
            }
          }

          // Update progress
          const progress = 50 + Math.round((i / threads.length) * 50);
          await job.progress(progress);
        }
      }

      return {
        syncedCount,
        userId,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Email sync failed: ${error.message}`);
      throw error;
    }
  }

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.log(`Processing job ${job.id} of type ${job.name}`);
  }

  @OnQueueCompleted()
  onComplete(job: Job, result: any) {
    this.logger.log(`Job ${job.id} completed. Synced ${result.syncedCount} threads`);
  }

  @OnQueueFailed()
  onError(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} failed: ${error.message}`);
  }
}
