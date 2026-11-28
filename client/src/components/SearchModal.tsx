import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { JS_TOPICS } from '../data/topics';
import { useI18n } from '../context/I18nContext';
import { formatIndex } from '../utils/formatters';
import { NavArenaMark, NavSandboxMark } from './StudioLogos';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPath: (path: string) => void;
}

export function SearchModal({ open, onClose, onSelectPath }: SearchModalProps) {
  const { lang, t, pick } = useI18n();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return JS_TOPICS;
    return JS_TOPICS.filter(
      (topic) =>
        topic.title.en.toLowerCase().includes(q) ||
        topic.title.fa.toLowerCase().includes(q) ||
        topic.summary.en.toLowerCase().includes(q) ||
        topic.summary.fa.toLowerCase().includes(q) ||
        topic.plainIntro.en.toLowerCase().includes(q) ||
        topic.plainIntro.fa.toLowerCase().includes(q) ||
        topic.number.includes(q)
    );
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-3 pt-14 backdrop-blur-sm sm:p-4 sm:pt-20"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="studio-surface-solid flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl shadow-panel-lift"
          >
            <div className="flex items-center gap-2.5 border-b studio-border px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-accent" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.quickSearchPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder-inkfaint focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={t.closeSearchAria}
                className="rounded-lg p-1 text-inkmuted hover:bg-elevated hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="studio-scroll flex-1 overflow-y-auto p-2">
              <div className="mb-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectPath('/sandbox');
                    onClose();
                  }}
                  className="flex items-center justify-between rounded-xl border studio-border bg-elevated/60 px-3 py-2 text-start text-xs font-medium text-ink transition hover:border-accent/45"
                >
                  <span className="flex items-center gap-2">
                    <NavSandboxMark className="h-3.5 w-3.5 text-accent" />
                    <span>{t.navSandbox}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-inkfaint rtl:rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectPath('/challenges');
                    onClose();
                  }}
                  className="flex items-center justify-between rounded-xl border studio-border bg-elevated/60 px-3 py-2 text-start text-xs font-medium text-ink transition hover:border-cobalt/45"
                >
                  <span className="flex items-center gap-2">
                    <NavArenaMark className="h-3.5 w-3.5 text-cobalt" />
                    <span>{t.navArena}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-inkfaint rtl:rotate-180" />
                </button>
              </div>

              {results.length === 0 ? (
                <div className="py-10 text-center text-xs text-inkfaint">
                  {t.quickSearchEmpty}
                </div>
              ) : (
                <div className="space-y-1">
                  {results.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        onSelectPath(`/topic/${topic.slug}`);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition hover:bg-elevated"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-display rounded-md border studio-border bg-elevated px-1.5 py-0.5 text-[11px] font-bold text-accent">
                            {formatIndex(topic.number, lang)}
                          </span>
                          <span className="font-display truncate text-xs font-semibold text-ink">
                            {pick(topic.title)}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[11px] leading-[1.8] text-inkmuted">
                          {pick(topic.plainIntro)}
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-inkfaint rtl:rotate-180" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t studio-border bg-elevated/45 px-4 py-2 text-[11px] text-inkfaint">
              <span>{t.quickSearchTitle}</span>
              <span>{t.escHint}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
