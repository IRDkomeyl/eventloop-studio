import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  AlertOctagon,
  Clock,
  Cpu,
  Layers,
  ListOrdered,
  Sparkles,
  Timer,
} from 'lucide-react';
import type { SimulationError, SimulationStep } from '../engine';
import { localizeEngineExplanation, localizeSimulationError } from '../engine/localizeTrace';
import { useI18n } from '../context/I18nContext';
import { formatIndex } from '../utils/formatters';
import { EventLoopGear } from './EventLoopGear';
import { ExplanationBanner, FormattedProse } from './visualizers/StudioPanel';

interface VisualizerBoardProps {
  step: SimulationStep | null;
  error?: SimulationError | null;
  totalSteps: number;
  compactHeader?: boolean;
}

const CARD_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.85,
};

export function VisualizerBoard({
  step,
  error,
  totalSteps,
  compactHeader = false,
}: VisualizerBoardProps) {
  const { isRtl, lang, t } = useI18n();
  const status = step?.eventLoopStatus ?? 'idle';
  const callStack = step?.callStack ?? [];
  const webApis = step?.webApis ?? [];
  const microtaskQueue = step?.microtaskQueue ?? [];
  const macrotaskQueue = step?.macrotaskQueue ?? [];

  const stackTopFirst = [...callStack].reverse();
  const localizedExplanation = step
    ? localizeEngineExplanation(step.explanation, lang)
    : t.playgroundIdleHint;
  const localizedError = error ? localizeSimulationError(error, lang) : null;

  return (
    <div className="studio-scroll flex h-full flex-col gap-3 overflow-y-auto p-3 sm:p-3.5">
      {/* Step Inspector */}
      <div className="studio-surface rounded-2xl p-3.5 shadow-panel-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1 text-start">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-inkmuted">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                {t.stepInspector}
              </span>
              {step ? (
                <span
                  className={`rounded-md border studio-border bg-elevated px-1.5 py-0.5 text-[10px] text-inkmuted ${
                    isRtl ? 'font-persian' : 'font-mono'
                  }`}
                >
                  {formatIndex(step.stepIndex + 1, lang)} / {formatIndex(totalSteps, lang)}
                </span>
              ) : null}
              {step?.activeLine ? (
                <span
                  className={`rounded-md border border-accent/35 bg-accent/12 px-1.5 py-0.5 text-[10px] text-accent ${
                    isRtl ? 'font-persian' : 'font-mono'
                  }`}
                >
                  {t.linePrefix} {formatIndex(step.activeLine, lang)}
                </span>
              ) : step ? (
                <span
                  className={`rounded-md border studio-border bg-elevated px-1.5 py-0.5 text-[10px] text-inkmuted ${
                    isRtl ? 'font-persian' : 'font-mono'
                  }`}
                >
                  {t.eventLoopTick}
                </span>
              ) : null}
            </div>
            {!compactHeader && (
              <ExplanationBanner
                text={localizedExplanation}
                stepKey={step ? step.stepIndex : 'idle'}
              />
            )}
          </div>

          <EventLoopGear
            status={status}
            virtualTimeMs={step?.virtualTimeMs ?? 0}
          />
        </div>

        {localizedError && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-accent/45 bg-accent/12 px-3 py-2.5 text-start text-xs text-ink">
            <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div className="min-w-0">
              <div
                className={`font-semibold text-accent ${
                  lang === 'en' ? 'uppercase tracking-wide' : ''
                }`}
              >
                {localizedError.title}
              </div>
              {lang === 'en' ? (
                <p dir="ltr" className="mt-0.5 font-mono text-[11px] text-inkmuted">
                  {localizedError.message}
                </p>
              ) : (
                <p className="mt-1 text-[11.5px] leading-[1.85] text-inkmuted">
                  <FormattedProse text={localizedError.message} />
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4 Runtime Zones wrapped in LayoutGroup for cross-panel layoutId transitions */}
      <LayoutGroup id="eventloop-board">
        <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2">
          {/* 1. Call Stack (Coral Primary) */}
          <section
            className={`studio-surface flex min-h-[200px] flex-col rounded-2xl transition-[border-color,box-shadow] duration-300 ${
              status === 'executing-sync' && callStack.length > 0
                ? 'border-accent/55 shadow-accent-ring'
                : ''
            }`}
          >
            <header className="flex items-center justify-between border-b studio-border bg-elevated/60 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-accent/35 bg-accent/12 text-accent">
                  <Layers className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 text-start">
                  <h3 className="truncate text-xs font-semibold text-ink">{t.callStackTitle}</h3>
                  <p className="truncate text-[10px] text-inkfaint">{t.callStackSub}</p>
                </div>
              </div>
              <span className="rounded-md border border-accent/30 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] text-accent">
                {callStack.length}
              </span>
            </header>

            <div className="studio-scroll relative flex max-h-[260px] flex-1 flex-col gap-2 overflow-y-auto p-3">
              <AnimatePresence mode="popLayout">
                {stackTopFirst.length === 0 ? (
                  <motion.div
                    key="empty-stack"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-1 items-center justify-center rounded-xl border border-dashed studio-border p-4 text-center text-xs text-inkfaint"
                  >
                    {t.callStackEmpty}
                  </motion.div>
                ) : (
                  stackTopFirst.map((frame, index) => (
                    <motion.div
                      key={frame.id}
                      layoutId={frame.id}
                      initial={{ opacity: 0, y: -12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={CARD_SPRING}
                      dir="ltr"
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 font-mono text-xs ${
                        index === 0
                          ? 'border-accent/55 bg-accent/14 text-ink'
                          : 'studio-border bg-elevated/75 text-inkmuted'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {index === 0 && (
                          <span className="rounded bg-accent/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-accent">
                            Top
                          </span>
                        )}
                        <span className="truncate font-medium">{frame.name}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 text-[10px]">
                        <span className="rounded border studio-border bg-surface px-1.5 py-0.5 text-inkmuted">
                          {frame.kind}
                        </span>
                        <span className="text-inkfaint">L{frame.line}</span>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* 2. Web APIs (Warm Gold) */}
          <section
            className={`studio-surface flex min-h-[200px] flex-col rounded-2xl transition-[border-color,box-shadow] duration-300 ${
              webApis.length > 0 ? 'border-ochre/50 shadow-panel-lift' : ''
            }`}
          >
            <header className="flex items-center justify-between border-b studio-border bg-elevated/60 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-ochre/35 bg-ochre/14 text-ochre">
                  <Timer className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 text-start">
                  <h3 className="truncate text-xs font-semibold text-ink">{t.webApisTitle}</h3>
                  <p className="truncate text-[10px] text-inkfaint">{t.webApisSub}</p>
                </div>
              </div>
              <span className="rounded-md border border-ochre/30 bg-ochre/12 px-1.5 py-0.5 font-mono text-[10px] text-ochre">
                {webApis.length}
              </span>
            </header>

            <div className="studio-scroll relative flex max-h-[260px] flex-1 flex-col gap-2 overflow-y-auto p-3">
              <AnimatePresence mode="popLayout">
                {webApis.length === 0 ? (
                  <motion.div
                    key="empty-webapi"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-1 items-center justify-center rounded-xl border border-dashed studio-border p-4 text-center text-xs text-inkfaint"
                  >
                    {t.webApisEmpty}
                  </motion.div>
                ) : (
                  webApis.map((task) => {
                    const currentTime = step?.virtualTimeMs ?? 0;
                    const remaining = Math.max(0, task.readyAt - currentTime);
                    return (
                      <motion.div
                        key={task.id}
                        layoutId={task.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={CARD_SPRING}
                        dir="ltr"
                        className="flex items-center justify-between gap-2 rounded-xl border border-ochre/40 bg-ochre/12 px-3 py-2 font-mono text-xs text-ink"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-ochre" />
                          <span className="truncate">{task.label}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 text-[10px]">
                          <span className="rounded border border-ochre/35 bg-surface px-1.5 py-0.5 text-ochre">
                            {remaining === 0 ? 'ready' : `${remaining}ms left`}
                          </span>
                          <span className="text-inkfaint">L{task.line}</span>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* 3. Microtask Queue (Royal Cobalt Priority 1) */}
          <section
            className={`studio-surface flex min-h-[195px] flex-col rounded-2xl transition-[border-color,box-shadow] duration-300 ${
              status === 'checking-microtasks' || microtaskQueue.length > 0
                ? 'border-cobalt/55 shadow-cobalt-ring'
                : ''
            }`}
          >
            <header className="flex items-center justify-between border-b studio-border bg-elevated/60 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-cobalt/35 bg-cobalt/12 text-cobalt">
                  <Cpu className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 text-start">
                  <h3 className="truncate text-xs font-semibold text-ink">{t.microtaskTitle}</h3>
                  <p className="truncate text-[10px] text-inkfaint">{t.microtaskSub}</p>
                </div>
              </div>
              <span className="rounded-md border border-cobalt/30 bg-cobalt/10 px-1.5 py-0.5 font-mono text-[10px] text-cobalt">
                {microtaskQueue.length}
              </span>
            </header>

            <div className="studio-scroll relative flex max-h-[260px] flex-1 flex-col gap-2 overflow-y-auto p-3">
              <AnimatePresence mode="popLayout">
                {microtaskQueue.length === 0 ? (
                  <motion.div
                    key="empty-micro"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-1 items-center justify-center rounded-xl border border-dashed studio-border p-4 text-center text-xs text-inkfaint"
                  >
                    {t.microtaskEmpty}
                  </motion.div>
                ) : (
                  microtaskQueue.map((task, idx) => (
                    <motion.div
                      key={task.id}
                      layoutId={task.id}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={CARD_SPRING}
                      dir="ltr"
                      className="flex items-center justify-between gap-2 rounded-xl border border-cobalt/40 bg-cobalt/12 px-3 py-2 font-mono text-xs text-ink"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="rounded bg-cobalt/22 px-1.5 py-0.5 text-[9px] font-bold text-cobalt">
                          {idx === 0 ? 'NEXT' : `#${idx + 1}`}
                        </span>
                        <span className="truncate">{task.label}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 text-[10px]">
                        <span className="rounded border border-cobalt/30 bg-surface px-1.5 py-0.5 text-cobalt">
                          {task.source}
                        </span>
                        <span className="text-inkfaint">L{task.line}</span>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* 4. Callback / Macrotask Queue (Ink & Gold Structural) */}
          <section
            className={`studio-surface flex min-h-[195px] flex-col rounded-2xl transition-[border-color,box-shadow] duration-300 ${
              status === 'popping-macrotask' || macrotaskQueue.length > 0
                ? 'border-ochre/45 shadow-panel-lift'
                : ''
            }`}
          >
            <header className="flex items-center justify-between border-b studio-border bg-elevated/60 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border studio-border bg-surface text-inkmuted">
                  <ListOrdered className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 text-start">
                  <h3 className="truncate text-xs font-semibold text-ink">{t.macrotaskTitle}</h3>
                  <p className="truncate text-[10px] text-inkfaint">{t.macrotaskSub}</p>
                </div>
              </div>
              <span className="rounded-md border studio-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-inkmuted">
                {macrotaskQueue.length}
              </span>
            </header>

            <div className="studio-scroll relative flex max-h-[260px] flex-1 flex-col gap-2 overflow-y-auto p-3">
              <AnimatePresence mode="popLayout">
                {macrotaskQueue.length === 0 ? (
                  <motion.div
                    key="empty-macro"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-1 items-center justify-center rounded-xl border border-dashed studio-border p-4 text-center text-xs text-inkfaint"
                  >
                    {t.macrotaskEmpty}
                  </motion.div>
                ) : (
                  macrotaskQueue.map((task, idx) => (
                    <motion.div
                      key={task.id}
                      layoutId={task.id}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={CARD_SPRING}
                      dir="ltr"
                      className="flex items-center justify-between gap-2 rounded-xl border studio-border bg-elevated/85 px-3 py-2 font-mono text-xs text-ink"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="rounded bg-surface px-1.5 py-0.5 text-[9px] font-bold text-ochre">
                          {idx === 0 ? 'NEXT' : `#${idx + 1}`}
                        </span>
                        <span className="truncate">{task.label}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 text-[10px]">
                        <span className="rounded border studio-border bg-surface px-1.5 py-0.5 text-inkmuted">
                          {task.source}
                        </span>
                        <span className="text-inkfaint">L{task.line}</span>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      </LayoutGroup>
    </div>
  );
}
