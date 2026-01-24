import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Eye,
  ShieldCheck,
  Scale,
  MessageSquare,
} from 'lucide-react';
import { Summary } from '../../store/threadsStore';
import GlassCard from '../ui/GlassCard';

interface CouncilMessage {
  id: string;
  agent: 'drafter' | 'critic' | 'judge';
  name: string;
  persona: string;
  message: string;
  timestamp: Date;
}

interface CouncilSidebarProps {
  summary: Summary | null;
  isLoading: boolean;
  isCollapsed: boolean;
  onToggle: () => void;
}

const AGENT_CONFIG = {
  drafter: {
    name: 'The Architect',
    persona: 'I see the structure and meaning.',
    icon: Eye,
    color: 'council-drafter',
    gradient: 'from-blue-500 to-blue-600',
  },
  critic: {
    name: 'The Skeptic',
    persona: 'I question everything you read.',
    icon: ShieldCheck,
    color: 'council-critic',
    gradient: 'from-red-500 to-red-600',
  },
  judge: {
    name: 'The Judge',
    persona: 'I deliver the final verdict.',
    icon: Scale,
    color: 'council-judge',
    gradient: 'from-purple-500 to-purple-600',
  },
};

const CouncilSidebar = ({
  summary,
  isLoading,
  isCollapsed,
  onToggle,
}: CouncilSidebarProps) => {
  const [activeTab, setActiveTab] = useState<'discussion' | 'summary'>('discussion');

  // Parse council messages from metadata
  const getCouncilMessages = (): CouncilMessage[] => {
    if (!summary?.agent_metadata) return [];

    const messages: CouncilMessage[] = [];
    const metadata = summary.agent_metadata;

    // Drafter message
    if (metadata.drafter_output || metadata.draft) {
      messages.push({
        id: 'drafter-1',
        agent: 'drafter',
        name: AGENT_CONFIG.drafter.name,
        persona: AGENT_CONFIG.drafter.persona,
        message: metadata.drafter_output || metadata.draft || 'Analyzing email structure and content...',
        timestamp: new Date(),
      });
    }

    // Critic message
    if (metadata.critic_output || metadata.issues) {
      const issues = metadata.issues || [];
      messages.push({
        id: 'critic-1',
        agent: 'critic',
        name: AGENT_CONFIG.critic.name,
        persona: AGENT_CONFIG.critic.persona,
        message: metadata.critic_output || (issues.length > 0
          ? `I found ${issues.length} potential issue${issues.length > 1 ? 's' : ''}: ${issues.join(', ')}`
          : 'No significant issues found. The analysis appears accurate.'),
        timestamp: new Date(),
      });
    }

    // Judge message
    if (summary.content) {
      messages.push({
        id: 'judge-1',
        agent: 'judge',
        name: AGENT_CONFIG.judge.name,
        persona: AGENT_CONFIG.judge.persona,
        message: `Final verdict: ${summary.content}`,
        timestamp: new Date(),
      });
    }

    return messages;
  };

  const councilMessages = getCouncilMessages();
  const confidence = summary?.agent_metadata?.confidence || 0;

  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 48 : 320 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-full bg-cyber-dark border-l border-cyber-border/30 flex flex-col overflow-hidden"
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 p-1.5 bg-cyber-surface border border-cyber-border/50 rounded-full hover:border-cyber-cyan/30 transition-colors"
      >
        {isCollapsed ? (
          <ChevronLeft className="w-4 h-4 text-cyber-text-secondary" />
        ) : (
          <ChevronRight className="w-4 h-4 text-cyber-text-secondary" />
        )}
      </button>

      {/* Collapsed View */}
      {isCollapsed && (
        <div className="flex flex-col items-center py-4 gap-3">
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="p-2 rounded-xl bg-gradient-to-br from-cyber-violet/20 to-cyber-magenta/20 border border-cyber-violet/30"
          >
            <MessageSquare className="w-5 h-5 text-cyber-violet" />
          </motion.div>
          <span className="text-[10px] text-cyber-text-muted font-mono [writing-mode:vertical-lr] rotate-180">
            COUNCIL
          </span>
        </div>
      )}

      {/* Expanded View */}
      {!isCollapsed && (
        <>
          {/* Header */}
          <div className="p-4 border-b border-cyber-border/30">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-cyber-violet/20 to-cyber-magenta/20 border border-cyber-violet/30">
                <Sparkles className="w-4 h-4 text-cyber-violet" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-cyber-text-primary">
                  AI Council
                </h3>
                <p className="text-[10px] text-cyber-text-muted font-mono">
                  3-AGENT ANALYSIS
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mt-3 p-1 bg-cyber-surface/50 rounded-lg">
              {(['discussion', 'summary'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`
                    flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors
                    ${activeTab === tab
                      ? 'bg-cyber-surface-light text-cyber-cyan'
                      : 'text-cyber-text-muted hover:text-cyber-text-secondary'
                    }
                  `}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {isLoading ? (
              <LoadingState />
            ) : !summary ? (
              <EmptyState />
            ) : activeTab === 'discussion' ? (
              <DiscussionView messages={councilMessages} />
            ) : (
              <SummaryView summary={summary} confidence={confidence} />
            )}
          </div>
        </>
      )}
    </motion.div>
  );
};

// Sub-components

const LoadingState = () => (
  <div className="space-y-4">
    {(['drafter', 'critic', 'judge'] as const).map((agent, index) => {
      const config = AGENT_CONFIG[agent];
      const Icon = config.icon;
      const isActive = index === 0;

      return (
        <motion.div
          key={agent}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.2 }}
          className={`flex gap-3 ${!isActive && 'opacity-40'}`}
        >
          <div className={`council-avatar ${agent}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold text-${config.color}`}>
                {config.name}
              </span>
              {isActive && (
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="text-[10px] text-cyber-cyan font-mono"
                >
                  ANALYZING...
                </motion.span>
              )}
            </div>
            {isActive ? (
              <div className="h-3 bg-cyber-surface-light rounded animate-pulse" />
            ) : (
              <p className="text-[10px] text-cyber-text-muted italic">
                {config.persona}
              </p>
            )}
          </div>
        </motion.div>
      );
    })}
  </div>
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center h-full text-center">
    <div className="p-4 rounded-full bg-cyber-surface-light border border-cyber-border/30 mb-4">
      <MessageSquare className="w-8 h-8 text-cyber-text-muted" />
    </div>
    <p className="text-sm text-cyber-text-secondary mb-1">
      No council analysis yet
    </p>
    <p className="text-xs text-cyber-text-muted">
      Click "Deep Analyze" to start
    </p>
  </div>
);

