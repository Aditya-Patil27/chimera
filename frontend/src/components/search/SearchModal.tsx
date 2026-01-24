import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Sparkles, Mail, Clock } from 'lucide-react';
import GlassCard from '../ui/GlassCard';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  subject: string;
  snippet: string;
  sender: string;
  date: string;
  relevance: number;
}

const SearchModal = ({ isOpen, onClose }: SearchModalProps) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);

    // Simulate search - replace with actual API call
    setTimeout(() => {
      setResults([
        {
          id: '1',
          subject: 'Budget Discussion',
          snippet: 'John mentioned the Q4 budget needs to be reviewed...',
          sender: 'john@example.com',
          date: '2 days ago',
          relevance: 95,
        },
        {
          id: '2',
          subject: 'Re: Project Timeline',
          snippet: 'The budget allocation was discussed in the meeting...',
          sender: 'sarah@example.com',
          date: '1 week ago',
          relevance: 82,
        },
      ]);
      setIsSearching(false);
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-cyber-void/80 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 px-4"
          >
            <GlassCard variant="elevated" glow="cyan" className="p-0 overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b border-cyber-border/30">
                <form onSubmit={handleSearch}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-cyber-cyan/20 to-cyber-violet/20 border border-cyber-cyan/30">
                      <Sparkles className="w-4 h-4 text-cyber-cyan" />
                    </div>
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Ask anything about your emails..."
                      className="flex-1 bg-transparent text-cyber-text-primary placeholder-cyber-text-muted text-sm outline-none"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="p-1.5 hover:bg-cyber-surface rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4 text-cyber-text-muted" />
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={!query.trim() || isSearching}
                      className="px-4 py-2 bg-gradient-to-r from-cyber-cyan to-cyber-violet text-cyber-void text-xs font-semibold rounded-lg disabled:opacity-50"
                    >
                      {isSearching ? 'Searching...' : 'Search'}
                    </button>
                  </div>
                </form>

                <p className="text-[10px] text-cyber-text-muted mt-2 font-mono">
                  RAG-POWERED SEMANTIC SEARCH • PRESS ESC TO CLOSE
                </p>
              </div>

              {/* Results */}
              <div className="max-h-96 overflow-y-auto">
                {isSearching ? (
                  <div className="p-8 text-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="inline-block"
                    >
                      <Search className="w-8 h-8 text-cyber-cyan" />
                    </motion.div>
                    <p className="text-sm text-cyber-text-secondary mt-4">
                      Searching your email history...
                    </p>
                  </div>
                ) : results.length > 0 ? (
                  <div className="p-2">
                    {results.map((result) => (
                      <motion.div
                        key={result.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-3 hover:bg-cyber-surface-light/50 rounded-lg cursor-pointer transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-cyber-surface-light">
                            <Mail className="w-4 h-4 text-cyber-text-muted" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="text-sm font-medium text-cyber-text-primary truncate">
                                {result.subject}
                              </h4>
                              <span className="text-[10px] font-mono text-cyber-cyan">
                                {result.relevance}%
                              </span>
                            </div>
                            <p className="text-xs text-cyber-text-secondary truncate mb-1">
                              {result.snippet}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-cyber-text-muted">
                              <span>{result.sender}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {result.date}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : query ? (
                  <div className="p-8 text-center">
                    <Search className="w-8 h-8 text-cyber-text-muted mx-auto mb-4" />
                    <p className="text-sm text-cyber-text-secondary">
                      No results found
                    </p>
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <Sparkles className="w-8 h-8 text-cyber-violet mx-auto mb-4" />
                    <p className="text-sm text-cyber-text-secondary mb-2">
                      Semantic Email Search
                    </p>
                    <p className="text-xs text-cyber-text-muted">
                      Ask questions like "What did John say about the budget?"
                    </p>
                  </div>
                )}
              </div>
            </GlassCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
