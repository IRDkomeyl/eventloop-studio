import { forwardRef, useCallback, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface StudioSpotlightCardProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  accentBarClass?: string;
  cornerAuraClass?: string;
  delay?: number;
}

/**
 * Tactile Studio Card with cursor-tracked specular sheen, corner registration marks,
 * optional architectural top accent rail & corner aura, and spring-damped hover elevation.
 */
export const StudioSpotlightCard = forwardRef<HTMLElement, StudioSpotlightCardProps>(
  function StudioSpotlightCard(
    { children, onClick, className = '', accentBarClass, cornerAuraClass, delay = 0 },
    forwardedRef
  ) {
    const localRef = useRef<HTMLElement | null>(null);

    const setRefs = useCallback(
      (node: HTMLElement | null) => {
        localRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
      const el = localRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }, []);

    return (
      <motion.article
        ref={setRefs}
        layout
        initial={{ opacity: 0, y: 12, clipPath: 'inset(0 0 10% 0 round 16px)' }}
        animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0 round 16px)' }}
        transition={{
          duration: 0.32,
          delay,
          ease: [0.22, 1, 0.36, 1],
          layout: { type: 'spring', stiffness: 360, damping: 32 },
        }}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.988 }}
        onMouseMove={handleMouseMove}
        onClick={onClick}
        className={`studio-surface group relative overflow-hidden rounded-2xl transition-[border-color,box-shadow] duration-200 hover:border-accent/45 hover:shadow-panel-lift ${className}`}
      >
        {/* Cursor-tracked dual-tone specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgb(var(--accent-primary) / 0.085), rgb(var(--accent-secondary) / 0.03) 42%, transparent 68%)',
          }}
        />

        {/* Architectural top hairline indicator */}
        {accentBarClass ? (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-6 top-0 h-[1.5px] rounded-b-full ${accentBarClass}`}
          />
        ) : null}

        {/* Subtle nocturnal corner aura behind card emblem */}
        {cornerAuraClass ? (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -start-8 -top-8 h-32 w-32 rounded-full opacity-55 blur-2xl transition-opacity duration-300 group-hover:opacity-95 ${cornerAuraClass}`}
          />
        ) : null}

        {/* Precision corner registration hairlines on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-2.5 top-2.5 h-2.5 w-2.5 scale-75 border-s border-t border-accent/0 transition-all duration-200 group-hover:scale-100 group-hover:border-accent/55"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 end-2.5 h-2.5 w-2.5 scale-75 border-e border-b border-cobalt/0 transition-all duration-200 group-hover:scale-100 group-hover:border-cobalt/55"
        />

        <div className="relative z-10 flex h-full flex-col justify-between">{children}</div>
      </motion.article>
    );
  }
);
