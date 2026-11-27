import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

export interface StudioSelectOption<T extends string | number> {
  value: T;
  label: string;
  mono?: boolean;
}

interface StudioSelectProps<T extends string | number> {
  value: T;
  options: StudioSelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  icon?: ReactNode;
  align?: 'start' | 'end';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
  menuClassName?: string;
}

export function StudioSelect<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  icon,
  align = 'start',
  size = 'md',
  fullWidth = false,
  className = '',
  menuClassName = '',
}: StudioSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const idx = options.findIndex((o) => o.value === value);
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const next = (idx + delta + options.length) % options.length;
      onChange(options[next].value);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${fullWidth ? 'w-full' : 'inline-block max-w-full'} ${className}`}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`flex items-center justify-between gap-2 rounded-full border bg-elevated text-xs font-medium text-ink transition-all focus:outline-none ${
          fullWidth ? 'w-full rounded-xl' : 'max-w-full'
        } ${
          size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
        } ${
          open
            ? 'border-accent/65 ring-2 ring-accent/15'
            : 'studio-border hover:border-accent/45'
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {icon && <span className="shrink-0 text-inkfaint">{icon}</span>}
          <span
            dir={selected?.mono ? 'ltr' : undefined}
            className={`truncate ${selected?.mono ? 'font-mono' : ''}`}
          >
            {selected?.label ?? ''}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-accent transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97, transition: { duration: 0.1 } }}
            transition={{ type: 'spring', stiffness: 480, damping: 32 }}
            className={`studio-surface-solid studio-scroll absolute z-40 mt-1.5 max-h-60 min-w-full overflow-y-auto rounded-2xl p-1.5 shadow-panel-lift ${
              align === 'end' ? 'end-0' : 'start-0'
            } ${fullWidth ? 'w-full' : 'w-max max-w-[min(86vw,340px)]'} ${menuClassName}`}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={String(opt.value)} role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-xs transition ${
                      isSelected
                        ? 'bg-accent/14 font-semibold text-accent'
                        : 'text-ink hover:bg-elevated'
                    }`}
                  >
                    <span
                      dir={opt.mono ? 'ltr' : undefined}
                      className={`min-w-0 truncate ${opt.mono ? 'font-mono' : ''}`}
                    >
                      {opt.label}
                    </span>
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-accent" />
                    ) : (
                      <span className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
