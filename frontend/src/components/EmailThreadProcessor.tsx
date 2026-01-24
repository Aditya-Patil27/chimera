import React, { useState, useEffect } from 'react';

export interface EmailData {
  subject?: string;
  body: string;
  sender?: string;
  timestamp?: string;
}

export interface ThreadData {
  emails: EmailData[];
  participants?: string[];
  subject?: string;
}

interface EmailThreadProcessorProps {
  emails: EmailData[];
  onProcessingComplete?: (results: any) => void;
}

const AI_SERVICE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000';

export const EmailThreadProcessor: React.FC<EmailThreadProcessorProps> = ({
  emails,
  onProcessingComplete
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [selectedAgents, setSelectedAgents] = useState<string[]>(['summarizer', 'qa']);
  const [availableAgents, setAvailableAgents] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAvailableAgents();
  }, []);

  const fetchAvailableAgents = async () => {
    try {
      const response = await fetch(`${AI_SERVICE_URL}/process/agents`);
      const data = await response.json();
      setAvailableAgents(data.available_agents || []);
    } catch (err) {
      console.error('Failed to fetch available agents:', err);
      setError('Failed to load available agents');
    }
  };

  const processEmails = async () => {
    if (emails.length === 0) {
      setError('No emails to process');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const uniqueSenders = new Set<string>();
      emails.forEach((e: EmailData) => {
        if (e.sender) {
          uniqueSenders.add(e.sender);
        }
      });
      
      const threadData: ThreadData = {
        emails: emails,
        participants: Array.from(uniqueSenders),
        subject: emails[0]?.subject || 'Email Thread'
      };

      const response = await fetch(`${AI_SERVICE_URL}/process/thread`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          thread_data: threadData,
          agents: selectedAgents
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const processedResults = await response.json();
      setResults(processedResults);
      
      if (onProcessingComplete) {
        onProcessingComplete(processedResults);
      }
    } catch (err: any) {
      console.error('Processing failed:', err);
      setError(err.message || 'Failed to process emails');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAgentToggle = (agent: string) => {
    setSelectedAgents((prev: string[]) => {
      const isIncluded = prev.indexOf(agent) !== -1;
      if (isIncluded) {
        return prev.filter((a: string) => a !== agent);
      } else {
        return [...prev, agent];
      }
    });
  };

  return (
  <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-neutral-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">AI Email Processing</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Process emails with AI agents</p>
        </div>
        <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 rounded-lg flex items-center justify-center">
          <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">AI</span>
        </div>
      </div>
      
      {/* Agent Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Select AI Agents:
        </label>
        <div className="space-y-2">
          {availableAgents.map((agent: string) => (
            <label key={agent} className="flex items-center p-3 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={selectedAgents.indexOf(agent) !== -1}
                onChange={() => handleAgentToggle(agent)}
                className="mr-3 h-4 w-4 text-brand-600 rounded border-gray-300 dark:border-neutral-600 focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300 capitalize font-medium">
                {agent}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Process Button */}
      <button
        onClick={processEmails}
        disabled={isProcessing || selectedAgents.length === 0}
        className={`w-full py-3 px-4 rounded-lg font-medium transition-all transform ${
          isProcessing || selectedAgents.length === 0
            ? 'bg-gray-300 dark:bg-neutral-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
            : 'bg-brand-600 text-white hover:bg-brand-700 hover:scale-105'
        }`}
      >
        {isProcessing ? (
            <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </span>
        ) : (
          `Process ${emails.length} Email(s)`
        )}
      </button>

      {/* Error Display */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg flex items-start">
          <svg className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Results Display */}
      {results && (
  <div className="mt-6 space-y-4">
          <h4 className="font-semibold text-gray-900 dark:text-white flex items-center">
            <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Processing Results
          </h4>
          
          {/* Summary */}
          {results.results?.summarizer && (
            <div className="p-4 bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 rounded-lg">
              <div className="flex items-start">
                <span className="text-sm font-semibold mr-3 text-brand-600 dark:text-brand-300">SUM</span>
                <div className="flex-1">
                  <h5 className="font-semibold text-brand-700 dark:text-brand-300 mb-2">Summary</h5>
                  <p className="text-neutral-700 dark:text-neutral-200 text-sm leading-relaxed">{results.results.summarizer.summary}</p>
                  <div className="mt-3 flex items-center text-xs text-blue-600 dark:text-blue-400">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Compression: {(results.results.summarizer.compression_ratio * 100).toFixed(1)}% 
                    ({results.results.summarizer.summary_word_count} words from {results.results.summarizer.original_word_count})
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Questions */}
          {results.results?.qa?.questions_found && results.results.qa.questions_found.length > 0 && (
            <div className="p-4 bg-neutral-50 dark:bg-neutral-900/20 border border-neutral-200 dark:border-neutral-800 rounded-lg">
              <div className="flex items-start">
                <span className="text-sm font-semibold mr-3 text-neutral-600 dark:text-neutral-300">Q</span>
                <div className="flex-1">
                  <h5 className="font-semibold text-neutral-800 dark:text-neutral-300 mb-2">Questions Found</h5>
                  <ul className="space-y-2">
                    {results.results.qa.questions_found.map((question: string, index: number) => (
                      <li key={index} className="text-green-800 dark:text-green-200 text-sm flex items-start">
                        <span className="text-neutral-500 mr-2">•</span>
                        <span>{question}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Processing Time */}
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-700">
            <span>Processing completed in {results.processing_time?.toFixed(2)}s</span>
            <span>Agents: {results.agents_used.join(', ')}</span>
          </div>
        </div>
      )}
    </div>
  );
};