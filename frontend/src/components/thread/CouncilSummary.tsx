import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckCircle, ListChecks } from 'lucide-react';
import { Summary } from '../../store/threadsStore';
import GlassCard from '../ui/GlassCard';

interface CouncilSummaryProps {
  summary: Summary | null;
  isLoading: boolean;
}

const CouncilSummary = ({ summary, isLoading }: CouncilSummaryProps) => {
  if (isLoading) {
    return (
      <GlassCard variant="subtle" glow="violet" className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <Sparkles className="w-5 h-5 text-cyber-violet" />
          </motion.div>
          <span className="text-sm text-cyber-violet font-medium">
            LLM Council is analyzing...
          </span>
        </div>
        <div className="space-y-2">
          {['Drafter', 'Critic', 'Judge'].map((agent, index) => (
            <motion.div
              key={agent}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.3 }}
              className={`flex items-center text-xs ${index === 0 ? 'text-cyber-cyan' : 'text-cyber-text-muted'}`}
            >
              <motion.span
                animate={index === 0 ? { opacity: [1, 0.5, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className={`w-2 h-2 rounded-full mr-2 ${
                  index === 0 ? 'bg-cyber-cyan' : 'bg-cyber-border'
                }`}
              />
              {agent}: {index === 0 ? 'Generating detailed summary...' : 'Waiting...'}
            </motion.div>
          ))}
        </div>
      </GlassCard>
    );
  }

  if (!summary) {
    return null;
  }

  const metadata = summary.agent_metadata || {};
  const confidence = metadata.confidence || 0;
  const keyTakeaways = metadata.key_takeaways || [];
  const actionItems = metadata.action_items || [];

  const getConfidenceColor = () => {
    if (confidence >= 80) return 'text-urgency-low';
    if (confidence >= 60) return 'text-urgency-medium';
    return 'text-urgency-high';
  };

  return (
    <GlassCard variant="subtle" glow="violet" className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-cyber-violet flex items-center gap-1.5 uppercase tracking-wide">
          <Sparkles className="w-3.5 h-3.5" />
          Deep Analysis
        </h4>
        <span className={`text-xs font-bold font-mono ${getConfidenceColor()}`}>
          {confidence}%
        </span>
      </div>

      {/* Summary */}
      <p className="text-sm text-cyber-text-secondary leading-relaxed mb-4">
        {summary.content}
      </p>

      {/* Key Takeaways */}
      {keyTakeaways.length > 0 && (
        <div className="mb-4">
          <h5 className="text-[10px] font-semibold text-cyber-cyan uppercase tracking-wide mb-2 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Key Takeaways
          </h5>
          <ul className="space-y-1.5">
            {keyTakeaways.map((item: string, index: number) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start text-xs text-cyber-text-secondary"
              >
                <span className="w-1 h-1 rounded-full bg-cyber-cyan mt-1.5 mr-2 flex-shrink-0" />
                {item}
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Items */}
      {actionItems.length > 0 && (
        <div>
          <h5 className="text-[10px] font-semibold text-cyber-magenta uppercase tracking-wide mb-2 flex items-center gap-1">
            <ListChecks className="w-3 h-3" />
            Action Items
          </h5>
          <ul className="space-y-1.5">
            {actionItems.map((item: string, index: number) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start text-xs text-cyber-text-secondary"
              >
                <span className="w-3 h-3 rounded border border-cyber-magenta/50 mt-0.5 mr-2 flex-shrink-0" />
                {item}
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </GlassCard>
  );
};

export default CouncilSummary;
