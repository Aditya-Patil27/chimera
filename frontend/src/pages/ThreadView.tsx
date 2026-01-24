import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Archive,
  Star,
  Trash2,
  Reply,
  Forward,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';
import { useThreadsStore, Thread, Summary } from '../store/threadsStore';
import { threadsApi } from '../services/api/threads';
import MessageList from '../components/thread/MessageList';
import CouncilSidebar from '../components/council/CouncilSidebar';
import GlassCard from '../components/ui/GlassCard';
import UrgencyRing from '../components/ui/UrgencyRing';

const ThreadView = () => {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();
  const { selectedThread, setSelectedThread, markAsRead, addSummary } =
    useThreadsStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCouncilCollapsed, setIsCouncilCollapsed] = useState(false);
  const [isLoadingCouncil, setIsLoadingCouncil] = useState(false);

  // Fetch thread details
  useEffect(() => {
    const fetchThread = async () => {
      if (!threadId) return;

      setIsLoading(true);
      setError(null);

      try {
        const thread = await threadsApi.getThread(threadId);
        setSelectedThread(thread);

        // Mark as read if unread
        if (thread.unread) {
          await threadsApi.markAsRead(threadId);
          markAsRead(threadId);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load thread');
      } finally {
        setIsLoading(false);
      }
    };

    fetchThread();

    // Cleanup
    return () => {
      setSelectedThread(null);
    };
  }, [threadId, setSelectedThread, markAsRead]);

  const handleSummaryGenerated = (summary: Summary) => {
    if (threadId) {
      addSummary(threadId, summary);
    }
  };

  const handleDeepAnalyze = async () => {
    if (!threadId) return;
    setIsLoadingCouncil(true);
    try {
      const summary = await threadsApi.generateCouncilSummary(threadId);
      handleSummaryGenerated(summary);
    } catch (err: any) {
      setError(err.message || 'Failed to run deep analysis');
    } finally {
      setIsLoadingCouncil(false);
    }
  };

  const handleArchive = async () => {
    if (!threadId) return;
    try {
      await threadsApi.archiveThread(threadId);
      navigate('/inbox');
    } catch (err: any) {
      setError(err.message || 'Failed to archive thread');
    }
  };

  // Get council summary
  const councilSummary = selectedThread?.summaries?.find((s) => s.type === 'council') || null;
  const scribeSummary = selectedThread?.summaries?.find((s) => s.type === 'scribe') || null;

  // Calculate urgency score
  const calculateUrgencyScore = (thread: Thread): number => {
    let score = 30;
    const actionRequired = scribeSummary?.agent_metadata?.action_required;
    const sentiment = scribeSummary?.agent_metadata?.sentiment;

    if (thread.unread) score += 20;
    if (actionRequired) score += 30;
    if (sentiment === 'urgent') score += 25;
    if (sentiment === 'negative') score += 10;
    if (thread.starred) score += 5;

    return Math.min(100, score);
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <Sparkles className="w-8 h-8 text-cyber-cyan" />
          </motion.div>
          <p className="text-cyber-text-secondary text-sm font-mono">
            Loading thread...
          </p>
        </motion.div>
      </div>
    );
  }

  if (error || !selectedThread) {
    return (
      <div className="h-full flex items-center justify-center">
        <GlassCard glow="magenta" className="p-8 text-center max-w-md">
          <p className="text-urgency-critical mb-4">
            {error || 'Thread not found'}
          </p>
          <Link
            to="/inbox"
            className="inline-flex items-center gap-2 text-cyber-cyan hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Inbox
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="h-full flex overflow-hidden">
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 border-b border-cyber-border/30"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/inbox"
                className="p-2 hover:bg-cyber-surface-light rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-cyber-text-secondary" />
              </Link>

              <UrgencyRing score={calculateUrgencyScore(selectedThread)} size="sm" />

              <div>
                <h1 className="text-lg font-semibold text-cyber-text-primary">
                  {selectedThread.subject || '(No Subject)'}
                </h1>
                <p className="text-xs text-cyber-text-muted">
                  {selectedThread.participants?.join(', ') || 'Unknown'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <ActionButton icon={Reply} label="Reply" />
              <ActionButton icon={Forward} label="Forward" />
              <ActionButton icon={Archive} label="Archive" onClick={handleArchive} />
              <ActionButton
                icon={Star}
                label="Star"
                active={selectedThread.starred}
              />
              <ActionButton icon={Trash2} label="Delete" danger />
              <ActionButton icon={MoreHorizontal} label="More" />

              {/* Deep Analyze Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleDeepAnalyze}
                disabled={isLoadingCouncil}
                className="ml-2 btn-cyber-solid flex items-center gap-2 text-xs"
              >
                <Sparkles className="w-4 h-4" />
                {isLoadingCouncil ? 'Analyzing...' : 'Deep Analyze'}
              </motion.button>
            </div>
          </div>

          {/* Scribe Summary Preview */}
          {scribeSummary && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4"
            >
              <GlassCard variant="subtle" glow="cyan" className="p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-cyber-cyan" />
                  <span className="text-[10px] font-semibold text-cyber-cyan uppercase tracking-wide">
                    AI Summary
                  </span>
                </div>
                <p className="text-sm text-cyber-text-secondary">
                  {scribeSummary.agent_metadata?.tldr || scribeSummary.content}
                </p>
              </GlassCard>
            </motion.div>
          )}
        </motion.header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          <MessageList emails={selectedThread.emails || []} />
        </div>
      </div>

      {/* Council Sidebar */}
      <div className="relative">
        <CouncilSidebar
          summary={councilSummary}
          isLoading={isLoadingCouncil}
          isCollapsed={isCouncilCollapsed}
          onToggle={() => setIsCouncilCollapsed(!isCouncilCollapsed)}
        />
      </div>
    </div>
  );
};

// Action Button Component
interface ActionButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
  active?: boolean;
  danger?: boolean;
}

const ActionButton = ({ icon: Icon, label, onClick, active, danger }: ActionButtonProps) => (
  <motion.button
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
    onClick={onClick}
    className={`
      p-2 rounded-lg transition-colors
      ${danger
        ? 'hover:bg-urgency-critical/10 text-cyber-text-muted hover:text-urgency-critical'
        : active
        ? 'bg-cyber-cyan/10 text-cyber-cyan'
        : 'hover:bg-cyber-surface-light text-cyber-text-muted hover:text-cyber-text-secondary'
      }
    `}
    title={label}
  >
    <Icon className="w-4 h-4" />
  </motion.button>
);

export default ThreadView;
