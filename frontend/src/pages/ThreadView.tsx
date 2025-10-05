import React, { useState, useEffect } from 'react';
import { getThreadById } from '../services/apiClient';

// Define a simple type for the thread data
interface Thread {
  id: string;
  subject: string;
  messages: any[];
  aiInsights?: {
    summary?: string;
    tasks?: any[];
  };
}

const ThreadView = ({ threadId }: { threadId: string }) => {
  const [thread, setThread] = useState<Thread | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchThread = async () => {
      try {
        setLoading(true);
        const response = await getThreadById(threadId);
        setThread(response.data);
      } catch (error) {
        console.error('Failed to fetch thread:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchThread();
  }, [threadId]);

  if (loading) return <div>Loading thread...</div>;
  if (!thread) return <div>Thread not found.</div>;

  return (
    <div>
      <h1>{thread.subject}</h1>
      <div className="agent-panel">
        <h3>AI Summary</h3>
        <p>{thread.aiInsights?.summary || 'No summary available.'}</p>
      </div>
      <div className="messages-list">
        {/* Render messages here */}
      </div>
    </div>
  );
};

export default ThreadView;