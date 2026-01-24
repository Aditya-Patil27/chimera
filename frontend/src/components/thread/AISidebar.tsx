import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Thread, Summary } from '../../store/threadsStore';
import { threadsApi } from '../../services/api/threads';
import ScribeSummary from './ScribeSummary';
import CouncilSummary from './CouncilSummary';
import DeepAnalyzeButton from './DeepAnalyzeButton';
import GlassCard from '../ui/GlassCard';

interface AISidebarProps {
  thread: Thread;
  onSummaryGenerated: (summary: Summary) => void;
}

const AISidebar = ({ thread, onSummaryGenerated }: AISidebarProps) => {
  const [isLoadingScribe, setIsLoadingScribe] = useState(false);
  const [isLoadingCouncil, setIsLoadingCouncil] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Find existing summaries
  const scribeSummary = thread.summaries?.find((s) => s.type === 'scribe') || null;
  const councilSummary = thread.summaries?.find((s) => s.type === 'council') || null;

  const handleGenerateScribe = async () => {
    setIsLoadingScribe(true);
    setError(null);
    try {
      const summary = await threadsApi.generateScribeSummary(thread.id);
      onSummaryGenerated(summary);
    } catch (err: any) {
      setError(err.message || 'Failed to generate summary');
    } finally {
      setIsLoadingScribe(false);
    }
  };

  const handleDeepAnalyze = async () => {
    setIsLoadingCouncil(true);
    setError(null);
    try {
      const summary = await threadsApi.generateCouncilSummary(thread.id);
      onSummaryGenerated(summary);
    } catch (err: any) {
      setError(err.message || 'Failed to run deep analysis');
    } finally {
      setIsLoadingCouncil(false);
    }
  };

  return (
    <GlassCard className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-cyber-text-primary flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyber-cyan" />
          AI Insights
        </h3>
        <span className="px-2 py-1 text-[10px] font-mono bg-gradient-to-r from-cyber-cyan/20 to-cyber-violet/20 text-cyber-cyan rounded-full border border-cyber-cyan/30">
          COUNCIL
        </span>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-urgency-critical/10 border border-urgency-critical/30 rounded-lg"
        >
          <p className="text-xs text-urgency-critical">{error}</p>
        </motion.div>
      )}

      {/* Scribe Summary */}
      <div>
        <ScribeSummary summary={scribeSummary} isLoading={isLoadingScribe} />
        {!scribeSummary && !isLoadingScribe && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerateScribe}
            className="mt-2 w-full text-xs text-cyber-cyan hover:text-cyber-cyan/80 transition-colors"
          >
            Generate Quick Summary
          </motion.button>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-cyber-border/30" />

      {/* Council Summary */}
      <CouncilSummary summary={councilSummary} isLoading={isLoadingCouncil} />

      {/* Deep Analyze Button */}
      <DeepAnalyzeButton
        onClick={handleDeepAnalyze}
        isLoading={isLoadingCouncil}
        hasCouncilSummary={councilSummary !== null}
      />

      {/* Info */}
      <div className="text-[10px] text-cyber-text-muted text-center font-mono">
        <p>DEEP ANALYSIS USES 3-AGENT LLM COUNCIL:</p>
        <p className="mt-1">
          <span className="text-council-drafter">DRAFTER</span>
          <span className="mx-1">→</span>
          <span className="text-council-critic">CRITIC</span>
          <span className="mx-1">→</span>
          <span className="text-council-judge">JUDGE</span>
        </p>
      </div>
    </GlassCard>
  );
};

export default AISidebar;
