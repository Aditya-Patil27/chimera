import { Controller, Post, Get, Query, UseGuards, Req, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  private readonly logger = new Logger(SyncController.name);

  constructor(
    @InjectQueue('email-sync') private emailSyncQueue: Queue,
  ) {}

  @Post('trigger')
  async triggerSync(
    @Req() req: any,
    @Query('maxResults') maxResults?: number,
  ) {
    const userId = req.user.sub;
    this.logger.log(`Triggering sync for user ${userId}`);

    const job = await this.emailSyncQueue.add('sync', {
      userId,
      maxResults: maxResults || 50,
      generateSummaries: true,
    });

    return {
      jobId: job.id,
      status: 'queued',
      message: 'Email sync started',
    };
  }

  @Get('status')
  async getSyncStatus(@Req() req: any) {
    const userId = req.user.sub;

    // Get recent jobs for this user
    const jobs = await this.emailSyncQueue.getJobs([
      'active',
      'waiting',
      'completed',
      'failed',
    ]);

    const userJobs = jobs
      .filter((job) => job.data.userId === userId)
      .slice(0, 10)
      .map((job) => ({
        id: job.id,
        status: job.finishedOn
          ? 'completed'
          : job.failedReason
            ? 'failed'
            : job.processedOn
              ? 'active'
              : 'waiting',
        progress: job.progress(),
        createdAt: new Date(job.timestamp).toISOString(),
        finishedAt: job.finishedOn
          ? new Date(job.finishedOn).toISOString()
          : null,
        error: job.failedReason || null,
      }));

    return {
      jobs: userJobs,
      hasActiveJob: userJobs.some((j) => j.status === 'active' || j.status === 'waiting'),
    };
  }
}
