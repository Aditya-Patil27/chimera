import React, { useState, useEffect } from 'react';
import { EmailThreadProcessor, EmailData } from './components/EmailThreadProcessor';
import './App.css';

function App() {
  const [sampleEmails] = useState<EmailData[]>([
    {
      subject: "Project Kickoff Meeting",
      body: "Hi team, I wanted to schedule our project kickoff meeting for next Tuesday at 2 PM. Please let me know if this time works for everyone. We'll be discussing the project timeline, deliverables, and team responsibilities.",
      sender: "john.doe@company.com",
      timestamp: "2025-10-04T10:00:00Z"
    },
    {
      subject: "Re: Project Kickoff Meeting",
      body: "Thanks John! Tuesday at 2 PM works perfectly for me. I'll prepare the initial project requirements document beforehand. Should we invite the QA team as well?",
      sender: "jane.smith@company.com",
      timestamp: "2025-10-04T11:30:00Z"
    },
    {
      subject: "Re: Project Kickoff Meeting",
      body: "Good idea Jane! Yes, let's definitely include the QA team. I'll send out calendar invites to everyone including Sarah from QA. Also, I'll book conference room B for the meeting.",
      sender: "john.doe@company.com",
      timestamp: "2025-10-04T12:15:00Z"
    }
  ]);

  const [aiServiceStatus, setAiServiceStatus] = useState<string>('checking...');

  useEffect(() => {
    checkAIServiceHealth();
    
    // Check health every 30 seconds
    const interval = setInterval(checkAIServiceHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkAIServiceHealth = async () => {
    try {
      const response = await fetch('http://localhost:3001/agents/health');
      if (response.ok) {
        setAiServiceStatus('healthy');
      } else {
        setAiServiceStatus('unhealthy');
      }
    } catch (error) {
      setAiServiceStatus('disconnected');
    }
  };

  const handleProcessingComplete = (results: any) => {
    console.log('Processing completed:', results);
  };

  const getStatusColor = () => {
    switch (aiServiceStatus) {
      case 'healthy': return 'text-green-600';
      case 'unhealthy': return 'text-yellow-600';
      case 'disconnected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return React.createElement(
    'div',
    { className: 'min-h-screen bg-gray-50' },
    React.createElement(
      'div',
      { className: 'container mx-auto px-4 py-8' },
      
      // Header
      React.createElement(
        'div',
        { className: 'mb-8' },
        React.createElement(
          'h1',
          { className: 'text-3xl font-bold text-gray-900 mb-2' },
          'Chimera Email AI'
        ),
        React.createElement(
          'p',
          { className: 'text-gray-600' },
          'Intelligent email thread processing with AI-powered summarization and Q&A'
        ),
        
        // Service Status
        React.createElement(
          'div',
          { className: 'mt-4 flex items-center' },
          React.createElement(
            'span',
            { className: 'text-sm text-gray-500 mr-2' },
            'AI Service Status:'
          ),
          React.createElement(
            'span',
            { className: `text-sm font-medium ${getStatusColor()}` },
            aiServiceStatus
          ),
          React.createElement(
            'button',
            {
              onClick: checkAIServiceHealth,
              className: 'ml-2 text-xs text-blue-600 hover:text-blue-800'
            },
            'Refresh'
          )
        )
      ),

      React.createElement(
        'div',
        { className: 'grid grid-cols-1 lg:grid-cols-2 gap-8' },
        
        // Email Thread Display
        React.createElement(
          'div',
          { className: 'bg-white rounded-lg shadow-md p-6' },
          React.createElement(
            'h2',
            { className: 'text-xl font-semibold mb-4' },
            'Sample Email Thread'
          ),
          React.createElement(
            'div',
            { className: 'space-y-4 max-h-96 overflow-y-auto' },
            sampleEmails.map((email, index) =>
              React.createElement(
                'div',
                { key: index, className: 'border-l-4 border-blue-500 pl-4 py-2' },
                React.createElement(
                  'div',
                  { className: 'flex justify-between items-start mb-1' },
                  React.createElement(
                    'span',
                    { className: 'font-medium text-gray-900' },
                    email.sender
                  ),
                  React.createElement(
                    'span',
                    { className: 'text-sm text-gray-500' },
                    new Date(email.timestamp || '').toLocaleString()
                  )
                ),
                React.createElement(
                  'div',
                  { className: 'font-semibold text-gray-800 mb-1' },
                  email.subject
                ),
                React.createElement(
                  'div',
                  { className: 'text-gray-600 text-sm' },
                  email.body
                )
              )
            )
          )
        ),

        // AI Processing Component
        React.createElement(EmailThreadProcessor, {
          emails: sampleEmails,
          onProcessingComplete: handleProcessingComplete
        })
      ),

      // Integration Status
      React.createElement(
        'div',
        { className: 'mt-8 bg-white rounded-lg shadow-md p-6' },
        React.createElement(
          'h3',
          { className: 'text-lg font-semibold mb-4' },
          'Integration Status'
        ),
        React.createElement(
          'div',
          { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
          
          // Frontend Status
          React.createElement(
            'div',
            { className: 'text-center' },
            React.createElement('div', { className: 'w-4 h-4 bg-green-500 rounded-full mx-auto mb-2' }),
            React.createElement('h4', { className: 'font-medium text-gray-900' }, 'Frontend'),
            React.createElement('p', { className: 'text-sm text-gray-600' }, 'React + TypeScript'),
            React.createElement('p', { className: 'text-xs text-green-600' }, 'Active')
          ),

          // Backend Status
          React.createElement(
            'div',
            { className: 'text-center' },
            React.createElement('div', { className: 'w-4 h-4 bg-green-500 rounded-full mx-auto mb-2' }),
            React.createElement('h4', { className: 'font-medium text-gray-900' }, 'Backend'),
            React.createElement('p', { className: 'text-sm text-gray-600' }, 'NestJS API'),
            React.createElement('p', { className: 'text-xs text-green-600' }, 'Ready')
          ),

          // AI Service Status
          React.createElement(
            'div',
            { className: 'text-center' },
            React.createElement('div', {
              className: `w-4 h-4 rounded-full mx-auto mb-2 ${
                aiServiceStatus === 'healthy' ? 'bg-green-500' : 
                aiServiceStatus === 'unhealthy' ? 'bg-yellow-500' : 'bg-red-500'
              }`
            }),
            React.createElement('h4', { className: 'font-medium text-gray-900' }, 'AI Service'),
            React.createElement('p', { className: 'text-sm text-gray-600' }, 'FastAPI + T5'),
            React.createElement('p', { className: `text-xs ${getStatusColor()}` }, aiServiceStatus)
          )
        )
      ),

      // API Documentation Links
      React.createElement(
        'div',
        { className: 'mt-8 bg-blue-50 rounded-lg p-6' },
        React.createElement(
          'h3',
          { className: 'text-lg font-semibold mb-4 text-blue-900' },
          'API Documentation'
        ),
        React.createElement(
          'div',
          { className: 'space-y-2' },
          React.createElement(
            'a',
            {
              href: 'http://localhost:3001/api/docs',
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'block text-blue-600 hover:text-blue-800 underline'
            },
            'Backend API Documentation (Swagger)'
          ),
          React.createElement(
            'a',
            {
              href: 'http://localhost:8000/docs',
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'block text-blue-600 hover:text-blue-800 underline'
            },
            'AI Service Documentation (FastAPI)'
          )
        )
      )
    )
  );
}

export default App;