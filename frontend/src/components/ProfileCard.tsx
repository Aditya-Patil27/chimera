import React, { useState } from 'react';

interface UserProfile {
  name: string;
  email: string;
  role: string;
  joinDate: string;
}

export const ProfileCard: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState<UserProfile>({
    name: 'John Doe',
    email: 'john.doe@company.com',
    role: 'Product Manager',
    joinDate: 'January 2024',
  });
  const [editedUser, setEditedUser] = useState<UserProfile>(user);
  const [showSettings, setShowSettings] = useState(false);

  const handleEdit = () => {
    setIsEditing(true);
    setEditedUser(user);
  };

  const handleSave = () => {
    setUser(editedUser);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
  };

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setEditedUser({ ...editedUser, [field]: value });
  };

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-neutral-700">
      <div className="flex items-start justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h2>
        {!isEditing && (
          <button 
            onClick={handleEdit}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg transition-colors"
            aria-label="Edit profile"
          >
            <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 bg-gradient-to-br from-brand-500 to-brand-700 rounded-full flex items-center justify-center text-4xl mb-4 shadow-lg">
          <span className="text-white font-bold text-2xl">
            {(isEditing ? editedUser.name : user.name).split(' ').map(n => n[0]).join('').toUpperCase()}
          </span>
        </div>
        
        {isEditing ? (
          <div className="w-full space-y-3">
            <input
              type="text"
              value={editedUser.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              placeholder="Name"
            />
            <input
              type="email"
              value={editedUser.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              placeholder="Email"
            />
            <input
              type="text"
              value={editedUser.role}
              onChange={(e) => handleInputChange('role', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              placeholder="Role"
            />
          </div>
        ) : (
          <>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">{user.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{user.email}</p>
            <span className="px-3 py-1 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-full text-xs font-medium">
              {user.role}
            </span>
          </>
        )}
      </div>

      <div className="space-y-4 border-t border-gray-200 dark:border-neutral-700 pt-4">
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
        {isEditing ? (
          <>
            <button 
              onClick={handleSave}
              className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium transition-colors"
            >
              Save Changes
            </button>
            <button 
              onClick={handleCancel}
              className="w-full py-2.5 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </>
        ) : (
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="w-full py-2.5 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors"
          >
            {showSettings ? 'Hide Settings' : 'Settings'}
          </button>
        )}
      </div>

      {showSettings && !isEditing && (
        <div className="mt-4 p-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg border border-neutral-200 dark:border-neutral-600">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Preferences</h4>
          <div className="space-y-2">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700 dark:text-gray-300">Email Notifications</span>
              <input type="checkbox" className="rounded text-brand-600 focus:ring-brand-500" defaultChecked />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700 dark:text-gray-300">AI Suggestions</span>
              <input type="checkbox" className="rounded text-brand-600 focus:ring-brand-500" defaultChecked />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700 dark:text-gray-300">Auto-process Threads</span>
              <input type="checkbox" className="rounded text-brand-600 focus:ring-brand-500" />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
