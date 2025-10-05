import { createClient, SupabaseClient } from '@supabase/supabase-js';

// These can be safely exposed in the frontend
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://your-project-ref.supabase.co';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'your_supabase_anon_key';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// Auth helpers
export const auth = {
  signIn: async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({ email, password });
  },
  
  signUp: async (email: string, password: string) => {
    return await supabase.auth.signUp({ email, password });
  },
  
  signOut: async () => {
    return await supabase.auth.signOut();
  },
  
  getSession: async () => {
    return await supabase.auth.getSession();
  },
  
  getUser: async () => {
    return await supabase.auth.getUser();
  },

  onAuthStateChange: (callback: (event: string, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback);
  }
};

// Real-time helpers
export const realtime = {
  subscribeToThread: (threadId: string, callback: (payload: any) => void) => {
    return supabase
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
  },

  subscribeToUserThreads: (userId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`user-threads-${userId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'threads',
          filter: `user_id=eq.${userId}`
        }, 
        callback
      )
      .subscribe();
  }
};

// Database helpers
export const db = {
  // Example: Get threads for a user
  getThreads: async (userId: string) => {
    return await supabase
      .from('threads')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  },

  // Example: Create a new thread
  createThread: async (threadData: any) => {
    return await supabase
      .from('threads')
      .insert(threadData)
      .select();
  },

  // Example: Update thread
  updateThread: async (threadId: string, updates: any) => {
    return await supabase
      .from('threads')
      .update(updates)
      .eq('id', threadId)
      .select();
  }
};

export default supabase;