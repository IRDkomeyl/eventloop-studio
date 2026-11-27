import type { SVGProps } from 'react';
import type { TopicDifficulty, TopicTrack, VisualizerKind } from '../data/topics';

type SvgMarkProps = SVGProps<SVGSVGElement>;

/**
 * Primary Brand Mark: "Chronometric Single-Thread Escapement"
 * Rejects the cliché single circle+arrow; depicts an asymmetric aperture gate,
 * dual stepped execution rails (micro + macro), and an offset copper escapement tooth.
 */
export function EventLoopMark({ className = 'h-5 w-5', ...props }: SvgMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Notched architectural outer frame (open single-thread intake at top-right) */}
      <path
        d="M19.5 4.5H9.5C6.74 4.5 4.5 6.74 4.5 9.5V22.5C4.5 25.26 6.74 27.5 9.5 27.5H22.5C25.26 27.5 27.5 25.26 27.5 22.5V13.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Intake tick gate */}
      <path
        d="M23.5 4.5L27.5 8.5M23.5 8.5H27.5V4.5"
        stroke="rgb(var(--accent-primary))"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner dual-track eccentric cycle */}
      <path
        d="M11.5 16C11.5 12.96 13.96 10.5 17 10.5C19.2 10.5 21.1 11.8 21.95 13.7"
        stroke="rgb(var(--accent-secondary))"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M20.5 18.5C19.65 20.3 17.85 21.5 15.75 21.5C12.85 21.5 10.5 19.15 10.5 16.25"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Escapement anchor core */}
      <rect
        x="14.2"
        y="14.2"
        width="3.6"
        height="3.6"
        rx="0.9"
        transform="rotate(45 16 16)"
        fill="rgb(var(--accent-primary))"
      />
    </svg>
  );
}

/**
 * Nav Mark 1 — Concept Atlas: 4 asymmetric drafting plates + focal reticle
 */
export function NavAtlasMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect
        x="13.5"
        y="3.5"
        width="7"
        height="4.5"
        rx="1.3"
        stroke="rgb(var(--accent-secondary))"
        strokeWidth="1.7"
      />
      <rect
        x="3.5"
        y="13.5"
        width="7"
        height="7"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.7"
        opacity="0.65"
      />
      <path
        d="M13.5 13.5H20.5V20.5H13.5V13.5Z"
        stroke="rgb(var(--accent-primary))"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="17" r="1.2" fill="rgb(var(--accent-primary))" />
    </svg>
  );
}

/**
 * Nav Mark 2 — AST Sandbox: Notched drafting frame + stepped AST pulse trace
 */
export function NavSandboxMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M7 4.5H5.2C4.26 4.5 3.5 5.26 3.5 6.2V17.8C3.5 18.74 4.26 19.5 5.2 19.5H7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M17 4.5H18.8C19.74 4.5 20.5 5.26 20.5 6.2V17.8C20.5 18.74 19.74 19.5 18.8 19.5H17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7.5 12H10L11.6 8.5L13.6 15.5L15 12H16.5"
        stroke="rgb(var(--accent-primary))"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Nav Mark 3 — Challenge Arena: Locked Chronograph / Keystone Gate Seal
 */
export function NavArenaMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M12 3.2L19.5 7.2V13.8C19.5 17.8 16.3 20.4 12 21.5C7.7 20.4 4.5 17.8 4.5 13.8V7.2L12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 11.2H15.2M8.8 14.5H13.2"
        stroke="rgb(var(--accent-secondary))"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="15.2" cy="14.5" r="1.4" fill="rgb(var(--accent-primary))" />
    </svg>
  );
}

/**
 * Track 1 — Async & Runtime: Priority Dual-Channel Sluice Valve
 */
export function TrackAsyncMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M3.5 7.5H11.5L14.5 12H20.5"
        stroke="rgb(var(--accent-primary))"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 16.5H11.5L14.5 12"
        stroke="rgb(var(--accent-secondary))"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 9.5L20.5 12L18 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="7.5" r="1.4" fill="rgb(var(--accent-primary))" />
      <circle cx="8.5" cy="16.5" r="1.4" fill="rgb(var(--accent-secondary))" />
    </svg>
  );
}

/**
 * Track 2 — Scopes & Execution: Eccentric Nested Aperture Plates on Lexical Spine
 */
export function TrackScopeMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="4.5" y1="4" x2="4.5" y2="20" stroke="rgb(var(--accent-primary))" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="7" y="4.5" width="13.5" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.65" opacity="0.6" />
      <rect
        x="7"
        y="7.5"
        width="10"
        height="9"
        rx="2"
        stroke="rgb(var(--accent-secondary))"
        strokeWidth="1.75"
      />
      <rect x="7" y="10.2" width="5.5" height="3.6" rx="1" fill="rgb(var(--accent-primary))" />
    </svg>
  );
}

/**
 * Track 3 — Memory & Prototypes: Stack-to-Heap Pointer Tether & Prototype Ground
 */
export function TrackMemoryMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="3.5" y="5" width="5.5" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.65" />
      <path d="M5 9H7.5M5 12H7.5" stroke="rgb(var(--accent-primary))" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M9 10.5C12 10.5 12 7.5 14.5 7.5"
        stroke="rgb(var(--accent-primary))"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="17.5" cy="7.5" r="2.6" stroke="rgb(var(--accent-secondary))" strokeWidth="1.7" />
      <circle cx="17.5" cy="16.5" r="2.6" stroke="currentColor" strokeWidth="1.7" opacity="0.7" />
      <line x1="17.5" y1="10.1" x2="17.5" y2="13.9" stroke="currentColor" strokeWidth="1.5" strokeDasharray="1.8 1.8" />
    </svg>
  );
}

