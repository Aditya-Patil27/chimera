import { motion, AnimatePresence } from 'framer-motion';
import { Mail, RefreshCw } from 'lucide-react';
import { Thread } from '../../store/threadsStore';
import ThreadListItem from './ThreadListItem';
import GlassCard from '../ui/GlassCard';

interface ThreadListProps {
  threads: Thread[];
  onSelectThread: (thread: Thread) => void;
  selectedThreadId?: string;
  isLoading?: boolean;
}

const ThreadList = ({
  threads,
  onSelectThread,
  selectedThreadId,
  isLoading,
}: ThreadListProps) => {
  if (isLoading) {
    return (
      <GlassCard className="h-full flex items-center justify-center min-h-[400px]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <RefreshCw className="w-8 h-8 text-cyber-cyan" />
          </motion.div>
          <p className="text-cyber-text-secondary text-sm font-mono">
            Loading threads...
          </p>
        </motion.div>
      </GlassCard>
    );
  }

  if (threads.length === 0) {
    return (
      <GlassCard className="h-full flex flex-col items-center justify-center min-h-[400px] gap-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="p-6 rounded-full bg-cyber-surface-light border border-cyber-border/30"
        >
          <Mail className="w-12 h-12 text-cyber-text-muted" />
        </motion.div>
        <div className="text-center">
          <p className="text-lg font-medium text-cyber-text-primary mb-2">
            No emails found
          </p>
          <p className="text-sm text-cyber-text-muted">
            Click <span className="text-cyber-cyan font-mono">Sync</span> to fetch your emails from Gmail
          </p>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="overflow-hidden">
      <div className="relative">
        {/* Scan line effect */}
        <div className="scan-line" />

        {/* Thread list */}
        <div className="overflow-y-auto max-h-[calc(100vh-220px)] scrollbar-hide">
          <AnimatePresence>
            {threads.map((thread, index) => (
              <motion.div
                key={thread.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.03 }}
              >
                <ThreadListItem
                  thread={thread}
                  onClick={() => onSelectThread(thread)}
                  isSelected={thread.id === selectedThreadId}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </GlassCard>
  );
};

export default ThreadList;
