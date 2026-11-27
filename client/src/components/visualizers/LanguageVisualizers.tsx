import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Box,
  Cpu,
  GitBranch,
  Link2,
  MousePointerClick,
  Package,
  Radio,
  Timer,
  Trash2,
} from 'lucide-react';
import type {
  CoercionStepState,
  DebounceThrottleStepState,
  DomEventStepState,
  GeneratorStepState,
  MemoryModelStepState,
  ModuleGraphStepState,
  PatternFlowStepState,
  PrototypeStepState,
  ThisBindingStepState,
} from '../../data/topics/types';
import { useI18n } from '../../context/I18nContext';
import { StudioPanel } from './StudioPanel';

const FLOW_SPRING = { type: 'spring' as const, stiffness: 380, damping: 30 };

export function ThisBindingVisualizer({ data }: { data: ThisBindingStepState }) {
  const { lang, pick } = useI18n();
  const isFa = lang === 'fa';

  return (
    <StudioPanel
      title={isFa ? 'اینجا THIS به کی وصل میشه؟' : 'CALL-SITE THIS BINDING'}
      tone="amber"
      rightSlot={
        <span className="rounded-full border border-accent/35 bg-accent/12 px-2.5 py-0.5 text-[11px] font-medium text-accent">
          {pick(data.ruleLabel)}
        </span>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border studio-border bg-elevated/65 px-3.5 py-2.5 font-mono text-xs">
        <span className="text-inkmuted">{isFa ? 'نحوه صدا زدن:' : 'Call-site:'}</span>
        <code dir="ltr" className="font-semibold text-accent">
          {data.callSite}
        </code>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {data.objects.map((obj) => (
          <motion.div
            key={obj.id}
            layout
            animate={{ scale: obj.isTarget ? 1.02 : 0.98 }}
            transition={FLOW_SPRING}
            className={`rounded-xl border p-3 font-mono text-xs transition-all ${
              obj.isTarget
                ? 'border-cobalt/55 bg-cobalt/12 shadow-cobalt-ring'
                : 'studio-border bg-elevated/45 opacity-65'
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="truncate font-semibold text-ink">{obj.title}</span>
              {obj.isTarget && (
                <span className="shrink-0 rounded-full bg-cobalt/20 px-2 py-0.5 text-[10px] font-semibold text-cobalt">
                  ← this
                </span>
              )}
            </div>
            {obj.props.map((p) => (
              <div key={p.key} className="flex justify-between gap-2 text-[11px] text-inkmuted">
                <span>{p.key}:</span>
                <span className="text-ink">{p.value}</span>
              </div>
            ))}
          </motion.div>
        ))}
      </div>
    </StudioPanel>
  );
}

export function TypeCoercionVisualizer({ data }: { data: CoercionStepState }) {
  const { lang, pick } = useI18n();
  const isFa = lang === 'fa';

  return (
    <StudioPanel title={isFa ? 'مسیر تبدیل نوع پشت صحنه' : 'TYPE COERCION PIPELINE'} tone="cyan">
      <div
        dir="ltr"
        className="mb-4 flex flex-wrap items-center justify-center gap-3 rounded-xl border studio-border bg-elevated/65 p-4 font-mono"
      >
        <div className="rounded-xl border studio-border bg-surface px-3 py-2 text-center">
          <div className="text-sm font-semibold text-ink">{data.leftExpr}</div>
          <div className="text-[10px] text-cobalt">{data.leftType}</div>
        </div>
        <span className="rounded-lg border border-accent/35 bg-accent/12 px-2.5 py-1 text-sm font-bold text-accent">
          {data.operator}
        </span>
        {data.rightExpr && (
          <div className="rounded-xl border studio-border bg-surface px-3 py-2 text-center">
            <div className="text-sm font-semibold text-ink">{data.rightExpr}</div>
            <div className="text-[10px] text-ochre">{data.rightType}</div>
          </div>
        )}
        {data.result && (
          <>
            <ArrowRight className="h-4 w-4 text-inkmuted" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={FLOW_SPRING}
              className="rounded-xl border border-cobalt/45 bg-cobalt/14 px-3 py-2 text-sm font-bold text-cobalt"
            >
              {data.result}
            </motion.div>
          </>
        )}
      </div>

      <div className="space-y-2">
        {data.pipeline.map((step, idx) => (
          <motion.div
            key={`${idx}-${step.stage}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04, ...FLOW_SPRING }}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border studio-border bg-elevated/45 px-3.5 py-2 text-xs"
          >
            <div dir="ltr" className="flex flex-wrap items-center gap-2 font-mono">
              <span className="rounded border studio-border bg-surface px-1.5 py-0.5 text-[10px] text-inkmuted">
                {step.stage}
              </span>
              <span className="text-inkmuted">{step.from}</span>
              <ArrowRight className="h-3 w-3 text-accent" />
              <span className="font-semibold text-accent">{step.to}</span>
            </div>
            <span className="text-inkmuted">{pick(step.note)}</span>
          </motion.div>
        ))}
      </div>
    </StudioPanel>
  );
}

