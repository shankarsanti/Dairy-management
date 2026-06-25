import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Users, Receipt, CreditCard, ArrowRight } from 'lucide-react';
import { useSearchStore, useFarmerStore, useTransactionStore } from '../../stores/appStore';
import { useKeyboardShortcut } from '../../hooks/useMediaQuery';
import { useNavigate } from 'react-router-dom';
import { cn, formatCurrency } from '../../utils/helpers';

export default function GlobalSearch() {
  const { isOpen, query, close, setQuery, open } = useSearchStore();
  const { farmers } = useFarmerStore();
  const { transactions } = useTransactionStore();
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useKeyboardShortcut('k', open);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    setSelectedIndex(0);
  }, [isOpen]);

  const results = useMemo(() => {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    const items = [];

    // Search farmers
    farmers
      .filter((f) => f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((f) => {
        items.push({
          type: 'farmer',
          icon: Users,
          title: f.name,
          subtitle: `${f.id} · ${f.location}`,
          action: () => { navigate('/farmers'); close(); },
        });
      });

    // Search transactions
    transactions
      .filter((t) => t.farmerName.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((t) => {
        items.push({
          type: 'transaction',
          icon: Receipt,
          title: `${t.id} — ${t.farmerName}`,
          subtitle: `${t.quantity}L · ${formatCurrency(t.amount)}`,
          action: () => { navigate('/transactions'); close(); },
        });
      });

    return items;
  }, [query, farmers, transactions, navigate, close]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        results[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[15vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', duration: 0.25 }}
            className="relative w-full max-w-xl mx-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          >
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-700">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search farmers, transactions..."
                className="flex-1 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-base"
              />
              <button onClick={close} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Results */}
            {query.length >= 2 && (
              <div className="max-h-80 overflow-y-auto py-2">
                {results.length === 0 ? (
                  <div className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 text-sm">
                    No results found for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  results.map((r, i) => (
                    <button
                      key={i}
                      onClick={r.action}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer',
                        i === selectedIndex
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                      )}
                    >
                      <r.icon className="w-4 h-4 flex-shrink-0 text-slate-400" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{r.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{r.subtitle}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Footer hint */}
            <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700 flex items-center gap-4 text-xs text-slate-400">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
              <span>esc Close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
