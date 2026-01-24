import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('supabase.url');
    const supabaseKey = this.configService.get<string>('supabase.serviceKey');

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase URL and Service Key must be configured');
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

  // User Token Management
  async saveUserToken(
    userId: string,
    accessToken: string,
    refreshToken: string,
    expiresAt: Date,
  ) {
    const { data, error } = await this.supabase
      .from('user_tokens')
      .upsert(
        {
          user_id: userId,
          provider: 'google',
          access_token: accessToken,
          refresh_token: refreshToken,
          expires_at: expiresAt.toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,provider' },
      )
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getUserToken(userId: string) {
    const { data, error } = await this.supabase
      .from('user_tokens')
      .select('*')
      .eq('user_id', userId)
      .eq('provider', 'google')
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async updateAccessToken(userId: string, accessToken: string, expiresAt: Date) {
    const { error } = await this.supabase
      .from('user_tokens')
      .update({
        access_token: accessToken,
        expires_at: expiresAt.toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .eq('provider', 'google');

    if (error) throw error;
  }

  // Thread Management
  async getThreads(userId: string, limit = 50, offset = 0) {
    const { data, error } = await this.supabase
      .from('threads')
      .select('*, summaries(*)')
      .eq('user_id', userId)
      .order('last_message_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return data;
  }

  async getThread(threadId: string) {
    const { data, error } = await this.supabase
      .from('threads')
      .select('*, emails(*), summaries(*)')
      .eq('id', threadId)
      .single();

    if (error) throw error;
    return data;
  }

  async upsertThread(thread: {
    user_id: string;
    gmail_thread_id: string;
    subject: string;
    snippet: string;
    participants: string[];
    labels: string[];
    last_message_at: Date;
    unread: boolean;
    starred: boolean;
  }) {
    const { data, error } = await this.supabase
      .from('threads')
      .upsert(
        {
          ...thread,
          last_message_at: thread.last_message_at.toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'gmail_thread_id' },
      )
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getThreadByGmailId(gmailThreadId: string) {
    const { data, error } = await this.supabase
      .from('threads')
      .select('*')
      .eq('gmail_thread_id', gmailThreadId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // Email Management
  async upsertEmail(email: {
    thread_id: string;
    gmail_message_id: string;
    from_email: string;
    from_name: string;
    to_emails: string[];
    subject: string;
    body_text: string;
    body_html: string;
    timestamp: Date;
  }) {
    const { data, error } = await this.supabase
      .from('emails')
      .upsert(
        {
          ...email,
          timestamp: email.timestamp.toISOString(),
        },
        { onConflict: 'gmail_message_id' },
      )
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getEmailsByThread(threadId: string) {
    const { data, error } = await this.supabase
      .from('emails')
      .select('*')
      .eq('thread_id', threadId)
      .order('timestamp', { ascending: true });

    if (error) throw error;
    return data;
  }

  // Summary Management
  async saveSummary(summary: {
    thread_id: string;
    type: 'scribe' | 'council';
    content: string;
    word_count: number;
    agent_metadata?: Record<string, any>;
  }) {
    const { data, error } = await this.supabase
      .from('summaries')
      .insert({
        ...summary,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getSummary(threadId: string, type: 'scribe' | 'council') {
    const { data, error } = await this.supabase
      .from('summaries')
      .select('*')
      .eq('thread_id', threadId)
      .eq('type', type)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }
}