export function PatternFlowVisualizer({ data }: { data: PatternFlowStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <StudioPanel
      title={
        data.mode === 'destructuring'
          ? isFa
            ? 'چطور داده‌ها بیرون کشیده میشن؟'
            : 'DESTRUCTURING BINDING FLOW'
          : isFa
            ? 'مسیر پخش و جمع کردن با ...'
            : 'SPREAD & REST DATA FLOW'
      }
      tone="violet"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-inkmuted">
            {data.sourceLabel}
          </div>
          {data.sourceItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              transition={FLOW_SPRING}
              dir="ltr"
              className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs ${
                item.state === 'active'
                  ? 'border-accent/45 bg-accent/12 text-ink'
                  : item.state === 'defaulted'
                    ? 'border-ochre/45 bg-ochre/12 text-ink'
                    : 'studio-border bg-elevated/55 text-inkmuted'
              }`}
            >
              <span>{item.label}</span>
              <span className="font-semibold">{item.value}</span>
            </motion.div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-inkmuted">
            {isFa ? 'متغیرهای مقصد' : 'Target Bindings'}
          </div>
          <AnimatePresence mode="popLayout">
            {data.targetItems.map((t) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={FLOW_SPRING}
                dir="ltr"
                className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs ${
                  t.justBound
                    ? 'border-cobalt/50 bg-cobalt/14 text-cobalt'
                    : 'studio-border bg-elevated/55 text-ink'
                }`}
              >
                <span className="font-semibold">{t.name}</span>
                <span>{t.value}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </StudioPanel>
  );
}

