import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private readonly logger = new Logger(SupabaseService.name);
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseKey = this.configService.get<string>('SUPABASE_ANON_KEY');

    if (!supabaseUrl || !supabaseKey) {
      this.logger.warn('Supabase configuration not found. Some features may not work.');
      return;
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
    this.logger.log('Supabase client initialized');
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  // Real-time subscriptions for collaborative features
  subscribeToThreadChanges(threadId: string, callback: (payload: any) => void) {
    return this.supabase
      .channel(`thread-${threadId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'threads',
          filter: `id=eq.${threadId}`
        }, 
        callback
      )
      .subscribe();
  }

  // Authentication helpers
  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      this.logger.error('Supabase sign in error:', error);
      throw error;
    }
    
    return data;
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password
    });
    
    if (error) {
      this.logger.error('Supabase sign up error:', error);
      throw error;
    }
    
    return data;
  }

  async signOut() {
    const { error } = await this.supabase.auth.signOut();
    
    if (error) {
      this.logger.error('Supabase sign out error:', error);
      throw error;
    }
  }

  // Database helpers
  async executeQuery(query: string, params?: any[]) {
    try {
      const { data, error } = await this.supabase.rpc('execute_sql', {
        query,
        params: params || []
      });

      if (error) {
        this.logger.error('Supabase query error:', error);
        throw error;
      }

      return data;
    } catch (error) {
      this.logger.error('Error executing query:', error);
      throw error;
    }
  }
}