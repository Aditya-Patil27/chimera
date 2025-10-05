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
      const response = await fetch('http://localhost:3001/agents/available');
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

      const response = await fetch('http://localhost:3001/agents/process-thread', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          threadData,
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

  return React.createElement(
    'div',
    { className: 'bg-white rounded-lg shadow-md p-6' },
    React.createElement('h3', { className: 'text-lg font-semibold mb-4' }, 'AI Email Processing'),
    
    // Agent Selection
    React.createElement(
      'div',
      { className: 'mb-4' },
      React.createElement(
        'label',
        { className: 'block text-sm font-medium text-gray-700 mb-2' },
        'Select AI Agents:'
      ),
      React.createElement(
        'div',
        { className: 'space-y-2' },
        availableAgents.map((agent: string) =>
          React.createElement(
            'label',
            { key: agent, className: 'flex items-center' },
            React.createElement('input', {
              type: 'checkbox',
              checked: selectedAgents.indexOf(agent) !== -1,
              onChange: () => handleAgentToggle(agent),
              className: 'mr-2 h-4 w-4 text-blue-600 rounded border-gray-300'
            }),
            React.createElement(
              'span',
              { className: 'text-sm text-gray-700 capitalize' },
              agent
            )
          )
        )
      )
    ),

    // Process Button
    React.createElement(
      'button',
      {
        onClick: processEmails,
        disabled: isProcessing || selectedAgents.length === 0,
        className: `w-full py-2 px-4 rounded-md font-medium ${
          isProcessing || selectedAgents.length === 0
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`
      },
      isProcessing ? 'Processing...' : `Process ${emails.length} Email(s)`
    ),

    // Error Display
    error && React.createElement(
      'div',
      { className: 'mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded' },
      error
    ),

    // Results Display
    results && React.createElement(
      'div',
      { className: 'mt-6 space-y-4' },
      React.createElement('h4', { className: 'font-semibold text-gray-900' }, 'Processing Results'),
      
      // Summary
      results.results?.summarizer && React.createElement(
        'div',
        { className: 'p-4 bg-blue-50 rounded-lg' },
        React.createElement('h5', { className: 'font-medium text-blue-900 mb-2' }, 'Summary'),
        React.createElement('p', { className: 'text-blue-800' }, results.results.summarizer.summary),
        React.createElement(
          'div',
          { className: 'mt-2 text-sm text-blue-600' },
          `Compression: ${(results.results.summarizer.compression_ratio * 100).toFixed(1)}% 
          (${results.results.summarizer.summary_word_count} words from ${results.results.summarizer.original_word_count})`
        )
      ),

      // Questions
      results.results?.qa?.questions_found && results.results.qa.questions_found.length > 0 && React.createElement(
        'div',
        { className: 'p-4 bg-green-50 rounded-lg' },
        React.createElement('h5', { className: 'font-medium text-green-900 mb-2' }, 'Questions Found'),
        React.createElement(
          'ul',
          { className: 'space-y-1' },
          results.results.qa.questions_found.map((question: string, index: number) =>
            React.createElement(
              'li',
              { key: index, className: 'text-green-800' },
              `• ${question}`
            )
          )
        )
      ),

      // Processing Time
      React.createElement(
        'div',
        { className: 'text-sm text-gray-500' },
        `Processing completed in ${results.processing_time?.toFixed(2)}s using agents: ${results.agents_used.join(', ')}`
      )
    )
  );
};