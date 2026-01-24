import { create } from 'zustand';

export interface Email {
  id: string;
  thread_id: string;
  gmail_message_id: string;
  from_email: string;
  from_name: string;
  to_emails: string[];
  subject: string;
  body_text: string;
  body_html?: string;
  timestamp: string;
}

export interface Summary {
  id: string;
  thread_id: string;
  type: 'scribe' | 'council';
  content: string;
  word_count: number;
  agent_metadata?: {
    tldr?: string;
    from?: string;
    action_required?: boolean;
    sentiment?: string;
    confidence?: number;
    key_takeaways?: string[];
    action_items?: string[];
  };
  created_at: string;
}

export interface Thread {
  id: string;
  gmail_thread_id: string;
  subject: string;
  snippet: string;
  participants: string[];
  labels: string[];
  last_message_at: string;
  unread: boolean;
  starred: boolean;
  emails?: Email[];
  summaries?: Summary[];
}

interface ThreadsState {
  threads: Thread[];
  selectedThread: Thread | null;
  isLoading: boolean;
  error: string | null;
  filter: 'all' | 'unread' | 'starred';

  // Actions
  setThreads: (threads: Thread[]) => void;
  setSelectedThread: (thread: Thread | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setFilter: (filter: 'all' | 'unread' | 'starred') => void;
  markAsRead: (threadId: string) => void;
  toggleStar: (threadId: string) => void;
  addSummary: (threadId: string, summary: Summary) => void;
}

export const useThreadsStore = create<ThreadsState>((set, get) => ({
  threads: [],
  selectedThread: null,
  isLoading: false,
  error: null,
  filter: 'all',

  setThreads: (threads: Thread[]) => set({ threads }),

  setSelectedThread: (thread: Thread | null) => set({ selectedThread: thread }),

  setLoading: (isLoading: boolean) => set({ isLoading }),

  setError: (error: string | null) => set({ error }),

  setFilter: (filter: 'all' | 'unread' | 'starred') => set({ filter }),

  markAsRead: (threadId: string) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId ? { ...t, unread: false } : t
      ),
      selectedThread:
        state.selectedThread?.id === threadId
          ? { ...state.selectedThread, unread: false }
          : state.selectedThread,
    })),

  toggleStar: (threadId: string) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId ? { ...t, starred: !t.starred } : t
      ),
    })),

  addSummary: (threadId: string, summary: Summary) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId
          ? { ...t, summaries: [...(t.summaries || []), summary] }
          : t
      ),
      selectedThread:
        state.selectedThread?.id === threadId
          ? {
              ...state.selectedThread,
              summaries: [...(state.selectedThread.summaries || []), summary],
            }
          : state.selectedThread,
    })),
}));

// Selector hooks
export const useFilteredThreads = () => {
  const { threads, filter } = useThreadsStore();

  switch (filter) {
    case 'unread':
      return threads.filter((t) => t.unread);
    case 'starred':
      return threads.filter((t) => t.starred);
    default:
      return threads;
  }
};
