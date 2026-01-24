import apiClient from './client';
import { Thread, Email, Summary } from '../../store/threadsStore';

export interface GetThreadsResponse {
  threads: Thread[];
  total: number;
}

export interface GetThreadResponse extends Thread {
  emails: Email[];
  summaries: Summary[];
}

export const threadsApi = {
  // Get paginated thread list
  async getThreads(limit = 50, offset = 0): Promise<Thread[]> {
    const response = await apiClient.get('/threads', {
      params: { limit, offset },
    });
    return response.data;
  },

  // Get single thread with emails and summaries
  async getThread(threadId: string): Promise<GetThreadResponse> {
    const response = await apiClient.get(`/threads/${threadId}`);
    return response.data;
  },

  // Get summary for a thread
  async getSummary(
    threadId: string,
    type: 'scribe' | 'council' = 'scribe'
  ): Promise<Summary | null> {
    const response = await apiClient.get(`/threads/${threadId}/summary`, {
      params: { type },
    });
    return response.data;
  },

  // Generate scribe summary
  async generateScribeSummary(threadId: string): Promise<Summary> {
    const response = await apiClient.post(`/threads/${threadId}/summarize`);
    return response.data;
  },

  // Generate council (deep) summary
  async generateCouncilSummary(threadId: string): Promise<Summary> {
    const response = await apiClient.post(`/threads/${threadId}/deep-analyze`);
    return response.data;
  },

  // Mark thread as read
  async markAsRead(threadId: string): Promise<void> {
    await apiClient.patch(`/threads/${threadId}/mark-read`);
  },

  // Archive thread
  async archiveThread(threadId: string): Promise<void> {
    await apiClient.post(`/threads/${threadId}/archive`);
  },
};