const DiscussionView = ({ messages }: { messages: CouncilMessage[] }) => (
  <div className="space-y-4">
    <AnimatePresence>
      {messages.map((msg, index) => {
        const config = AGENT_CONFIG[msg.agent];
        const Icon = config.icon;

        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex gap-3"
          >
            <div className={`council-avatar ${msg.agent} flex-shrink-0`}>
              <Icon className="w-4 h-4" />
            </div>
            <GlassCard variant="subtle" className="flex-1 p-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`text-xs font-semibold text-${config.color}`}>
                  {config.name}
                </span>
              </div>
              <p className="text-xs text-cyber-text-secondary leading-relaxed">
                {msg.message}
              </p>
            </GlassCard>
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

const SummaryView = ({ summary, confidence }: { summary: Summary; confidence: number }) => {
  const keyTakeaways = summary.agent_metadata?.key_takeaways || [];
  const actionItems = summary.agent_metadata?.action_items || [];

  return (
    <div className="space-y-4">
      {/* Confidence */}
      <GlassCard variant="subtle" glow="violet" className="p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-cyber-violet">
            Confidence Score
          </span>
          <span className="text-lg font-bold text-cyber-text-primary font-mono">
            {confidence}%
          </span>
        </div>
        <div className="h-1.5 bg-cyber-surface-light rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${confidence}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-violet rounded-full"
          />
        </div>
      </GlassCard>

      {/* Summary */}
      <GlassCard variant="subtle" className="p-3">
        <h4 className="text-xs font-semibold text-cyber-cyan mb-2 uppercase tracking-wide">
          Final Summary
        </h4>
        <p className="text-xs text-cyber-text-secondary leading-relaxed">
          {summary.content}
        </p>
      </GlassCard>

      {/* Key Takeaways */}
      {keyTakeaways.length > 0 && (
        <GlassCard variant="subtle" className="p-3">
          <h4 className="text-xs font-semibold text-cyber-cyan mb-2 uppercase tracking-wide">
            Key Takeaways
          </h4>
          <ul className="space-y-1.5">
            {keyTakeaways.map((item: string, index: number) => (
              <li key={index} className="flex items-start gap-2 text-xs text-cyber-text-secondary">
                <span className="w-1 h-1 rounded-full bg-cyber-cyan mt-1.5 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </GlassCard>
      )}

      {/* Action Items */}
      {actionItems.length > 0 && (
        <GlassCard variant="subtle" glow="magenta" className="p-3">
          <h4 className="text-xs font-semibold text-cyber-magenta mb-2 uppercase tracking-wide">
            Action Items
          </h4>
          <ul className="space-y-1.5">
            {actionItems.map((item: string, index: number) => (
              <li key={index} className="flex items-start gap-2 text-xs text-cyber-text-secondary">
                <span className="w-3 h-3 rounded border border-cyber-magenta/50 mt-0.5 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </GlassCard>
      )}
    </div>
  );
};

export default CouncilSidebar;
