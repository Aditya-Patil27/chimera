import { motion } from 'framer-motion';
import { Mail, MessageCircle, Star, RefreshCw } from 'lucide-react';

interface InboxHeaderProps {
  filter: 'all' | 'unread' | 'starred';
  onFilterChange: (filter: 'all' | 'unread' | 'starred') => void;
  threadCount: number;
  unreadCount: number;
  onSync?: () => void;
  isSyncing?: boolean;
}

const InboxHeader = ({
  filter,
  onFilterChange,
  threadCount,
  unreadCount,
  onSync,
  isSyncing,
}: InboxHeaderProps) => {
  const filters = [
    { key: 'all' as const, label: 'All', icon: Mail, count: threadCount },
    { key: 'unread' as const, label: 'Unread', icon: MessageCircle, count: unreadCount },
    { key: 'starred' as const, label: 'Starred', icon: Star, count: null },
  ];

  return (
    <div className="flex items-center justify-between mb-4">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xl font-bold gradient-text"
      >
        Inbox
      </motion.h1>

      <div className="flex items-center gap-1 p-1 bg-cyber-surface/50 rounded-xl border border-cyber-border/30">
        {filters.map(({ key, label, icon: Icon, count }) => (
          <motion.button
            key={key}
            onClick={() => onFilterChange(key)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              relative px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200
              flex items-center gap-1.5
              ${
                filter === key
                  ? 'text-cyber-cyan'
                  : 'text-cyber-text-muted hover:text-cyber-text-secondary'
              }
            `}
          >
            {filter === key && (
              <motion.div
                layoutId="filter-indicator"
                className="absolute inset-0 bg-cyber-surface-light rounded-lg border border-cyber-cyan/20"
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5" />
              {label}
              {count !== null && count > 0 && (
                <span
                  className={`
                    px-1.5 py-0.5 text-[10px] rounded-full font-mono
                    ${
                      filter === key
                        ? 'bg-cyber-cyan/20 text-cyber-cyan'
                        : 'bg-cyber-surface-light text-cyber-text-muted'
                    }
                  `}
                >
                  {count}
                </span>
              )}
            </span>
          </motion.button>
        ))}
      </div>

      {onSync && (
        <motion.button
          onClick={onSync}
          disabled={isSyncing}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`
            p-2 rounded-lg border transition-colors duration-200
            ${isSyncing 
              ? 'bg-cyber-cyan/20 border-cyber-cyan/50 text-cyber-cyan cursor-wait' 
              : 'bg-cyber-surface/50 border-cyber-border/30 text-cyber-text-muted hover:text-cyber-cyan hover:border-cyber-cyan/30'
            }
          `}
          title="Sync Gmail"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
        </motion.button>
      )}
    </div>
  );
};

export default InboxHeader;
