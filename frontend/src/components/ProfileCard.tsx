import React from 'react';

interface UserProfile {
  name: string;
  email: string;
  role: string;
  joinDate: string;
  avatar?: string;
}

export const ProfileCard: React.FC = () => {
  const user: UserProfile = {
    name: 'John Doe',
    email: 'john.doe@company.com',
    role: 'Product Manager',
    joinDate: 'January 2024',
    avatar: '👨‍💼'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-start justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h2>
        <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
          <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-4xl mb-4 shadow-lg">
          {user.avatar}
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">{user.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{user.email}</p>
        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-medium">
          {user.role}
        </span>
      </div>

      <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400">Member Since</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">{user.joinDate}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400">Emails Processed</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">1,234</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400">AI Sessions</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">89</span>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
          Edit Profile
        </button>
        <button className="w-full py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors">
          Settings
        </button>
      </div>
    </div>
  );
};
