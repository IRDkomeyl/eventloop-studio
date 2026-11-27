import { motion } from 'framer-motion';
import type { EventLoopStatus } from '../engine';
import { useI18n } from '../context/I18nContext';

interface EventLoopGearProps {
  status: EventLoopStatus;
  virtualTimeMs: number;
}

const STATUS_STYLE: Record<
  EventLoopStatus,
  {
    ringColor: string;
    badgeClasses: string;
    spinDuration: number;
  }
> = {
  'executing-sync': {
    ringColor: 'rgb(var(--accent-primary))',
    badgeClasses: 'border-accent/40 bg-accent/12 text-accent',
    spinDuration: 3.4,
  },
  'checking-microtasks': {
    ringColor: 'rgb(var(--accent-secondary))',
    badgeClasses: 'border-cobalt/40 bg-cobalt/12 text-cobalt',
    spinDuration: 1.4,
  },
  'popping-macrotask': {
    ringColor: 'rgb(var(--accent-ochre))',
    badgeClasses: 'border-ochre/40 bg-ochre/14 text-ochre',
    spinDuration: 2.0,
  },
  idle: {
    ringColor: 'rgb(var(--accent-secondary))',
    badgeClasses: 'studio-border bg-surface text-inkmuted',
    spinDuration: 0,
  },
};

export function EventLoopGear({ status, virtualTimeMs }: EventLoopGearProps) {
  const { isRtl, t } = useI18n();
  const meta = STATUS_STYLE[status];
  const copy = t.eventLoopPhases[status];
  const isSpinning = meta.spinDuration > 0;

  return (
    <div className="flex items-center gap-3 rounded-xl border studio-border bg-elevated/75 px-3 py-2">
      {/* Dual-Ring Chronometric Escapement Dial */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
        <svg viewBox="0 0 44 44" className="h-10 w-10" aria-hidden="true">
          {/* Outer precision tick bezel */}
          <circle
            cx="22"
            cy="22"
            r="19"
            fill="none"
            stroke="currentColor"
            className="text-inkfaint/20"
            strokeWidth="1.5"
            strokeDasharray="1.5 4.2"
          />
          <circle
            cx="22"
            cy="22"
            r="14.5"
            fill="none"
            stroke="currentColor"
            className="text-inkfaint/18"
            strokeWidth="2.2"
          />
        </svg>

        <motion.svg
          viewBox="0 0 44 44"
          className="absolute inset-0 h-10 w-10"
          animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
          transition={
            isSpinning
              ? { repeat: Infinity, duration: meta.spinDuration, ease: 'linear' }
              : { type: 'spring', stiffness: 200, damping: 24 }
          }
          aria-hidden="true"
        >
          <circle
            cx="22"
            cy="22"
            r="14.5"
            fill="none"
            stroke={meta.ringColor}
            strokeWidth="2.4"
            strokeDasharray="24 68"
            strokeLinecap="round"
          />
          <circle cx="22" cy="7.5" r="2.3" fill={meta.ringColor} />
        </motion.svg>

        <motion.div
          animate={
            isSpinning ? { scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] } : { scale: 1, opacity: 0.7 }
          }
          transition={isSpinning ? { repeat: Infinity, duration: 1.4, ease: 'easeInOut' } : undefined}
          className="absolute h-2 w-2 rotate-45 rounded-[2px]"
          style={{ backgroundColor: meta.ringColor }}
        />
      </div>

      <div className="min-w-0 text-start">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
              isRtl ? 'font-persian' : 'font-mono'
            } ${meta.badgeClasses}`}
          >
            {copy.label}
          </span>
          <span dir="ltr" className="font-mono text-[10px] text-inkfaint">
            t = {virtualTimeMs}ms
          </span>
        </div>
        <p className="mt-0.5 truncate text-[11px] text-inkmuted">{copy.detail}</p>
      </div>
    </div>
  );
}
