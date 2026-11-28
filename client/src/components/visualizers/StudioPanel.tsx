import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '../../context/I18nContext';

type DotTone = 'amber' | 'cyan' | 'cobalt' | 'violet' | 'emerald' | 'rose' | 'slate';

/* Unified 3-color semantic mapping: Coral (accent), Cobalt (cobalt), Gold (ochre) */
const DOT_COLORS: Record<DotTone, string> = {
  amber: 'bg-accent',
  cyan: 'bg-cobalt',
  cobalt: 'bg-cobalt',
  violet: 'bg-ochre',
  emerald: 'bg-cobalt',
  rose: 'bg-accent',
  slate: 'bg-inkfaint',
};

interface StudioPanelProps {
  title: string;
  tone?: DotTone;
  rightSlot?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function StudioPanel({
  title,
  tone = 'cyan',
  rightSlot,
  children,
  className = '',
  bodyClassName = 'p-4',
}: StudioPanelProps) {
  const { isRtl } = useI18n();

  return (
    <section
      className={`studio-surface overflow-hidden rounded-2xl shadow-panel-soft transition-colors ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b studio-border bg-elevated/65 px-3.5 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`h-2 w-2 shrink-0 rotate-45 rounded-[2px] ${DOT_COLORS[tone]}`} />
          <h3
            className={
              isRtl
                ? 'truncate font-persian text-[11.5px] font-semibold tracking-normal text-inkmuted'
                : 'truncate font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-inkmuted'
            }
          >
            {title}
          </h3>
        </div>
        {rightSlot ? <div className="flex shrink-0 items-center gap-2">{rightSlot}</div> : null}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

function renderInlineCode(text: string, keyPrefix: string) {
  return text.split(/(`[^`]+`)/g).map((seg, i) => {
    if (seg.startsWith('`') && seg.endsWith('`') && seg.length >= 2) {
      return (
        <code
          key={`${keyPrefix}-${i}`}
          dir="ltr"
          className="mx-0.5 my-0.5 inline-block rounded border studio-border bg-elevated px-1.5 py-0.5 font-mono text-[0.88em] font-medium leading-tight text-accent"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-${i}`}>{seg}</span>;
  });
}

export function FormattedProse({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong key={idx} className="font-semibold text-ink">
              {renderInlineCode(part.slice(2, -2), `b-${idx}`)}
            </strong>
          );
        }
        return <span key={idx}>{renderInlineCode(part, `p-${idx}`)}</span>;
      })}
    </>
  );
}

/**
 * Renders a frame explanation with sliding clip-path reveal and LTR code badges.
 */
export function ExplanationBanner({
  text,
  stepKey,
}: {
  text: string;
  stepKey: string | number;
}) {
  return (
    <motion.div
      key={stepKey}
      initial={{ opacity: 0, y: 6, clipPath: 'inset(0 0 18% 0 round 16px)' }}
      animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0 round 16px)' }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="studio-surface rounded-2xl border-s-2 border-s-accent px-4 py-3.5 text-start text-[13.5px] leading-[1.85] text-ink shadow-panel-soft rtl:leading-[2.05]"
    >
      <FormattedProse text={text} />
    </motion.div>
  );
}
