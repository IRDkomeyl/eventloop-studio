import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export type ThemeMode = 'dark' | 'light';

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: (e?: MouseEvent<HTMLElement>) => void;
  setTheme: (next: ThemeMode) => void;
}

const STORAGE_KEY = 'eventloop-studio-theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access failures
  }
  return 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [curtain, setCurtain] = useState<{
    id: number;
    targetTheme: ThemeMode;
    mode: 'beam-only' | 'full-curtain';
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  const applyThemeImmediate = useCallback((next: ThemeMode) => {
    const root = document.documentElement;
    if (next === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(
    (_e?: MouseEvent<HTMLElement>) => {
      const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const sweepId = Date.now();

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (typeof docWithTransition.startViewTransition === 'function' && !prefersReducedMotion) {
        setCurtain({ id: sweepId, targetTheme: nextTheme, mode: 'beam-only' });
        const transition = docWithTransition.startViewTransition(() => {
          applyThemeImmediate(nextTheme);
        });

        transition.ready
          .then(() => {
            // Top-to-Bottom architectural curtain wipe revealing the new theme from top edge down
            document.documentElement.animate(
              {
                clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'],
              },
              {
                duration: 620,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Fallback silently if animation skipped
          });

        window.setTimeout(() => {
          setCurtain((curr) => (curr?.id === sweepId ? null : curr));
        }, 680);
        return;
      }

      // Smooth Top-to-Bottom curtain sweep fallback when View Transitions API is unavailable
      if (!prefersReducedMotion) {
        setCurtain({ id: sweepId, targetTheme: nextTheme, mode: 'full-curtain' });
        window.setTimeout(() => {
          setCurtain((curr) => (curr?.id === sweepId ? null : curr));
        }, 620);
      }
      applyThemeImmediate(nextTheme);
    },
    [theme, applyThemeImmediate]
  );

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme: applyThemeImmediate,
      }}
    >
      {children}
      <AnimatePresence>
        {curtain && (
          <div
            key={curtain.id}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
          >
            {curtain.mode === 'full-curtain' && (
              <motion.div
                initial={{ scaleY: 0, opacity: 0.48 }}
                animate={{ scaleY: 1, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: 'top center',
                  background:
                    curtain.targetTheme === 'light'
                      ? 'linear-gradient(180deg, rgba(243,245,249,0.88) 0%, rgba(243,245,249,0.22) 85%, transparent 100%)'
                      : 'linear-gradient(180deg, rgba(14,16,21,0.92) 0%, rgba(11,13,17,0.3) 85%, transparent 100%)',
                }}
                className="absolute inset-0"
              />
            )}

            {/* Synchronized leading-edge hairline beam traveling top -> bottom */}
            <motion.div
              initial={{ top: '0%', opacity: 0.95 }}
              animate={{ top: '100%', opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background:
                  curtain.targetTheme === 'light'
                    ? 'linear-gradient(90deg, transparent, rgba(202, 65, 36, 0.9), rgba(37, 99, 214, 0.9), transparent)'
                    : 'linear-gradient(90deg, transparent, rgba(238, 104, 75, 0.95), rgba(98, 156, 255, 0.9), transparent)',
                boxShadow:
                  curtain.targetTheme === 'light'
                    ? '0 0 18px 2px rgba(202, 65, 36, 0.36)'
                    : '0 0 22px 2px rgba(238, 104, 75, 0.44)',
              }}
              className="absolute inset-x-0 h-[2px]"
            />
          </div>
        )}
      </AnimatePresence>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
