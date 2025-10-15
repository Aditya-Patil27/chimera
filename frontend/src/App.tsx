import React, { useState, useEffect } from 'react';
import { EmailThreadProcessor, EmailData } from './components/EmailThreadProcessor';
import { Navbar } from './components/Navbar';
import { ProfileCard } from './components/ProfileCard';
import { AuthScoreCard } from './components/AuthScoreCard';
import { EmailThreadCard } from './components/EmailThreadCard';
import { IntegrationStatusCard } from './components/IntegrationStatusCard';
import { ThemeProvider } from './contexts/ThemeContext';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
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
      const response = await fetch('http://localhost:8080/agents/health');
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

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Email Thread Card */}
            <div className="lg:col-span-1">
              <EmailThreadCard emails={sampleEmails} />
            </div>

            {/* AI Processing Card */}
            <div className="lg:col-span-1">
              <EmailThreadProcessor
                emails={sampleEmails}
                onProcessingComplete={handleProcessingComplete}
              />
            </div>

            {/* Integration Status Card */}
            <div className="lg:col-span-1">
              <IntegrationStatusCard aiServiceStatus={aiServiceStatus} />
            </div>
          </div>
        );

      case 'auth-score':
        return (
          <div className="max-w-2xl mx-auto">
            <AuthScoreCard />
          </div>
        );

      case 'summary':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EmailThreadCard emails={sampleEmails} />
            <EmailThreadProcessor
              emails={sampleEmails}
              onProcessingComplete={handleProcessingComplete}
            />
          </div>
        );

      case 'profile':
        return (
          <div className="max-w-2xl mx-auto">
            <ProfileCard />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <Navbar onNavigate={setCurrentView} currentView={currentView} />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderView()}
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 dark:border-gray-800 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-600 dark:text-gray-400">
              <p>© 2025 Chimera AI. All rights reserved.</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="http://localhost:8080" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Backend API
                </a>
                <a href="http://localhost:8000/docs" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400">
                  AI Service Docs
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </ThemeProvider>
  );
}

export default App;