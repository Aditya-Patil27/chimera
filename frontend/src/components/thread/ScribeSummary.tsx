import { motion } from 'framer-motion';
import { Zap, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { Summary } from '../../store/threadsStore';
import GlassCard from '../ui/GlassCard';

interface ScribeSummaryProps {
  summary: Summary | null;
  isLoading: boolean;
}

const ScribeSummary = ({ summary, isLoading }: ScribeSummaryProps) => {
  if (isLoading) {
    return (
      <GlassCard variant="subtle" glow="cyan" className="p-4">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          >
            <RefreshCw className="w-5 h-5 text-cyber-cyan" />
          </motion.div>
          <div className="flex-1">
            <div className="h-4 bg-cyber-surface-light rounded w-3/4 mb-2 animate-pulse" />
            <div className="h-3 bg-cyber-surface-light rounded w-1/2 animate-pulse" />
          </div>
        </div>
      </GlassCard>
    );
  }

  if (!summary) {
    return (
      <GlassCard variant="subtle" className="p-4 text-center">
        <p className="text-sm text-cyber-text-muted">
          No quick summary available
        </p>
        <p className="text-xs text-cyber-text-muted/70 mt-1">
          Sync emails to generate summaries
        </p>
      </GlassCard>
    );
  }

  const metadata = summary.agent_metadata || {};
  const sentiment = metadata.sentiment;
  const actionRequired = metadata.action_required;

  const getSentimentBadge = () => {
    switch (sentiment) {
      case 'urgent':
        return (
          <span className="px-2 py-0.5 text-[10px] font-semibold bg-urgency-critical/20 text-urgency-critical rounded border border-urgency-critical/30">
            URGENT
          </span>
        );
      case 'positive':
        return (
          <span className="px-2 py-0.5 text-[10px] font-semibold bg-urgency-low/20 text-urgency-low rounded border border-urgency-low/30">
            POSITIVE
          </span>
        );
      case 'negative':
        return (
          <span className="px-2 py-0.5 text-[10px] font-semibold bg-urgency-high/20 text-urgency-high rounded border border-urgency-high/30">
            ATTENTION
          </span>
        );
      default:
        return null;
    }
  };

  const getSentimentIcon = () => {
    switch (sentiment) {
      case 'urgent':
        return <AlertCircle className="w-4 h-4 text-urgency-critical" />;
      case 'positive':
        return <CheckCircle className="w-4 h-4 text-urgency-low" />;
      case 'negative':
        return <AlertCircle className="w-4 h-4 text-urgency-high" />;
      default:
        return null;
    }
  };

  return (
    <GlassCard variant="subtle" glow="cyan" className="p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-semibold text-cyber-cyan flex items-center gap-1.5 uppercase tracking-wide">
          <Zap className="w-3.5 h-3.5" />
          Quick Summary
        </h4>
        <div className="flex items-center gap-2">
          {actionRequired && (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-urgency-critical/20 text-urgency-critical rounded border border-urgency-critical/30">
              ACTION
            </span>
          )}
          {getSentimentBadge()}
        </div>
      </div>

      <p className="text-sm text-cyber-text-secondary leading-relaxed">
        {metadata.tldr || summary.content}
      </p>

      {metadata.from && (
        <p className="text-xs text-cyber-text-muted mt-2 font-mono">
          FROM: {metadata.from}
        </p>
      )}
    </GlassCard>
  );
};

export default ScribeSummary;
