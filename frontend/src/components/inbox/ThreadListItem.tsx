import { motion } from 'framer-motion';
import { Star, Zap, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Thread } from '../../store/threadsStore';
import { formatDistanceToNow } from 'date-fns';
import UrgencyRing from '../ui/UrgencyRing';

interface ThreadListItemProps {
  thread: Thread;
  onClick: () => void;
  isSelected?: boolean;
}

const ThreadListItem = ({ thread, onClick, isSelected }: ThreadListItemProps) => {
  // Get scribe summary if available
  const scribeSummary = thread.summaries?.find((s) => s.type === 'scribe');
  const smartSummary = scribeSummary?.agent_metadata?.tldr || scribeSummary?.content || thread.snippet;
  const actionRequired = scribeSummary?.agent_metadata?.action_required;
  const sentiment = scribeSummary?.agent_metadata?.sentiment;

  // Calculate AI Urgency Score (0-100)
  const calculateUrgencyScore = (): number => {
    let score = 30; // Base score

    if (thread.unread) score += 20;
    if (actionRequired) score += 30;
    if (sentiment === 'urgent') score += 25;
    if (sentiment === 'negative') score += 10;
    if (thread.starred) score += 5;

    // Recency bonus
    const hoursAgo = (Date.now() - new Date(thread.last_message_at).getTime()) / (1000 * 60 * 60);
    if (hoursAgo < 1) score += 15;
    else if (hoursAgo < 6) score += 10;
    else if (hoursAgo < 24) score += 5;

    return Math.min(100, score);
  };

  const urgencyScore = calculateUrgencyScore();

  // Get primary sender
  const sender = thread.participants?.[0] || 'Unknown';
  const senderInitial = sender.charAt(0).toUpperCase();

  // Format timestamp
  const timeAgo = formatDistanceToNow(new Date(thread.last_message_at), {
    addSuffix: false,
  });

  // Sentiment icons
  const getSentimentIcon = () => {
    switch (sentiment) {
      case 'urgent':
        return <Zap className="w-3.5 h-3.5 text-urgency-critical" />;
      case 'negative':
        return <AlertCircle className="w-3.5 h-3.5 text-urgency-high" />;
      case 'positive':
        return <CheckCircle2 className="w-3.5 h-3.5 text-urgency-low" />;
      default:
        return null;
    }
  };

  return (
    <motion.div
      onClick={onClick}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2 }}
      className={`thread-item cursor-pointer p-4 ${isSelected ? 'selected' : ''}`}
    >
      <div className="flex items-start gap-4">
        {/* Urgency Ring */}
        <div className="flex-shrink-0 pt-1">
          <UrgencyRing score={urgencyScore} size="md" />
        </div>

        {/* Avatar */}
        <div className="flex-shrink-0">
          <div
            className={`
              w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold
              ${thread.unread
                ? 'bg-gradient-to-br from-cyber-cyan/30 to-cyber-violet/30 text-cyber-cyan border border-cyber-cyan/30'
                : 'bg-cyber-surface-light text-cyber-text-secondary border border-cyber-border/30'
              }
            `}
          >
            {senderInitial}
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow min-w-0">
          {/* Header Row */}
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span
                className={`font-medium text-sm ${
                  thread.unread
                    ? 'text-cyber-text-primary'
                    : 'text-cyber-text-secondary'
                }`}
              >
                {sender}
              </span>
              {actionRequired && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-urgency-critical/20 text-urgency-critical rounded border border-urgency-critical/30">
                  ACTION
                </span>
              )}
              {thread.starred && (
                <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              )}
              {getSentimentIcon()}
            </div>
            <span className="text-xs text-cyber-text-muted font-mono">
              {timeAgo}
            </span>
          </div>

          {/* Subject */}
          <p
            className={`text-sm truncate mb-1 ${
              thread.unread
                ? 'font-semibold text-cyber-text-primary'
                : 'text-cyber-text-secondary'
            }`}
          >
            {thread.subject || '(No Subject)'}
          </p>

          {/* Smart Summary - AI Generated */}
          <p className="text-xs text-cyber-text-muted truncate leading-relaxed">
            <span className="text-cyber-cyan/70 font-mono mr-1">AI:</span>
            {smartSummary}
          </p>
        </div>

        {/* Unread indicator */}
        {thread.unread && (
          <div className="flex-shrink-0 pt-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-2 h-2 rounded-full bg-cyber-cyan shadow-glow-cyan"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ThreadListItem;
