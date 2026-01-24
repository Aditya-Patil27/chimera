import apiClient from './client';

export interface SemanticSearchResult {
  answer: string;
  sources: {
    thread_id: string;
    email_id: string;
    snippet: string;
    relevance_score: number;
  }[];
  processing_time: number;
}

export const searchApi = {
  // Semantic search across emails
  async semanticSearch(
    query: string,
    maxResults = 5
  ): Promise<SemanticSearchResult> {
    const response = await apiClient.post('/api/search/semantic', {
      query,
      maxResults,
    });
    return response.data;
  },
};
