import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Info, XCircle } from 'lucide-react';
import type { ConsoleEntry } from '../engine';
import { useI18n } from '../context/I18nContext';
import { formatIndex } from '../utils/formatters';

interface ConsolePanelProps {
  logs: ConsoleEntry[];
  onClearVisual?: () => void;
}

export function ConsolePanel({ logs }: ConsolePanelProps) {
  const { dir, isRtl, lang, t } = useI18n();

  return (
    <div className="flex h-full flex-col bg-codebg">
      <div className="flex items-center justify-between border-b studio-border bg-elevated/65 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rotate-45 rounded-[2px] bg-cobalt" />
          <span
            className={
              isRtl
                ? 'font-persian text-[11.5px] font-semibold tracking-normal text-inkmuted'
                : 'font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-inkmuted'
            }
          >
            {t.consoleHeader}
          </span>
        </div>
        <span
          dir={isRtl ? undefined : 'ltr'}
          className={`rounded-md border studio-border bg-surface px-1.5 py-0.5 text-[10px] text-inkmuted ${
            isRtl ? 'font-persian' : 'font-mono'
          }`}
        >
          {formatIndex(logs.length, lang)}{' '}
          {logs.length === 1 ? t.consoleLineSingular : t.consoleLinePlural}
        </span>
      </div>

      <div className="studio-scroll flex-1 overflow-y-auto p-2.5 text-xs">
        {logs.length === 0 ? (
          <div
            dir={dir}
            className={`flex h-full min-h-[72px] items-center justify-center text-center text-inkfaint ${
              isRtl ? 'font-persian' : 'font-mono'
            }`}
          >
            {t.noConsoleOutput}
          </div>
        ) : (
          <ul dir="ltr" className="space-y-1 font-mono">
            <AnimatePresence initial={false}>
              {logs.map((entry, idx) => {
                const isWarn = entry.level === 'warn';
                const isError = entry.level === 'error';
                return (
                  <motion.li
                    key={entry.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`flex items-start justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                      isError
                        ? 'border-accent/40 bg-accent/12 text-accent'
                        : isWarn
                          ? 'border-ochre/40 bg-ochre/12 text-ochre'
                          : 'studio-border bg-surface/85 text-ink'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2">
                      <span className="mt-0.5 select-none text-[10px] text-inkfaint">
                        {idx + 1}.
                      </span>
                      {isError ? (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                      ) : isWarn ? (
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ochre" />
                      ) : (
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                      )}
                      <span className="break-all whitespace-pre-wrap">{entry.message}</span>
                    </div>
                    {entry.line !== null && (
                      <span className="shrink-0 text-[10px] text-inkfaint">
                        L{entry.line}
                      </span>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
