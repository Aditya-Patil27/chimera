import React from 'react';
import { EmailData } from './EmailThreadProcessor';

interface EmailThreadCardProps {
  emails: EmailData[];
}

export const EmailThreadCard: React.FC<EmailThreadCardProps> = ({ emails }) => {
  return (
  <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-neutral-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Email Thread</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{emails.length} messages in conversation</p>
        </div>
        <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 rounded-lg flex items-center justify-center">
          <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">TH</span>
        </div>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {emails.map((email, index) => (
          <div
            key={index}
            className="p-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg border-l-4 border-brand-500 dark:border-brand-400 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-700 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {email.sender?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="font-semibold text-gray-900 dark:text-white text-sm">
                  {email.sender}
                </span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {new Date(email.timestamp || '').toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
            
            <div className="font-semibold text-gray-800 dark:text-gray-200 mb-2 text-sm">
              {email.subject}
            </div>
            
            <div className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              {email.body}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e0;
          border-radius: 3px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #4a5568;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a0aec0;
        }
      `}</style>
    </div>
  );
};
