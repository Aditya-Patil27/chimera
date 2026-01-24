import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Email } from '../../store/threadsStore';
import { formatDistanceToNow, format } from 'date-fns';
import GlassCard from '../ui/GlassCard';

interface MessageItemProps {
  email: Email;
  isExpanded: boolean;
  onToggle: () => void;
  index: number;
}

const MessageItem = ({ email, isExpanded, onToggle, index }: MessageItemProps) => {
  const senderInitial = email.from_name?.charAt(0) || email.from_email.charAt(0);
  const senderDisplay = email.from_name || email.from_email;
  const timestamp = new Date(email.timestamp);
  const timeAgo = formatDistanceToNow(timestamp, { addSuffix: false });
  const fullDate = format(timestamp, 'PPpp');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="border-b border-cyber-border/20 last:border-b-0"
    >
      {/* Header - Always visible */}
      <motion.div
        onClick={onToggle}
        whileHover={{ backgroundColor: 'rgba(30, 42, 58, 0.5)' }}
        className="flex items-start p-4 cursor-pointer transition-colors"
      >
        {/* Avatar */}
        <div className="flex-shrink-0 mr-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-cyber-cyan/30 to-cyber-violet/30 border border-cyber-cyan/30 flex items-center justify-center text-cyber-cyan font-semibold text-sm">
            {senderInitial.toUpperCase()}
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow min-w-0">
          <div className="flex items-center justify-between">
            <span className="font-medium text-cyber-text-primary">
              {senderDisplay}
            </span>
            <span className="text-xs text-cyber-text-muted font-mono" title={fullDate}>
              {timeAgo}
            </span>
          </div>

          {!isExpanded && (
            <p className="text-sm text-cyber-text-muted truncate mt-1">
              {email.body_text?.slice(0, 100)}...
            </p>
          )}
        </div>

        {/* Expand/Collapse Icon */}
        <div className="flex-shrink-0 ml-2">
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-cyber-text-muted" />
          </motion.div>
        </div>
      </motion.div>

      {/* Body - Expandable */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pl-16">
              {/* Email metadata */}
              <div className="flex items-center gap-4 text-[10px] text-cyber-text-muted font-mono mb-3 pb-3 border-b border-cyber-border/20">
                <span>FROM: {email.from_email}</span>
                {email.to_emails?.length > 0 && (
                  <>
                    <span className="text-cyber-border">|</span>
                    <span>TO: {email.to_emails.join(', ')}</span>
                  </>
                )}
              </div>

              {/* Email body */}
              <div className="text-sm text-cyber-text-secondary leading-relaxed whitespace-pre-wrap">
                {email.body_text}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default MessageItem;
