import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Keyboard, RefreshCw } from 'lucide-react';
import { useThreadsStore, useFilteredThreads, Thread } from '../store/threadsStore';
import { threadsApi } from '../services/api/threads';
import { syncApi } from '../services/api/sync';
import ThreadList from '../components/inbox/ThreadList';
import InboxHeader from '../components/inbox/InboxHeader';
import GlassCard from '../components/ui/GlassCard';

const Inbox = () => {
  const navigate = useNavigate();
  const [isSyncing, setIsSyncing] = useState(false);
  const {
    threads,
    filter,
    isLoading,
    error,
    setThreads,
    setFilter,
    setLoading,
    setError,
  } = useThreadsStore();

  const filteredThreads = useFilteredThreads();
  const unreadCount = threads.filter((t) => t.unread).length;

  // Sync and fetch threads on mount
  useEffect(() => {
    const syncAndFetch = async () => {
      setLoading(true);
      try {
        // First trigger a Gmail sync
        setIsSyncing(true);
        try {
          await syncApi.triggerSync(50);
          // Wait a bit for sync to process
          await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (syncErr) {
          console.warn('Sync failed, fetching cached threads:', syncErr);
        }
        setIsSyncing(false);
        
        // Then fetch threads from database
        const data = await threadsApi.getThreads(50, 0);
        setThreads(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch threads');
      } finally {
        setLoading(false);
      }
    };

    syncAndFetch();
  }, [setThreads, setLoading, setError]);

  const handleSelectThread = (thread: Thread) => {
    navigate(`/thread/${thread.id}`);
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    setLoading(true);
    try {
      await syncApi.triggerSync(50);
      await new Promise(resolve => setTimeout(resolve, 3000));
      const data = await threadsApi.getThreads(50, 0);
      setThreads(data);
    } catch (err: any) {
      setError(err.message || 'Sync failed');
    } finally {
      setIsSyncing(false);
      setLoading(false);
    }
  };

  return (
    <div className="h-full p-4 overflow-hidden flex flex-col">
      <InboxHeader
        filter={filter}
        onFilterChange={setFilter}
        threadCount={threads.length}
        unreadCount={unreadCount}
        onSync={handleManualSync}
        isSyncing={isSyncing}
      />

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <GlassCard glow="magenta" className="p-4">
            <p className="text-urgency-critical text-sm">{error}</p>
          </GlassCard>
        </motion.div>
      )}

      <div className="flex-1 overflow-hidden">
        <ThreadList
          threads={filteredThreads}
          onSelectThread={handleSelectThread}
          isLoading={isLoading}
        />
      </div>

      {/* Keyboard shortcuts hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 flex items-center justify-center gap-4 text-xs text-cyber-text-muted"
      >
        <div className="flex items-center gap-1.5">
          <Keyboard className="w-3.5 h-3.5" />
          <span>Shortcuts:</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-cyber-surface rounded text-cyber-text-secondary font-mono text-[10px]">
              j/k
            </kbd>
            <span>Navigate</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-cyber-surface rounded text-cyber-text-secondary font-mono text-[10px]">
              Enter
            </kbd>
            <span>Open</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-cyber-surface rounded text-cyber-text-secondary font-mono text-[10px]">
              e
            </kbd>
            <span>Archive</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-cyber-surface rounded text-cyber-text-secondary font-mono text-[10px]">
              /
            </kbd>
            <span>Search</span>
          </span>
        </div>
      </motion.div>
    </div>
  );
};

export default Inbox;