/**
 * Track 4 — Syntax & Browser: AST Brace Prism & Tree Split
 */
export function TrackLanguageMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="5.2" r="2.1" stroke="rgb(var(--accent-primary))" strokeWidth="1.75" />
      <path
        d="M12 7.4V11.5M12 11.5L6.5 15.8M12 11.5L17.5 15.8"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <rect x="4" y="16" width="5" height="4.2" rx="1.2" stroke="rgb(var(--accent-secondary))" strokeWidth="1.65" />
      <rect x="15" y="16" width="5" height="4.2" rx="1.2" stroke="rgb(var(--accent-primary))" strokeWidth="1.65" />
    </svg>
  );
}

/**
 * Mental-model Prism Lens (Replaces cliché Lightbulb for "In Plain Words")
 */
export function PlainIntroMark({ className = 'h-4 w-4', ...props }: SvgMarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M12 3.5L20.5 18.5H3.5L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M12 9.5L15.8 16H8.2L12 9.5Z"
        fill="rgb(var(--accent-secondary) / 0.22)"
        stroke="rgb(var(--accent-secondary))"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13.8" r="1.1" fill="rgb(var(--accent-primary))" />
    </svg>
  );
}

export function TrackMark({
  track,
  className = 'h-4 w-4',
}: {
  track: TopicTrack;
  className?: string;
}) {
  switch (track) {
    case 'async':
      return <TrackAsyncMark className={className} />;
    case 'scope':
      return <TrackScopeMark className={className} />;
    case 'memory':
      return <TrackMemoryMark className={className} />;
    case 'language':
      return <TrackLanguageMark className={className} />;
  }
}

/**
 * Precision Emblem per Topic — crisp geometric engineering symbols without AI-slop gradients
 */
export function TopicEmblem({
  slug,
  track,
  className = 'h-4 w-4',
}: {
  slug: VisualizerKind;
  track: TopicTrack;
  className?: string;
}) {
  switch (slug) {
    case 'event-loop':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M19 12a7 7 0 1 1-2.05-4.95"
            stroke="rgb(var(--accent-primary))"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M17 4.2V8h-3.8"
            stroke="rgb(var(--accent-primary))"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="rgb(var(--accent-secondary))" />
        </svg>
      );
    case 'hoisting':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M5 18.5H19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
          <path d="M12 15.5V5.5M12 5.5L8 9.5M12 5.5L16 9.5" stroke="rgb(var(--accent-primary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="18.5" r="1.5" fill="rgb(var(--accent-secondary))" />
        </svg>
      );
    case 'closures':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="4" y="5" width="16" height="14" rx="4" stroke="currentColor" strokeWidth="1.65" strokeDasharray="3 2" />
          <rect x="8.5" y="9" width="7" height="6" rx="2" stroke="rgb(var(--accent-primary))" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="1.2" fill="rgb(var(--accent-secondary))" />
        </svg>
      );
    case 'promises':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="7" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.7" />
          <path d="M9.8 12H14.2" stroke="rgb(var(--accent-primary))" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="17" cy="12" r="2.7" stroke="rgb(var(--accent-secondary))" strokeWidth="1.8" />
          <path d="M15.8 12L16.7 12.9L18.5 11" stroke="rgb(var(--accent-secondary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'prototypal-inheritance':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="8" y="3.5" width="8" height="4.2" rx="1.2" stroke="rgb(var(--accent-primary))" strokeWidth="1.65" />
          <rect x="8" y="10" width="8" height="4.2" rx="1.2" stroke="rgb(var(--accent-secondary))" strokeWidth="1.65" />
          <rect x="8" y="16.5" width="8" height="4.2" rx="1.2" stroke="currentColor" strokeWidth="1.65" opacity="0.65" />
          <path d="M12 7.8V10M12 14.3V16.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'garbage-collection':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="8.5" cy="8.5" r="2.5" stroke="rgb(var(--accent-secondary))" strokeWidth="1.7" />
          <path d="M11 8.5H15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="17.5" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="15" cy="16.5" r="2.4" stroke="rgb(var(--accent-primary))" strokeWidth="1.6" strokeDasharray="2 2" />
          <path d="M12.5 14L17.5 19" stroke="rgb(var(--accent-primary))" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'debounce-throttle':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M4 16H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          <path d="M6 16V10M8.5 16V11.5M11 16V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          <path d="M17.5 16V6.5" stroke="rgb(var(--accent-primary))" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="17.5" cy="6.5" r="1.7" fill="rgb(var(--accent-secondary))" />
        </svg>
      );
    default:
      return <TrackMark track={track} className={className} />;
  }
}

/**
 * Precision Level Pips (replaces rainbow green/blue/amber/purple difficulty chips)
 */
export function LevelPips({
  level,
  label,
}: {
  level: TopicDifficulty | 'EASY' | 'MEDIUM' | 'HARD' | 'MIND_BENDING';
  label: string;
}) {
  const countMap: Record<string, number> = {
    beginner: 1,
    EASY: 1,
    intermediate: 2,
    MEDIUM: 2,
    advanced: 3,
    HARD: 3,
    MIND_BENDING: 4,
  };
  const total = level === 'EASY' || level === 'MEDIUM' || level === 'HARD' || level === 'MIND_BENDING' ? 4 : 3;
  const filled = countMap[level] ?? 1;
  const isPeak = filled >= 3;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border studio-border bg-elevated/80 px-2.5 py-0.5 text-[10px] font-medium text-inkmuted">
      <span dir="ltr" className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: total }).map((_, idx) => (
          <span
            key={idx}
            className={`h-1.5 w-1.5 rounded-full ${
              idx < filled
                ? isPeak
                  ? 'bg-accent'
                  : 'bg-cobalt'
                : 'bg-inkfaint/25'
            }`}
          />
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}
