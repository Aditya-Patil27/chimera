import { motion } from 'framer-motion';
import { RefreshCw, Bell, User, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useSyncStore } from '../store/syncStore';
import { syncApi } from '../services/api/sync';

const CommanderHeader = () => {
  const { user, logout } = useAuthStore();
  const { isSyncing, lastSyncTime, syncedCount, startSync, completeSync, setSyncError } = useSyncStore();

  const handleSync = async () => {
    try {
      startSync();
      await syncApi.triggerSync(50);
      setTimeout(() => completeSync(50), 5000);
    } catch (error) {
      setSyncError('Sync failed');
    }
  };

  const formatLastSync = () => {
    if (!lastSyncTime) return 'Never synced';
    const date = new Date(lastSyncTime);
    return `${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <header className="h-14 border-b border-cyber-border/30 bg-cyber-dark/50 backdrop-blur-sm px-4 flex items-center justify-between">
      {/* Left - Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-urgency-low animate-pulse" />
          <span className="text-xs text-cyber-text-muted font-mono">
            SYSTEM ONLINE
          </span>
        </div>

        {lastSyncTime && (
          <div className="flex items-center gap-2 text-xs text-cyber-text-muted">
            <span className="opacity-50">|</span>
            <span className="font-mono">
              Last sync: {formatLastSync()}
            </span>
            {syncedCount > 0 && (
              <span className="px-1.5 py-0.5 bg-cyber-surface rounded text-cyber-cyan font-mono">
                {syncedCount}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Right - Actions */}
      <div className="flex items-center gap-2">
        {/* Sync Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSync}
          disabled={isSyncing}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium
            transition-colors duration-200
            ${isSyncing
              ? 'bg-cyber-surface text-cyber-text-muted cursor-not-allowed'
              : 'bg-cyber-surface hover:bg-cyber-surface-light text-cyber-cyan border border-cyber-cyan/20 hover:border-cyber-cyan/40'
            }
          `}
        >
          <motion.div
            animate={isSyncing ? { rotate: 360 } : {}}
            transition={{ duration: 1, repeat: isSyncing ? Infinity : 0, ease: 'linear' }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </motion.div>
          {isSyncing ? 'Syncing...' : 'Sync'}
        </motion.button>

        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2 rounded-lg hover:bg-cyber-surface text-cyber-text-muted hover:text-cyber-text-secondary transition-colors"
        >
          <Bell className="w-4 h-4" />
        </motion.button>

        {/* User Menu */}
        <div className="flex items-center gap-2 ml-2 pl-2 border-l border-cyber-border/30">
          {user?.picture ? (
            <img
              src={user.picture}
              alt={user.firstName}
              className="w-7 h-7 rounded-full border border-cyber-border/50"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-cyber-surface flex items-center justify-center">
              <User className="w-4 h-4 text-cyber-text-muted" />
            </div>
          )}

          <span className="text-xs text-cyber-text-secondary hidden sm:block">
            {user?.firstName}
          </span>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={logout}
            className="p-1.5 rounded-lg hover:bg-cyber-surface text-cyber-text-muted hover:text-urgency-critical transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </header>
  );
};

export default CommanderHeader;
