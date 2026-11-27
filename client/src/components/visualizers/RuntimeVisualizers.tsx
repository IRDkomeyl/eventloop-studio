import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type {
  ExecutionContextStepState,
  HoistingStepState,
  PromiseStepState,
  ScopeClosureStepState,
} from '../../data/topics/types';
import { useI18n } from '../../context/I18nContext';
import { SourceCodeView } from './SourceCodeView';
import { StudioPanel } from './StudioPanel';

const PANEL_SPRING = { type: 'spring' as const, stiffness: 380, damping: 30 };

export function HoistingVisualizer({ data }: { data: HoistingStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border studio-border bg-surface px-3 py-1 text-xs font-medium text-inkmuted">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          {isFa ? 'فاز فعلی:' : 'Active Phase:'}
          <motion.span
            key={data.phase}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={PANEL_SPRING}
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isFa ? 'font-persian' : 'font-mono'
            } ${
              data.phase === 'creation'
                ? 'bg-accent/15 text-accent'
                : 'bg-cobalt/15 text-cobalt'
            }`}
          >
            {data.phase === 'creation'
              ? isFa
                ? 'فاز آماده‌سازی (Creation)'
                : 'Creation Phase'
              : isFa
                ? 'فاز اجرا (Execution)'
                : 'Execution Phase'}
          </motion.span>
        </span>
      </div>

      <SourceCodeView
        title={isFa ? 'جاوااسکریپت چطور کد رو می‌بینه؟ (بعد از Hoisting)' : 'HOW JS SEES IT (AFTER HOISTING)'}
        code={data.hoistedCode}
        activeLine={data.hoistedActiveLine}
        tone="violet"
      />

      <StudioPanel
        title={isFa ? 'جدول حافظه و منطقه TDZ' : 'MEMORY BINDINGS & TDZ'}
        tone="cyan"
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {data.bindings.map((b) => (
              <motion.div
                key={b.name}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={PANEL_SPRING}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 font-mono text-xs ${
                  b.state === 'tdz'
                    ? 'border-accent/45 bg-accent/12 text-accent'
                    : b.state === 'updated'
                      ? 'border-cobalt/45 bg-cobalt/12 text-cobalt'
                      : 'studio-border bg-elevated/65 text-ink'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="rounded border studio-border bg-surface px-1.5 py-0.5 text-[10px] text-inkmuted">
                    {b.kind}
                  </span>
                  <span className="truncate font-semibold">{b.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {b.state === 'tdz' && <ShieldAlert className="h-3.5 w-3.5 text-accent" />}
                  <span>{b.value}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </StudioPanel>
    </div>
  );
}

export function ExecutionContextVisualizer({ data }: { data: ExecutionContextStepState }) {
  const { lang, pick } = useI18n();
  const isFa = lang === 'fa';

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <StudioPanel
        title={isFa ? 'پشته میزهای کار (EXECUTION CONTEXT)' : 'EXECUTION CONTEXT STACK'}
        tone="amber"
        rightSlot={
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
              data.phase === 'creation'
                ? 'bg-accent/15 text-accent'
                : 'bg-cobalt/15 text-cobalt'
            }`}
          >
            {data.phase === 'creation' ? 'Creation' : 'Execution'}
          </span>
        }
        className="lg:col-span-3"
      >
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {data.stack.map((frame, idx) => (
              <motion.div
                key={frame.id}
                layout
                initial={{ opacity: 0, y: -14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={PANEL_SPRING}
                className={`rounded-xl border p-3.5 ${
                  idx === 0
                    ? 'border-accent/45 bg-accent/10 shadow-accent-ring'
                    : 'studio-border bg-elevated/55'
                }`}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-ink">
                    <Layers className="h-3.5 w-3.5 text-accent" />
                    <span>{frame.name}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-inkmuted">
                    <span className="rounded border studio-border bg-surface px-1.5 py-0.5">
                      this: {frame.thisBinding}
                    </span>
                    <span className="rounded border studio-border bg-surface px-1.5 py-0.5">
                      [[Outer]]: {frame.outerRef}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {frame.variables.map((v) => (
                    <div
                      key={v.name}
                      dir="ltr"
                      className="flex items-center justify-between gap-2 rounded-lg border studio-border bg-surface/85 px-2.5 py-1.5 font-mono text-[11px]"
                    >
                      <span className="truncate text-inkmuted">{v.name}</span>
                      <span className="shrink-0 font-medium text-ink">{v.value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </StudioPanel>

      <StudioPanel
        title={isFa ? 'توی این قدم چه اتفاقی افتاد؟' : 'ENGINE ACTIVITY'}
        tone="cobalt"
        className="lg:col-span-2"
      >
        <ul className="space-y-2">
          {data.activities.map((item, idx) => (
            <motion.li
              key={`${idx}-${item.text.en}`}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05, ...PANEL_SPRING }}
              className="flex items-start gap-2.5 rounded-xl border studio-border bg-elevated/55 px-3 py-2.5 text-xs text-ink"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
              <span>{pick(item.text)}</span>
            </motion.li>
          ))}
        </ul>
      </StudioPanel>
    </div>
  );
}

export function ScopeClosureVisualizer({
  data,
  mode,
}: {
  data: ScopeClosureStepState;
  mode: 'closures' | 'scope-chain';
}) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <StudioPanel
        title={isFa ? 'میز کار (CALL STACK)' : 'CALL STACK'}
        tone="amber"
        className="lg:col-span-2"
      >
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {data.callStack.map((frame, i) => (
              <motion.div
                key={frame.id}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={PANEL_SPRING}
                dir="ltr"
                className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs ${
                  i === 0
                    ? 'border-accent/45 bg-accent/12 text-ink'
                    : 'studio-border bg-elevated/60 text-inkmuted'
                }`}
              >
                <span className="truncate">{frame.name}</span>
                <span className="shrink-0 text-[10px] text-inkfaint">L{frame.line}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </StudioPanel>

      <StudioPanel
        title={
          mode === 'closures'
            ? isFa
              ? 'زنجیره اسکوپ و کیف Closureها'
              : 'SCOPE CHAIN & PRESERVED CLOSURES'
            : isFa
              ? 'نردبون جستجوی اسکوپ (SCOPE CHAIN)'
              : 'SCOPE CHAIN LOOKUP'
        }
        tone="cyan"
        className="lg:col-span-3"
      >
        <div className="space-y-3">
          {data.scopes.map((scope) => (
            <motion.div
              key={scope.id}
              layout
              transition={PANEL_SPRING}
              className={`rounded-xl border p-3 transition-colors ${
                scope.preserved
                  ? 'border-accent/45 bg-accent/10'
                  : scope.found
                    ? 'border-cobalt/50 bg-cobalt/12 shadow-cobalt-ring'
                    : 'studio-border bg-elevated/55'
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-ink">
                  {scope.preserved && <Lock className="h-3.5 w-3.5 text-accent" />}
                  <span>{scope.title}</span>
                </div>
                {scope.lookingUp && (
                  <span
                    dir="ltr"
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                      scope.found
                        ? 'bg-cobalt/20 text-cobalt'
                        : 'border studio-border bg-surface text-inkmuted'
                    }`}
                  >
                    {scope.found ? `✓ Found ${scope.found}` : `Lookup "${scope.lookingUp}" → miss`}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {scope.bindings.map((b) => (
                  <div
                    key={b.name}
                    dir="ltr"
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                      b.highlighted || b.mutated
                        ? 'border-accent/45 bg-surface text-ink shadow-sm'
                        : 'studio-border bg-surface/65 text-inkmuted'
                    }`}
                  >
                    <span>{b.name}</span>
                    <span className="font-semibold text-accent">{b.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </StudioPanel>
    </div>
  );
}

export function PromiseStateVisualizer({ data }: { data: PromiseStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <StudioPanel
        title={isFa ? 'وضعیت و زنجیره PROMISEها' : 'PROMISE STATE MACHINE'}
        tone="cobalt"
        className="lg:col-span-3"
      >
        <div className="flex flex-col gap-2">
          {data.promises.map((p, idx) => (
            <div key={p.id} className="space-y-1.5">
              <motion.div
                layout
                transition={PANEL_SPRING}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 font-mono text-xs ${
                  p.active ? 'ring-1 ring-accent/55' : ''
                } ${
                  p.state === 'fulfilled'
                    ? 'border-cobalt/45 bg-cobalt/12'
                    : p.state === 'rejected'
                      ? 'border-accent/45 bg-accent/12'
                      : 'studio-border bg-elevated/65'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {p.state === 'fulfilled' ? (
                    <Check className="h-3.5 w-3.5 text-cobalt" />
                  ) : p.state === 'rejected' ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-ochre" />
                  )}
                  <span className="font-semibold text-ink">{p.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      p.state === 'fulfilled'
                        ? 'bg-cobalt/20 text-cobalt'
                        : p.state === 'rejected'
                          ? 'bg-accent/20 text-accent'
                          : 'bg-ochre/20 text-ochre'
                    }`}
                  >
                    {p.state}
                  </span>
                  <span className="text-inkmuted">val: {p.value}</span>
                </div>
              </motion.div>
              {idx < data.promises.length - 1 && (
                <div className="flex justify-center text-inkfaint">
                  <ArrowDown className="h-3.5 w-3.5 text-cobalt/70" />
                </div>
              )}
            </div>
          ))}
        </div>
      </StudioPanel>

      <StudioPanel
        title={isFa ? 'صف فوری MICROTASK' : 'MICROTASK QUEUE'}
        tone="cyan"
        className="lg:col-span-2"
      >
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {data.microtasks.length === 0 ? (
              <motion.div
                key="empty-promise-micro"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-dashed studio-border py-6 text-center text-xs text-inkfaint"
              >
                {isFa ? 'صف Microtask الان خالیه' : 'Microtask Queue empty'}
              </motion.div>
            ) : (
              data.microtasks.map((m, i) => (
                <motion.div
                  key={m.id}
                  layout
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={PANEL_SPRING}
                  dir="ltr"
                  className="flex items-center justify-between gap-2 rounded-xl border border-cobalt/40 bg-cobalt/12 px-3 py-2 font-mono text-xs text-ink"
                >
                  <span className="truncate">{m.label}</span>
                  <span className="shrink-0 font-semibold text-cobalt">#{i + 1}</span>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </StudioPanel>
    </div>
  );
}
