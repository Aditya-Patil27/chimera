import { Injectable, Logger } from '@nestjs/common';
import { google, gmail_v1 } from 'googleapis';
import { AuthService } from '../auth/auth.service';
import { SupabaseService } from '../database/supabase.service';
import { parseThread, parseMessage, ParsedThread, ParsedEmail } from './parsers/message.parser';

@Injectable()
export class GmailService {
  private readonly logger = new Logger(GmailService.name);

  constructor(
    private authService: AuthService,
    private supabaseService: SupabaseService,
  ) {}

  private async getGmailClient(userId: string): Promise<gmail_v1.Gmail> {
    const accessToken = await this.authService.getValidAccessToken(userId);

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });

    return google.gmail({ version: 'v1', auth: oauth2Client });
  }

  async fetchThreadList(
    userId: string,
    maxResults = 50,
    pageToken?: string,
  ): Promise<{ threads: gmail_v1.Schema$Thread[]; nextPageToken?: string }> {
    const gmail = await this.getGmailClient(userId);

    const response = await gmail.users.threads.list({
      userId: 'me',
      maxResults,
      pageToken,
      labelIds: ['INBOX'],
    });

    return {
      threads: response.data.threads || [],
      nextPageToken: response.data.nextPageToken || undefined,
    };
  }

  async fetchThread(userId: string, threadId: string): Promise<ParsedThread> {
    const gmail = await this.getGmailClient(userId);

    const response = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
      format: 'full',
    });

    return parseThread(response.data);
  }

  async fetchMessage(userId: string, messageId: string): Promise<ParsedEmail> {
    const gmail = await this.getGmailClient(userId);

    const response = await gmail.users.messages.get({
      userId: 'me',
      id: messageId,
      format: 'full',
    });

    return parseMessage(response.data);
  }

  async markAsRead(userId: string, threadId: string): Promise<void> {
    const gmail = await this.getGmailClient(userId);

    // Get all message IDs in the thread
    const thread = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
      format: 'minimal',
    });

    const messageIds = thread.data.messages?.map((m) => m.id).filter((id): id is string => id !== null && id !== undefined) || [];

    // Remove UNREAD label from all messages
    for (const messageId of messageIds) {
      await gmail.users.messages.modify({
        userId: 'me',
        id: messageId,
        requestBody: {
          removeLabelIds: ['UNREAD'],
        },
      });
    }
  }

  async archiveThread(userId: string, threadId: string): Promise<void> {
    const gmail = await this.getGmailClient(userId);

    const thread = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
      format: 'minimal',
    });

    const messageIds = thread.data.messages?.map((m) => m.id).filter((id): id is string => id !== null && id !== undefined) || [];

    for (const messageId of messageIds) {
      await gmail.users.messages.modify({
        userId: 'me',
        id: messageId,
        requestBody: {
          removeLabelIds: ['INBOX'],
        },
      });
    }
  }

  async syncInbox(userId: string, maxResults = 50): Promise<number> {
    this.logger.log(`Starting inbox sync for user ${userId}`);

    const { threads: threadList } = await this.fetchThreadList(userId, maxResults);
    let syncedCount = 0;

    for (const threadSummary of threadList) {
      try {
        if (!threadSummary.id) continue;

        const parsedThread = await this.fetchThread(userId, threadSummary.id);

        // Upsert thread
        const dbThread = await this.supabaseService.upsertThread({
          user_id: userId,
          gmail_thread_id: parsedThread.gmail_thread_id,
          subject: parsedThread.subject,
          snippet: parsedThread.snippet,
          participants: parsedThread.participants,
          labels: parsedThread.labels,
          last_message_at: parsedThread.last_message_at,
          unread: parsedThread.unread,
          starred: parsedThread.starred,
        });

        // Upsert emails
        for (const message of parsedThread.messages) {
          await this.supabaseService.upsertEmail({
            thread_id: dbThread.id,
            gmail_message_id: message.gmail_message_id,
            from_email: message.from_email,
            from_name: message.from_name,
            to_emails: message.to_emails,
            subject: message.subject,
            body_text: message.body_text,
            body_html: message.body_html,
            timestamp: message.timestamp,
          });
        }

        syncedCount++;
        this.logger.debug(`Synced thread ${parsedThread.gmail_thread_id}`);
      } catch (error) {
        this.logger.error(`Failed to sync thread ${threadSummary.id}: ${error.message}`);
      }
    }

    this.logger.log(`Inbox sync complete: ${syncedCount} threads synced`);
    return syncedCount;
  }
}
