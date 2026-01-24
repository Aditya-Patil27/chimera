import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronsUpDown, ChevronsDownUp, MessageCircle } from 'lucide-react';
import { Email } from '../../store/threadsStore';
import MessageItem from './MessageItem';
import GlassCard from '../ui/GlassCard';

interface MessageListProps {
  emails: Email[];
}

const MessageList = ({ emails }: MessageListProps) => {
  // Track which messages are expanded (default: last message expanded)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (emails.length > 0) {
      initial.add(emails[emails.length - 1].id);
    }
    return initial;
  });

  // Update expanded state when emails change
  useEffect(() => {
    if (emails.length > 0) {
      setExpandedIds(new Set([emails[emails.length - 1].id]));
    }
  }, [emails]);

  const toggleMessage = (emailId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(emailId)) {
        next.delete(emailId);
      } else {
        next.add(emailId);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(emails.map((e) => e.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  if (emails.length === 0) {
    return (
      <GlassCard className="h-64 flex items-center justify-center">
        <div className="text-center">
          <MessageCircle className="w-8 h-8 text-cyber-text-muted mx-auto mb-3" />
          <p className="text-cyber-text-secondary">No messages in this thread</p>
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-3">
      {/* Controls */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-cyber-text-muted font-mono">
          {emails.length} MESSAGE{emails.length !== 1 ? 'S' : ''}
        </span>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={expandAll}
            className="flex items-center gap-1 text-xs text-cyber-cyan hover:text-cyber-cyan/80 transition-colors"
          >
            <ChevronsUpDown className="w-3.5 h-3.5" />
            Expand
          </motion.button>
          <span className="text-cyber-border">|</span>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={collapseAll}
            className="flex items-center gap-1 text-xs text-cyber-cyan hover:text-cyber-cyan/80 transition-colors"
          >
            <ChevronsDownUp className="w-3.5 h-3.5" />
            Collapse
          </motion.button>
        </div>
      </div>

      {/* Messages */}
      <GlassCard className="overflow-hidden">
        {emails.map((email, index) => (
          <MessageItem
            key={email.id}
            email={email}
            isExpanded={expandedIds.has(email.id)}
            onToggle={() => toggleMessage(email.id)}
            index={index}
          />
        ))}
      </GlassCard>
    </div>
  );
};

export default MessageList;