export function PrototypeChainVisualizer({ data }: { data: PrototypeStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <StudioPanel
      title={isFa ? 'زنجیره خانوادگی پروتوتایپ (PROTOTYPE CHAIN)' : 'PROTOTYPE CHAIN'}
      tone="violet"
      rightSlot={
        data.lookupProp ? (
          <span
            dir="ltr"
            className="rounded-full border border-accent/40 bg-accent/12 px-2.5 py-0.5 font-mono text-[11px] text-accent"
          >
            lookup: .{data.lookupProp}
          </span>
        ) : null
      }
    >
      <div className="space-y-2">
        {data.chain.map((node, idx) => (
          <div key={node.id} className="space-y-2">
            <motion.div
              layout
              transition={FLOW_SPRING}
              dir="ltr"
              className={`rounded-xl border p-3.5 font-mono text-xs transition-all ${
                node.foundProp
                  ? 'border-cobalt/55 bg-cobalt/12 shadow-cobalt-ring'
                  : node.checking
                    ? 'border-accent/50 bg-accent/10'
                    : 'studio-border bg-elevated/55'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-semibold text-accent">{node.name}</span>
                {node.foundProp && (
                  <span className="rounded-full bg-cobalt/20 px-2 py-0.5 text-[10px] font-semibold text-cobalt">
                    ✓ Match
                  </span>
                )}
              </div>
              {node.props.length === 0 ? (
                <div className="text-[11px] italic text-inkfaint">{'{ } (no own properties yet)'}</div>
              ) : (
                <div className="space-y-1">
                  {node.props.map((p) => (
                    <div
                      key={p.key}
                      className={`flex items-center justify-between rounded-lg px-2 py-1 ${
                        p.isActive
                          ? 'bg-cobalt/15 font-semibold text-cobalt'
                          : p.isShadowed
                            ? 'text-inkfaint line-through'
                            : 'text-inkmuted'
                      }`}
                    >
                      <span>{p.key}</span>
                      <span>{p.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            {idx < data.chain.length - 1 && (
              <motion.div
                animate={{ y: [0, 2, 0] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                className="flex items-center justify-center gap-1.5 font-mono text-[10px] text-inkfaint"
              >
                <ArrowDown className="h-3.5 w-3.5 text-accent" />
                <span>[[Prototype]] / __proto__</span>
              </motion.div>
            )}
          </div>
        ))}
        <div className="flex items-center justify-center gap-1.5 pt-1 font-mono text-[10px] text-inkfaint">
          <ArrowDown className="h-3 w-3" />
          <span>null (end of chain)</span>
        </div>
      </div>
    </StudioPanel>
  );
}

export function MemoryModelVisualizer({ data }: { data: MemoryModelStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <StudioPanel title={isFa ? 'پشته سریع (STACK)' : 'STACK'} tone="amber">
        <div className="space-y-2.5">
          {data.stackFrames.map((frame) => (
            <motion.div
              key={frame.id}
              layout
              transition={FLOW_SPRING}
              dir="ltr"
              className={`rounded-xl border p-3 font-mono text-xs ${
                frame.active ? 'border-accent/45 bg-accent/10' : 'studio-border bg-elevated/55'
              }`}
            >
              <div className="mb-2 font-semibold text-accent">{frame.frameName}</div>
              <div className="space-y-1.5">
                {frame.slots.map((s) => (
                  <div
                    key={s.name}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                      s.changed
                        ? 'border-accent/50 bg-surface text-ink'
                        : 'studio-border bg-surface/75 text-inkmuted'
                    }`}
                  >
                    <span>{s.name}</span>
                    <span className="flex items-center gap-1.5 font-semibold text-ink">
                      {s.pointsTo && <Link2 className="h-3 w-3 text-cobalt" />}
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </StudioPanel>

      <StudioPanel title={isFa ? 'انبار پویا (HEAP)' : 'HEAP'} tone="cyan">
        {data.heapObjects.length === 0 ? (
          <div className="rounded-xl border border-dashed studio-border py-10 text-center text-xs text-inkfaint">
            {isFa ? 'هنوز آبجکتی توی Heap ساخته نشده' : 'No objects allocated in Heap yet'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.heapObjects.map((obj) => (
              <motion.div
                key={obj.id}
                layout
                transition={FLOW_SPRING}
                dir="ltr"
                className={`rounded-xl border p-3 font-mono text-xs transition-all ${
                  obj.gcStatus === 'swept'
                    ? 'border-dashed border-accent/35 bg-accent/5 opacity-45'
                    : obj.gcStatus === 'unreachable'
                      ? 'border-accent/45 bg-accent/12'
                      : obj.highlighted || obj.gcStatus === 'root' || obj.gcStatus === 'reachable'
                        ? 'border-cobalt/50 bg-cobalt/12'
                        : 'studio-border bg-elevated/55'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold text-cobalt">
                    <Box className="h-3.5 w-3.5" />
                    {obj.label}
                  </span>
                  {obj.gcStatus && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        obj.gcStatus === 'swept' || obj.gcStatus === 'unreachable'
                          ? 'bg-accent/20 text-accent'
                          : 'bg-cobalt/20 text-cobalt'
                      }`}
                    >
                      {obj.gcStatus === 'swept' && <Trash2 className="h-3 w-3" />}
                      {obj.gcStatus}
                    </span>
                  )}
                </div>
                {obj.entries.map((entry) => (
                  <div
                    key={entry.key}
                    className={`flex justify-between rounded px-2 py-1 text-[11px] ${
                      entry.changed ? 'bg-accent/15 font-semibold text-ink' : 'text-inkmuted'
                    }`}
                  >
                    <span>{entry.key}:</span>
                    <span className="text-ink">{entry.value}</span>
                  </div>
                ))}
              </motion.div>
            ))}
          </div>
        )}
      </StudioPanel>
    </div>
  );
}

export function GeneratorStateVisualizer({ data }: { data: GeneratorStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <StudioPanel
      title={isFa ? 'ماشین وضعیت ژنراتور (GENERATOR)' : 'GENERATOR COROUTINE STATE'}
      tone="cyan"
      rightSlot={
        <motion.span
          key={data.status}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-full border border-cobalt/40 bg-cobalt/12 px-2.5 py-0.5 font-mono text-[11px] text-cobalt"
        >
          {data.status}
        </motion.span>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border studio-border bg-elevated/55 p-3 font-mono text-xs">
          <div className="mb-1 text-[10px] uppercase text-inkfaint">
            {isFa ? 'فراخوانی از بیرون' : 'Caller Invocation'}
          </div>
          <div dir="ltr" className="font-semibold text-accent">
            {data.callerCall}
          </div>
          {data.injectedArg && (
            <div dir="ltr" className="mt-2 rounded border border-cobalt/30 bg-cobalt/12 px-2 py-1 text-[11px] text-cobalt">
              injected: {data.injectedArg}
            </div>
          )}
        </div>

        <div className="rounded-xl border studio-border bg-elevated/55 p-3 font-mono text-xs">
          <div className="mb-1 text-[10px] uppercase text-inkfaint">
            {isFa ? 'خروجی Iterator' : 'Iterator Return'}
          </div>
          <div dir="ltr" className="font-semibold text-cobalt">
            {data.lastReturn}
          </div>
          <div dir="ltr" className="mt-1 text-[11px] text-inkmuted">
            yielded: {data.yieldedValue}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {data.localState.map((v) => (
          <div
            key={v.name}
            dir="ltr"
            className="flex items-center gap-2 rounded-lg border studio-border bg-surface px-3 py-1.5 font-mono text-xs"
          >
            <Cpu className="h-3.5 w-3.5 text-cobalt" />
            <span className="text-inkmuted">{v.name}:</span>
            <span className="font-semibold text-ink">{v.value}</span>
          </div>
        ))}
      </div>
    </StudioPanel>
  );
}

export function DomEventFlowVisualizer({ data }: { data: DomEventStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <StudioPanel
      title={isFa ? 'مسیر انتشار کلیک در DOM' : 'DOM EVENT PROPAGATION'}
      tone="cobalt"
      rightSlot={
        <span className="rounded-full border border-cobalt/40 bg-cobalt/12 px-2.5 py-0.5 font-mono text-[11px] uppercase text-cobalt">
          {data.phase}
        </span>
      }
    >
      <div className="space-y-2 overflow-x-auto">
        {data.nodes.map((node, i) => (
          <div key={node.id} style={{ paddingInlineStart: `${Math.min(i * 14, 48)}px` }}>
            <motion.div
              layout
              transition={FLOW_SPRING}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 font-mono text-xs ${
                node.fired
                  ? 'border-cobalt/55 bg-cobalt/15 text-cobalt'
                  : node.active
                    ? 'border-accent/50 bg-accent/12 text-ink'
                    : 'studio-border bg-elevated/45 text-inkmuted'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span className="font-semibold">&lt;{node.tag}&gt;</span>
                <span className="truncate text-[11px] opacity-80">{node.label}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 text-[10px]">
                {node.hasBubbleListener && (
                  <span className="rounded border studio-border bg-surface px-1.5 py-0.5 text-inkmuted">
                    listener
                  </span>
                )}
                {node.fired && (
                  <span className="rounded bg-cobalt/25 px-1.5 py-0.5 font-semibold text-cobalt">
                    ✓ Fired
                  </span>
                )}
              </div>
            </motion.div>
          </div>
        ))}
      </div>
    </StudioPanel>
  );
}

export function ModuleGraphVisualizer({ data }: { data: ModuleGraphStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';

  return (
    <StudioPanel
      title={isFa ? 'گراف ارتباط ماژول‌های ES' : 'ES MODULE DEPENDENCY GRAPH'}
      tone="cyan"
      rightSlot={
        <span className="rounded-full border border-cobalt/40 bg-cobalt/12 px-2.5 py-0.5 font-mono text-[11px] uppercase text-cobalt">
          phase: {data.phase}
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {data.modules.map((mod) => (
          <motion.div
            key={mod.id}
            layout
            transition={FLOW_SPRING}
            dir="ltr"
            className="rounded-xl border studio-border bg-elevated/55 p-3 font-mono text-xs"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <Package className="h-3.5 w-3.5 text-accent" />
                {mod.filename}
              </span>
              <span className="rounded border studio-border bg-surface px-1.5 py-0.5 text-[10px] text-inkmuted">
                {mod.status}
              </span>
            </div>

            {mod.exports.length > 0 && (
              <div className="mb-2 space-y-1">
                <div className="text-[10px] uppercase text-inkfaint">Exports</div>
                {mod.exports.map((ex) => (
                  <div
                    key={ex.name}
                    className={`flex justify-between rounded px-2 py-1 ${
                      ex.updated ? 'bg-cobalt/15 text-cobalt' : 'bg-surface/75'
                    }`}
                  >
                    <span>{ex.name}</span>
                    <span className="font-semibold">{ex.value}</span>
                  </div>
                ))}
              </div>
            )}

            {mod.imports.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] uppercase text-inkfaint">Imports</div>
                {mod.imports.map((im) => (
                  <div key={im.name} className="flex justify-between rounded bg-surface/75 px-2 py-1">
                    <span>
                      {im.name} <span className="text-inkfaint">← {im.from}</span>
                    </span>
                    <span className="text-accent">{im.resolvedValue}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
      {data.activeEdge && (
        <div
          dir="ltr"
          className="mt-3 flex items-center justify-center gap-2 font-mono text-[11px] text-inkmuted"
        >
          <GitBranch className="h-3.5 w-3.5 text-cobalt" />
          <span>
            {data.activeEdge.from} → {data.activeEdge.to} ({data.activeEdge.label})
          </span>
        </div>
      )}
    </StudioPanel>
  );
}

export function DebounceThrottleVisualizer({ data }: { data: DebounceThrottleStepState }) {
  const { lang } = useI18n();
  const isFa = lang === 'fa';
  const maxTime = 600;
  const playheadPercent = Math.min(96, (data.currentTimeMs / maxTime) * 100);

  return (
    <StudioPanel
      title={
        data.mode === 'debounce'
          ? isFa
            ? 'خط زمان DEBOUNCE'
            : 'DEBOUNCE EVENT TIMELINE'
          : isFa
            ? 'خط زمان THROTTLE'
            : 'THROTTLE EVENT TIMELINE'
      }
      tone="amber"
      rightSlot={
        <span dir="ltr" className="font-mono text-[11px] text-inkmuted">
          t = {data.currentTimeMs}ms · window {data.windowMs}ms
        </span>
      }
    >
      <div className="space-y-4">
        <div dir="ltr" className="rounded-xl border studio-border bg-elevated/55 p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-inkmuted">
            <span className="flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 text-accent" />
              Raw User Events
            </span>
            <span>Dropped: {data.suppressedCount}</span>
          </div>
          <div className="relative h-9 rounded-lg border studio-border bg-surface/90">
            <motion.div
              animate={{ left: `${playheadPercent}%` }}
              transition={FLOW_SPRING}
              className="pointer-events-none absolute inset-y-0 w-px bg-accent/50"
            />
            {data.rawEvents.map((ev) => (
              <motion.div
                key={ev.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={FLOW_SPRING}
                style={{ left: `${Math.min(92, Math.max(6, (ev.timeMs / maxTime) * 100))}%` }}
                className="absolute top-1.5 flex -translate-x-1/2 flex-col items-center"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                <span className="mt-0.5 font-mono text-[9px] text-inkmuted">{ev.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div dir="ltr" className="rounded-xl border studio-border bg-elevated/55 p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-inkmuted">
            <span className="flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5 text-cobalt" />
              Executed Handler Calls
            </span>
            <span>Timer remaining: {data.timerRemainingMs}ms</span>
          </div>
          <div className="relative h-9 rounded-lg border studio-border bg-surface/90">
            <motion.div
              animate={{ left: `${playheadPercent}%` }}
              transition={FLOW_SPRING}
              className="pointer-events-none absolute inset-y-0 w-px bg-cobalt/50"
            />
            {data.executedEvents.map((ev) => (
              <motion.div
                key={ev.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={FLOW_SPRING}
                style={{ left: `${Math.min(90, Math.max(8, (ev.timeMs / maxTime) * 100))}%` }}
                className="absolute top-1.5 flex -translate-x-1/2 flex-col items-center"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-cobalt" />
                <span className="mt-0.5 whitespace-nowrap font-mono text-[9px] font-semibold text-cobalt">
                  {ev.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </StudioPanel>
  );
}
