import { useEffect } from 'react';
import { aiServiceAPI, ThreadData } from '../services/aiService';
import { useAIStore } from '../store/aiStore';

export const useAI = () => {
  const {
    isProcessing,
    lastResults,
    availableAgents,
    agentStatus,
    error,
    setProcessing,
    setResults,
    setAvailableAgents,
    setAgentStatus,
    setError,
    clearResults
  } = useAIStore();

  // Initialize agents on mount
  useEffect(() => {
    loadAvailableAgents();
  }, []);

  const loadAvailableAgents = async () => {
    try {
      const agentData = await aiServiceAPI.getAvailableAgents();
      setAvailableAgents(agentData.available_agents);
      setAgentStatus(agentData.agent_status);
    } catch (err) {
      setError('Failed to load available agents');
      console.error('Error loading agents:', err);
    }
  };

  const processThread = async (threadData: ThreadData, selectedAgents?: string[]) => {
    setProcessing(true);
    setError(null);
    
    try {
      const result = await aiServiceAPI.processEmailThread(threadData, selectedAgents);
      setResults(result);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || 'Failed to process email thread';
      setError(errorMessage);
      throw err;
    } finally {
      setProcessing(false);
    }
  };

  const summarizeText = async (text: string, options?: any) => {
    setProcessing(true);
    setError(null);
    
    try {
      const result = await aiServiceAPI.summarizeText(text, options);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || 'Failed to summarize text';
      setError(errorMessage);
      throw err;
    } finally {
      setProcessing(false);
    }
  };

  const answerQuestion = async (question: string, context: string) => {
    setProcessing(true);
    setError(null);
    
    try {
      const result = await aiServiceAPI.answerQuestion(question, context);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || 'Failed to answer question';
      setError(errorMessage);
      throw err;
    } finally {
      setProcessing(false);
    }
  };

  const checkHealth = async () => {
    try {
      const health = await aiServiceAPI.healthCheck();
      return health;
    } catch (err) {
      setError('AI service is not available');
      throw err;
    }
  };

  return {
    // State
    isProcessing,
    lastResults,
    availableAgents,
    agentStatus,
    error,
    
    // Actions
    processThread,
    summarizeText,
    answerQuestion,
    checkHealth,
    loadAvailableAgents,
    clearResults
  };
};