import apiClient from './client';

export interface SyncResponse {
  jobId: string;
  status: string;
  message: string;
}

export interface SyncStatusResponse {
  jobs: {
    id: string;
    status: 'waiting' | 'active' | 'completed' | 'failed';
    progress: number;
    createdAt: string;
    finishedAt: string | null;
    error: string | null;
  }[];
  hasActiveJob: boolean;
}

export const syncApi = {
  // Trigger email sync
  async triggerSync(maxResults = 50): Promise<SyncResponse> {
    const response = await apiClient.post('/api/sync/trigger', null, {
      params: { maxResults },
    });
    return response.data;
  },

  // Get sync status
  async getSyncStatus(): Promise<SyncStatusResponse> {
    const response = await apiClient.get('/api/sync/status');
    return response.data;
  },
};
