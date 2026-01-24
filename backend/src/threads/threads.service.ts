import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ThreadsService {
  private readonly logger = new Logger(ThreadsService.name);

  constructor(
    private supabaseService: SupabaseService,
    private aiService: AiService,
  ) {}

  async getThreads(userId: string, limit = 50, offset = 0) {
    const threads = await this.supabaseService.getThreads(userId, limit, offset);
    return threads;
  }

  async getThread(threadId: string) {
    const thread = await this.supabaseService.getThread(threadId);
    if (!thread) {
      throw new NotFoundException(`Thread ${threadId} not found`);
    }
    return thread;
  }

  async getSummary(threadId: string, type: 'scribe' | 'council' = 'scribe') {
    const summary = await this.supabaseService.getSummary(threadId, type);
    return summary;
  }

  async generateScribeSummary(threadId: string) {
    this.logger.log(`Generating scribe summary for thread ${threadId}`);

    const thread = await this.getThread(threadId);

    // Check if we already have a recent scribe summary
    const existingSummary = await this.supabaseService.getSummary(threadId, 'scribe');
    if (existingSummary) {
      this.logger.log(`Using existing scribe summary for thread ${threadId}`);
      return existingSummary;
    }

    // Prepare email data for AI service
    const emails = thread.emails.map((email: any) => ({
      subject: email.subject,
      body: email.body_text,
      sender: email.from_email,
      timestamp: email.timestamp,
    }));

    // Call AI service
    const result = await this.aiService.generateScribeSummary({ emails });

    // Save summary
    const summary = await this.supabaseService.saveSummary({
      thread_id: threadId,
      type: 'scribe',
      content: result.tldr,
      word_count: result.tldr.split(/\s+/).length,
      agent_metadata: {
        action_required: result.action_required,
        sentiment: result.sentiment,
        from: result.from,
        processing_time: result.processing_time,
      },
    });

    return summary;
  }

  async generateCouncilSummary(threadId: string) {
    this.logger.log(`Generating council summary for thread ${threadId}`);

    const thread = await this.getThread(threadId);

    // Prepare email data
    const emails = thread.emails.map((email: any) => ({
      subject: email.subject,
      body: email.body_text,
      sender: email.from_email,
      timestamp: email.timestamp,
    }));

    // Call AI service for council analysis
    const result = await this.aiService.generateCouncilSummary({ emails });

    // Save summary
    const summary = await this.supabaseService.saveSummary({
      thread_id: threadId,
      type: 'council',
      content: result.final_summary,
      word_count: result.final_summary.split(/\s+/).length,
      agent_metadata: {
        drafter_output: result.drafter_output,
        critic_feedback: result.critic_feedback,
        judge_reasoning: result.judge_reasoning,
        processing_time: result.processing_time,
        confidence: result.confidence,
      },
    });

    return summary;
  }

  async markAsRead(threadId: string) {
    const supabase = this.supabaseService.getClient();
    const { error } = await supabase
      .from('threads')
      .update({ unread: false, updated_at: new Date().toISOString() })
      .eq('id', threadId);

    if (error) throw error;
    return { success: true };
  }

  async archiveThread(threadId: string) {
    const supabase = this.supabaseService.getClient();
    const { error } = await supabase
      .from('threads')
      .update({
        labels: supabase.rpc('array_remove', { arr: 'labels', elem: 'INBOX' }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', threadId);

    if (error) throw error;
    return { success: true };
  }
}
