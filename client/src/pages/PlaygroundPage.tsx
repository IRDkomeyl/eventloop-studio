import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Code2, Eye, FileCode, GitFork, Loader2, X } from 'lucide-react';
import type { SimulationResult, SimulationStep } from '../engine';
import type { SnippetDTO } from '../services/api';
import { useI18n } from '../context/I18nContext';
import { ConsolePanel } from '../components/ConsolePanel';
import { Controls } from '../components/Controls';
import { Editor } from '../components/Editor';
import { PlainIntroMark } from '../components/StudioLogos';
import { VisualizerBoard } from '../components/VisualizerBoard';
import { formatIndex } from '../utils/formatters';

interface PlaygroundPageProps {
  code: string;
  onChangeCode: (nextCode: string) => void;
  simulation: SimulationResult | null;
  currentStepIndex: number;
  isDirty: boolean;
  isPlaying: boolean;
  speedMs: number;
  activeSnippet: SnippetDTO | null;
  snippetLoading: boolean;
  snippetError: string | null;
  onBuildAndRun: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onSeekStep: (index: number) => void;
  onChangeSpeed: (ms: number) => void;
  onOpenFork: () => void;
}

export function PlaygroundPage({
  code,
  onChangeCode,
  simulation,
  currentStepIndex,
  isDirty,
  isPlaying,
  speedMs,
  activeSnippet,
  snippetLoading,
  snippetError,
  onBuildAndRun,
  onStepBack,
  onStepForward,
  onTogglePlay,
  onReset,
  onSeekStep,
  onChangeSpeed,
  onOpenFork,
}: PlaygroundPageProps) {
  const { isRtl, lang, t } = useI18n();
  const [showAstModal, setShowAstModal] = useState(false);

  useEffect(() => {
    if (!showAstModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowAstModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAstModal]);

  const steps = simulation?.steps ?? [];
  const hasTrace = steps.length > 0;
  const activeStep: SimulationStep | null = hasTrace
    ? steps[Math.min(currentStepIndex, steps.length - 1)]
    : null;

  return (
    <div className="studio-ambient mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-[1600px] flex-col lg:h-[calc(100vh-3.5rem)] lg:flex-row">
      {/* Start Panel: Guide + Editor + Controls + Console */}
      <div className="flex min-h-[500px] w-full min-w-0 flex-col border-b studio-border lg:h-full lg:w-[45%] lg:border-b-0 lg:border-e">
        <div className="flex items-start gap-2.5 border-b studio-border bg-surface/80 px-3.5 py-2.5 text-start">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-cobalt/35 bg-cobalt/12 text-cobalt">
            <PlainIntroMark className="h-3.5 w-3.5" />
          </span>
          <p className="text-[11px] leading-[1.85] text-inkmuted rtl:leading-[2]">
            <strong className="text-ink">{t.sandboxGuideTitle}: </strong>
            {t.sandboxGuideBody}
          </p>
        </div>

        {snippetLoading && (
          <div className="flex items-center gap-2 border-b studio-border bg-elevated/60 px-3.5 py-2 text-xs text-inkmuted">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
            <span>{t.loadingSnippet}</span>
          </div>
        )}

        {snippetError && (
          <div className="border-b border-accent/35 bg-accent/12 px-3.5 py-2 text-xs text-accent">
            {snippetError}
          </div>
        )}

        {activeSnippet && !snippetLoading && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b studio-border bg-elevated/70 px-3.5 py-2">
            <div className="min-w-0 text-start">
              <div className="flex items-center gap-2">
                <span className="truncate text-xs font-semibold text-ink">
                  {activeSnippet.title}
                </span>
                <span
                  dir="ltr"
                  className="shrink-0 rounded-md border studio-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-inkmuted"
                >
                  /s/{activeSnippet.slug}
                </span>
              </div>
              <p className="text-[11px] text-inkfaint">
                {t.authorPrefix} {activeSnippet.authorName} ·{' '}
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {formatIndex(activeSnippet.views, lang)}
                </span>{' '}
                ·{' '}
                <span className="inline-flex items-center gap-1">
                  <GitFork className="h-3 w-3" /> {formatIndex(activeSnippet.forksCount, lang)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenFork}
              className="inline-flex items-center gap-1 rounded-full border border-cobalt/40 bg-cobalt/14 px-3 py-1 text-[11px] font-medium text-cobalt transition hover:bg-cobalt/25"
            >
              <GitFork className="h-3 w-3" />
              <span>{t.forkSnippet}</span>
            </button>
          </div>
        )}

        {/* Editor Header */}
        <div className="flex items-center justify-between border-b studio-border bg-elevated/65 px-3.5 py-2">
          <div className="flex items-center gap-2">
            <FileCode className="h-3.5 w-3.5 text-accent" />
            <span dir="ltr" className="font-mono text-xs text-ink">
              playground.js
            </span>
            {isDirty && (
              <span className="rounded-full border border-ochre/40 bg-ochre/12 px-2 py-0.5 text-[10px] text-ochre">
                {t.modifiedBadge}
              </span>
            )}
          </div>

          {simulation?.instrumentedCode && (
            <button
              type="button"
              onClick={() => setShowAstModal(true)}
              className={`inline-flex items-center gap-1 rounded-full border studio-border bg-surface px-2.5 py-0.5 text-[10px] text-inkmuted transition hover:border-accent/40 hover:text-ink ${
                isRtl ? '' : 'font-mono'
              }`}
            >
              <Code2 className="h-3 w-3" />
              <span>{t.viewAst}</span>
            </button>
          )}
        </div>

        {/* CodeMirror Editor */}
        <div className="min-h-[220px] flex-1 overflow-hidden">
          <Editor
            value={code}
            onChange={onChangeCode}
            activeLine={activeStep?.activeLine ?? null}
            errorLine={simulation?.error?.line ?? null}
            height="100%"
          />
        </div>

        {/* Playback Controls */}
        <Controls
          hasTrace={hasTrace}
          isDirty={isDirty}
          isPlaying={isPlaying}
          currentStepIndex={currentStepIndex}
          totalSteps={steps.length}
          speedMs={speedMs}
          onBuildAndRun={onBuildAndRun}
          onStepBack={onStepBack}
          onStepForward={onStepForward}
          onTogglePlay={onTogglePlay}
          onReset={onReset}
          onSeekStep={onSeekStep}
          onChangeSpeed={onChangeSpeed}
        />

        {/* Console Output */}
        <div className="h-44 shrink-0 overflow-hidden lg:h-48">
          <ConsolePanel logs={activeStep?.consoleLogs ?? []} />
        </div>
      </div>

      {/* End Panel: Visual Architecture Board */}
      <div className="min-w-0 flex-1 overflow-hidden lg:h-full">
        <VisualizerBoard
          step={activeStep}
          error={simulation?.error ?? null}
          totalSteps={steps.length}
        />
      </div>

      {/* Instrumented AST Inspection Modal */}
      <AnimatePresence>
        {showAstModal && simulation?.instrumentedCode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAstModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="studio-surface-solid flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-panel-lift"
            >
              <div className="flex items-center justify-between border-b studio-border px-4 py-3 text-start">
                <div>
                  <h3 className="text-sm font-semibold text-ink">{t.astModalTitle}</h3>
                  <p className="text-[11px] text-inkmuted">{t.astModalDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAstModal(false)}
                  className="rounded-lg p-1 text-inkmuted hover:bg-elevated hover:text-ink"
                  aria-label={t.closeAstAria}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div dir="ltr" className="studio-scroll flex-1 overflow-y-auto p-4 text-left">
                <pre className="studio-scroll overflow-x-auto rounded-xl border studio-border bg-codebg p-3 font-mono text-xs leading-relaxed text-ink">
                  {simulation.instrumentedCode}
                </pre>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
