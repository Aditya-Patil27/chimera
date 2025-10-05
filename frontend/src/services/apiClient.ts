import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api', // Your backend URL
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