import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    // In a real app, you'd add an interceptor to attach an auth token
  },
});

// Example function to fetch a thread
export const getThreadById = (threadId: string) => {
  return apiClient.get(`/threads/${threadId}`);
};

export default apiClient;