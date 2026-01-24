import { motion } from 'framer-motion';
import { Sparkles, RefreshCw } from 'lucide-react';

interface DeepAnalyzeButtonProps {
  onClick: () => void;
  isLoading: boolean;
  hasCouncilSummary: boolean;
}

const DeepAnalyzeButton = ({
  onClick,
  isLoading,
  hasCouncilSummary,
}: DeepAnalyzeButtonProps) => {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={isLoading}
      className={`
        w-full flex items-center justify-center px-4 py-3 rounded-xl font-medium
        transition-all duration-200
        ${
          isLoading
            ? 'bg-cyber-surface text-cyber-text-muted cursor-not-allowed'
            : hasCouncilSummary
              ? 'bg-cyber-surface-light text-cyber-violet border border-cyber-violet/30 hover:border-cyber-violet/50 hover:shadow-glow-violet'
              : 'bg-gradient-to-r from-cyber-cyan to-cyber-violet text-cyber-void shadow-lg hover:shadow-glow-cyan'
        }
      `}
    >
      {isLoading ? (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="mr-2"
          >
            <RefreshCw className="w-5 h-5" />
          </motion.div>
          <span className="font-mono text-sm">COUNCIL ANALYZING...</span>
        </>
      ) : (
        <>
          <Sparkles className="w-5 h-5 mr-2" />
          <span>{hasCouncilSummary ? 'Re-analyze with Council' : 'Deep Analyze'}</span>
        </>
      )}
    </motion.button>
  );
};

export default DeepAnalyzeButton;
