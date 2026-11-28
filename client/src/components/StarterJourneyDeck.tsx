import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, EyeOff, Layers, RotateCw } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { formatIndex } from '../utils/formatters';

interface StarterJourneyDeckProps {
  onNavigate: (path: string) => void;
}

const STORAGE_KEY = 'eventloop-studio-journey-hidden';

function getInitialHidden(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function StarterJourneyDeck({ onNavigate }: StarterJourneyDeckProps) {
  const { lang, isRtl, t } = useI18n();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hidden, setHidden] = useState<boolean>(getInitialHidden);

  const cards = t.journeyCards;
  const total = cards.length;
  const current = cards[activeIndex] ?? cards[0];

  const toggleHidden = (nextHidden: boolean) => {
    setHidden(nextHidden);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextHidden ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
  };

  const goTo = (nextIdx: number) => {
    const normalized = ((nextIdx % total) + total) % total;
    if (normalized === activeIndex) return;
    setDirection(nextIdx > activeIndex ? 1 : -1);
    setActiveIndex(normalized);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const nextCard = cards[(activeIndex + 1) % total];

  const toneByStep = [
    {
      bar: 'bg-cobalt/80',
      aura: 'bg-cobalt/20',
      tabNum: 'text-cobalt',
      tabActive: 'border-cobalt/50 bg-elevated text-ink shadow-sm',
      badge: 'border-cobalt/40 bg-cobalt/14 text-cobalt',
      cta: 'border-cobalt/50 bg-cobalt/16 text-cobalt shadow-cobalt-ring hover:bg-cobalt/25',
    },
    {
      bar: 'bg-accent/80',
      aura: 'bg-accent/20',
      tabNum: 'text-accent',
      tabActive: 'border-accent/50 bg-elevated text-ink shadow-sm',
      badge: 'border-accent/40 bg-accent/14 text-accent',
      cta: 'border-accent/50 bg-accent/16 text-accent shadow-accent-ring hover:bg-accent/25',
    },
    {
      bar: 'bg-ochre/80',
      aura: 'bg-ochre/20',
      tabNum: 'text-ochre',
      tabActive: 'border-ochre/50 bg-elevated text-ink shadow-sm',
      badge: 'border-ochre/40 bg-ochre/14 text-ochre',
      cta: 'border-ochre/50 bg-ochre/16 text-ochre hover:bg-ochre/25',
    },
  ][activeIndex % 3];

  const stepNumColor = ['text-cobalt', 'text-accent', 'text-ochre'];

  const slideOffset = isRtl ? -48 * direction : 48 * direction;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {hidden ? (
        <motion.div
          key="journey-collapsed"
          initial={{ opacity: 0, y: -6, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.99 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 flex items-center justify-between rounded-2xl border studio-border bg-surface px-4 py-2.5"
        >
          <div className="flex items-center gap-2 text-xs text-inkmuted">
            <Compass className="h-3.5 w-3.5 text-cobalt" />
            <span>{t.journeySectionTitle}</span>
          </div>
          <button
            type="button"
            onClick={() => toggleHidden(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/12 px-3 py-1 text-[11px] font-semibold text-cobalt transition hover:bg-cobalt/20"
          >
            <RotateCw className="h-3 w-3" />
            <span>{t.journeyShow}</span>
          </button>
        </motion.div>
      ) : (
        <motion.section
          key="journey-expanded"
          aria-label={t.journeySectionTitle}
          initial={{ opacity: 0, y: 10, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.99 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 rounded-2xl border studio-border bg-codebg/75 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
            {/* Left/Start Overview + Step Selector */}
            <div className="space-y-3.5 text-start lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/12 px-3 py-1 text-[11px] font-semibold text-cobalt">
                  <Layers className="h-3.5 w-3.5" />
                  <span>
                    {formatIndex(activeIndex + 1, lang)} / {formatIndex(total, lang)}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => toggleHidden(true)}
                  className="inline-flex items-center gap-1 rounded-full border studio-border bg-elevated/80 px-2.5 py-1 text-[11px] text-inkmuted transition hover:text-ink"
                >
                  <EyeOff className="h-3 w-3" />
                  <span>{t.journeyHide}</span>
                </button>
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                  {t.journeySectionTitle}
                </h2>
                <p className="mt-1.5 text-xs leading-[1.85] text-inkmuted rtl:leading-[2]">
                  {t.journeySectionSub}
                </p>
              </div>

              {/* Clickable Step Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                {cards.map((item, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => goTo(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? toneByStep.tabActive
                          : 'studio-border bg-codebg/70 text-inkmuted hover:text-ink'
                      }`}
                    >
                      <span className={`font-display font-bold ${stepNumColor[idx % 3]}`}>{item.step}</span>
                      <span className="whitespace-nowrap text-[11px]">{item.badge}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right/End Stacked Flippable Card Deck (Isolated below TopBar z-40) */}
            <div className="relative isolate pb-10 lg:col-span-7">
              {/* Layered Peeking Cards Underneath */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-5 top-5 bottom-0 z-0 rounded-2xl border border-[var(--border-strong)] bg-codebg shadow-sm"
              />
              <button
                type="button"
                onClick={handleNext}
                title={nextCard.title}
                aria-label={nextCard.title}
                className="studio-elevated absolute inset-x-2.5 top-2.5 bottom-3.5 z-[1] flex items-end justify-between rounded-2xl border border-[var(--border-strong)] px-4 py-1.5 text-[10.5px] text-inkmuted shadow-sm transition-transform duration-200 hover:translate-y-0.5"
              >
                <span className="truncate font-medium">
                  <span className="font-display font-bold text-ink">{nextCard.step}</span>
                  <span className="mx-1.5 text-inkfaint">·</span>
                  <span>{nextCard.title}</span>
                </span>
                <span className="shrink-0 text-[10px] font-semibold text-accent">{t.journeyFlipNext}</span>
              </button>

              {/* Active Front Card */}
              <div className="relative z-[2] min-h-[212px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0, x: slideOffset, rotate: direction * 1.4, scale: 0.97 }}
                    animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                    exit={{
                      opacity: 0,
                      x: -slideOffset,
                      rotate: -direction * 1.6,
                      scale: 0.96,
                      transition: { duration: 0.14, ease: 'easeIn' },
                    }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.28}
                    onDragEnd={(_e, info) => {
                      const threshold = 48;
                      if (info.offset.x < -threshold) {
                        if (isRtl) handlePrev();
                        else handleNext();
                      } else if (info.offset.x > threshold) {
                        if (isRtl) handleNext();
                        else handlePrev();
                      }
                    }}
                    className="studio-surface-solid relative cursor-grab overflow-hidden rounded-2xl p-5 shadow-panel-lift active:cursor-grabbing"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-4 start-0 w-[3px] rounded-e-full ${toneByStep.bar}`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -start-8 -top-8 h-32 w-32 rounded-full opacity-55 blur-2xl ${toneByStep.aura}`}
                    />
                    <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${toneByStep.badge}`}
                      >
                        <span>{current.badge}</span>
                      </span>

                      <span className="font-display text-xs font-bold text-inkfaint">
                        {current.step}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-ink sm:text-lg">
                      {current.title}
                    </h3>

                    <p className="mt-2 text-xs leading-[1.88] text-inkmuted sm:text-[13px] rtl:leading-[2.08]">
                      {current.body}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t studio-border pt-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate(current.path)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${toneByStep.cta}`}
                        >
                          <span>{current.cta}</span>
                          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        </button>

                        {'secondaryCta' in current && current.secondaryCta && current.secondaryPath && (
                          <button
                            type="button"
                            onClick={() => onNavigate(current.secondaryPath)}
                            className="inline-flex items-center gap-1.5 rounded-full border studio-border bg-elevated px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-accent/45"
                          >
                            <span>{current.secondaryCta}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label={t.journeyFlipPrev}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-elevated text-inkmuted transition hover:text-ink"
                        >
                          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex items-center gap-1.5 rounded-full border studio-border bg-elevated px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-accent/45"
                        >
                          <span>{t.journeyFlipNext}</span>
                          <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
