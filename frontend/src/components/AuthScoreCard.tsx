import React, { useState } from 'react';

export const AuthScoreCard: React.FC = () => {
  const [isChecking, setIsChecking] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const checkAuthScore = async () => {
    setIsChecking(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setScore(Math.floor(Math.random() * 30) + 70); // Random score between 70-100
    setIsChecking(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 dark:text-green-400';
    if (score >= 70) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-100 dark:bg-green-900/30';
    if (score >= 70) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Authentication Score</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Check your email security status</p>
        </div>
          <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 rounded-lg flex items-center justify-center">
            <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">SEC</span>
        </div>
      </div>

      {score === null ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Click below to analyze your authentication security</p>
          <button
            onClick={checkAuthScore}
            disabled={isChecking}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-all transform hover:scale-105 disabled:transform-none"
          >
            {isChecking ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing...
              </span>
            ) : (
              'Check Auth Score'
            )}
          </button>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className={`inline-flex items-center justify-center w-32 h-32 ${getScoreBg(score)} rounded-full mb-4`}>
            <span className={`text-5xl font-bold ${getScoreColor(score)}`}>{score}</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {score >= 90 ? 'Excellent!' : score >= 70 ? 'Good' : 'Needs Improvement'}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            Your authentication security is {score >= 90 ? 'very strong' : score >= 70 ? 'adequate' : 'weak'}
          </p>

          <div className="space-y-3 text-left mb-6">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">SPF Records</span>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">✓ Valid</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">DKIM Signature</span>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">✓ Valid</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">DMARC Policy</span>
              <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">⚠ Partial</span>
            </div>
          </div>

          <button
            onClick={() => setScore(null)}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            Check Again
          </button>
        </div>
      )}
    </div>
  );
};
