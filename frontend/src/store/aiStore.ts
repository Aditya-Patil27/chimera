import { create } from 'zustand';
import { ThreadData, ProcessThreadResponse, AgentStatus } from '../services/aiService';

interface AIState {
  // State
  isProcessing: boolean;
  lastResults: ProcessThreadResponse | null;
  availableAgents: string[];
  agentStatus: AgentStatus['agent_status'] | null;
  error: string | null;
  
  // Actions
  setProcessing: (processing: boolean) => void;
  setResults: (results: ProcessThreadResponse) => void;
  setAvailableAgents: (agents: string[]) => void;
  setAgentStatus: (status: AgentStatus['agent_status']) => void;
  setError: (error: string | null) => void;
  clearResults: () => void;
}

export const useAIStore = create<AIState>((set) => ({
  // Initial state
  isProcessing: false,
  lastResults: null,
  availableAgents: [],
  agentStatus: null,
  error: null,
  
  // Actions
  setProcessing: (processing: boolean) => set({ isProcessing: processing }),
  setResults: (results: ProcessThreadResponse) => set({ lastResults: results, error: null }),
  setAvailableAgents: (agents: string[]) => set({ availableAgents: agents }),
  setAgentStatus: (status: AgentStatus['agent_status']) => set({ agentStatus: status }),
  setError: (error: string | null) => set({ error }),
  clearResults: () => set({ lastResults: null, error: null })
}));