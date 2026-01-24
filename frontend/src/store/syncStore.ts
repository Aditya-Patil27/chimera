import { create } from 'zustand';

interface SyncState {
  isSyncing: boolean;
  lastSyncTime: string | null;
  syncProgress: number;
  syncStatus: 'idle' | 'syncing' | 'completed' | 'error';
  error: string | null;
  syncedCount: number;

  // Actions
  startSync: () => void;
  updateProgress: (progress: number) => void;
  completeSync: (syncedCount: number) => void;
  setSyncError: (error: string) => void;
  reset: () => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  isSyncing: false,
  lastSyncTime: null,
  syncProgress: 0,
  syncStatus: 'idle',
  error: null,
  syncedCount: 0,

  startSync: () =>
    set({
      isSyncing: true,
      syncStatus: 'syncing',
      syncProgress: 0,
      error: null,
    }),

  updateProgress: (progress: number) => set({ syncProgress: progress }),

  completeSync: (syncedCount: number) =>
    set({
      isSyncing: false,
      syncStatus: 'completed',
      syncProgress: 100,
      lastSyncTime: new Date().toISOString(),
      syncedCount,
    }),

  setSyncError: (error: string) =>
    set({
      isSyncing: false,
      syncStatus: 'error',
      error,
    }),

  reset: () =>
    set({
      isSyncing: false,
      syncProgress: 0,
      syncStatus: 'idle',
      error: null,
    }),
}));
