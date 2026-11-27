import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  JS_TOPICS,
  getTopicTrack,
  type TopicDifficulty,
  type TopicTrack,
} from '../data/topics';
import { useI18n } from '../context/I18nContext';
import { StudioSpotlightCard } from '../components/MotionPrimitives';
import { StarterJourneyDeck } from '../components/StarterJourneyDeck';
import {
  LevelPips,
  NavArenaMark,
  NavSandboxMark,
  TopicEmblem,
  TrackMark,
} from '../components/StudioLogos';
import { FormattedProse } from '../components/visualizers/StudioPanel';
import { formatIndex } from '../utils/formatters';

interface CatalogPageProps {
  onNavigate: (path: string) => void;
}

const PULSE_STATES = [
  {
    id: 'stack',
    phase: 'Call Stack',
    activeItem: 'fetchUser()',
    queueNote: {
      en: 'Executing synchronous statements on main thread',
      fa: 'الان داره دستورهای عادی رو خط‌به‌خط روی میز کار اجرا می‌کنه',
    },
    railX: 46,
  },
  {
    id: 'micro',
    phase: 'Microtask Queue',
    activeItem: 'Promise.then(res)',
    queueNote: {
      en: 'VIP priority checkpoint clears before next timer',
      fa: 'صف فوری VIP همیشه قبل از تایمرهای عادی خالی میشه',
    },
    railX: 150,
  },
  {
    id: 'macro',
    phase: 'Macrotask Queue',
    activeItem: 'setTimeout(cb, 0)',
    queueNote: {
      en: '1 ready timer callback popped per Event Loop tick',
      fa: 'تایمرهای آماده دونه دونه توی هر تیک وارد میز کار میشن',
    },
    railX: 254,
  },
];

const TRACK_CARD_ACCENT: Record<
  TopicTrack,
  { rail: string; aura: string; emblemBox: string }
> = {
  async: {
    rail: 'bg-gradient-to-r from-transparent via-accent/80 to-transparent',
    aura: 'bg-accent/18',
    emblemBox: 'border-accent/35 bg-accent/12 text-accent',
  },
  scope: {
    rail: 'bg-gradient-to-r from-transparent via-cobalt/80 to-transparent',
    aura: 'bg-cobalt/18',
    emblemBox: 'border-cobalt/35 bg-cobalt/12 text-cobalt',
  },
  memory: {
    rail: 'bg-gradient-to-r from-transparent via-ochre/80 to-transparent',
    aura: 'bg-ochre/18',
    emblemBox: 'border-ochre/35 bg-ochre/12 text-ochre',
  },
  language: {
    rail: 'bg-gradient-to-r from-transparent via-inkmuted/55 to-transparent',
    aura: 'bg-inkmuted/12',
    emblemBox: 'studio-border bg-elevated text-ink',
  },
};

export function CatalogPage({ onNavigate }: CatalogPageProps) {
  const { lang, t, pick } = useI18n();
  const [track, setTrack] = useState<'all' | TopicTrack>('all');
  const [difficulty, setDifficulty] = useState<'all' | TopicDifficulty>('all');
  const [pulseIdx, setPulseIdx] = useState(0);
  const [pausedPulse, setPausedPulse] = useState(false);

  useEffect(() => {
    if (pausedPulse) return;
    const id = window.setInterval(() => {
      setPulseIdx((prev) => (prev + 1) % PULSE_STATES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [pausedPulse]);

  const visibleTopics = useMemo(() => {
    return JS_TOPICS.filter((topic) => {
      const matchesTrack = track === 'all' || getTopicTrack(topic.slug) === track;
      const matchesDiff = difficulty === 'all' || topic.difficulty === difficulty;
      return matchesTrack && matchesDiff;
    });
  }, [track, difficulty]);

  const counts = useMemo(
    () => ({
      all: JS_TOPICS.length,
      beginner: JS_TOPICS.filter((item) => item.difficulty === 'beginner').length,
      intermediate: JS_TOPICS.filter((item) => item.difficulty === 'intermediate').length,
      advanced: JS_TOPICS.filter((item) => item.difficulty === 'advanced').length,
    }),
    []
  );

  const trackTabs: Array<{ key: 'all' | TopicTrack; label: string }> = [
    { key: 'all', label: t.tracksAll },
    { key: 'async', label: t.tracksAsync },
    { key: 'scope', label: t.tracksScope },
    { key: 'memory', label: t.tracksMemory },
    { key: 'language', label: t.tracksLanguage },
  ];

  const diffButtons: Array<{ key: 'all' | TopicDifficulty; label: string; count: number }> = [
    { key: 'all', label: t.filterAll, count: counts.all },
    { key: 'beginner', label: t.filterBeginner, count: counts.beginner },
    { key: 'intermediate', label: t.filterIntermediate, count: counts.intermediate },
    { key: 'advanced', label: t.filterAdvanced, count: counts.advanced },
  ];

  const pulse = PULSE_STATES[pulseIdx];

  return (
    <div className="studio-ambient min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-[1320px] px-3.5 py-6 sm:px-6 lg:py-10">
        {/* Asymmetric Split Hero (Zero Redundant Brand Logos) */}
        <section className="mb-8 grid grid-cols-1 items-center gap-6 lg:mb-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="text-start lg:col-span-7"
          >
            <span className="inline-flex items-center rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1 text-[11px] font-semibold text-cobalt">
              {t.heroKicker}
            </span>

            <h1 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.24] rtl:leading-[1.45]">
              <span>{t.heroTitleLine1}</span>
              <br />
              <span className="text-accent">{t.heroTitleLine2}</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-[1.85] text-inkmuted sm:text-[15px] rtl:leading-[2.08]">
              {t.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('/sandbox')}
                className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent/14 px-5 py-2.5 text-xs font-semibold text-accent transition hover:bg-accent/22"
              >
                <NavSandboxMark className="h-4 w-4" />
                <span>{t.openSandboxCta}</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('/challenges')}
                className="inline-flex items-center gap-2 rounded-full border studio-border bg-surface px-5 py-2.5 text-xs font-semibold text-ink transition hover:border-cobalt/50"
              >
                <NavArenaMark className="h-4 w-4 text-cobalt" />
                <span>{t.openArenaCta}</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Interactive Live Runtime Pulse Card with Animated SVG Signal Rail */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setPausedPulse(true)}
            onMouseLeave={() => setPausedPulse(false)}
            className="lg:col-span-5"
          >
            <div className="studio-surface rounded-2xl p-4 shadow-panel-soft sm:p-5">
              <div className="mb-3 text-start">
                <div className="font-display text-sm font-bold text-ink">{t.liveMiniTitle}</div>
                <div className="mt-0.5 text-[11px] leading-[1.7] text-inkfaint">{t.liveMiniSub}</div>
              </div>

              {/* Animated SVG Circuit Rail linking the 3 runtime stages */}
              <div dir="ltr" className="mb-3 overflow-hidden rounded-xl border studio-border bg-codebg px-3 py-2">
                <svg viewBox="0 0 300 44" className="h-10 w-full" aria-hidden="true">
                  <path
                    d="M 46 22 C 98 8, 98 36, 150 22 C 202 8, 202 36, 254 22"
                    fill="none"
                    stroke="currentColor"
                    className="text-inkfaint/25"
                    strokeWidth="2"
                  />
                  <motion.path
                    d="M 46 22 C 98 8, 98 36, 150 22 C 202 8, 202 36, 254 22"
                    fill="none"
                    stroke="rgb(var(--accent-primary))"
                    strokeWidth="2"
                    strokeDasharray="10 18"
                    animate={{ strokeDashoffset: [0, -56] }}
                    transition={{ repeat: Infinity, duration: 2.1, ease: 'linear' }}
                  />
                  {PULSE_STATES.map((st, idx) => {
                    const active = idx === pulseIdx;
                    return (
                      <g key={st.id}>
                        <motion.circle
                          cx={st.railX}
                          cy={22}
                          r={active ? 7 : 5}
                          initial={{ r: active ? 7 : 5 }}
                          animate={{ r: active ? 7 : 5 }}
                          transition={{ duration: 0.45, ease: 'easeInOut' }}
                          fill={active ? 'rgb(var(--accent-primary))' : 'rgb(var(--bg-elevated))'}
                          stroke={active ? 'rgb(var(--accent-secondary))' : 'rgb(var(--text-muted))'}
                          strokeWidth="1.6"
                        />
                      </g>
                    );
                  })}
                  <motion.circle
                    cx={46}
                    cy={22}
                    r={4}
                    fill="rgb(var(--accent-secondary))"
                    initial={{ cx: 46 }}
                    animate={{ cx: pulse.railX }}
                    transition={{ duration: 0.78, ease: [0.42, 0, 0.58, 1] }}
                  />
                </svg>
              </div>

              <div className="space-y-2">
                {PULSE_STATES.map((item, i) => {
                  const isActive = i === pulseIdx;
                  return (
                    <button
                      key={item.phase}
                      type="button"
                      onClick={() => setPulseIdx(i)}
                      dir="ltr"
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs transition-all duration-200 ${
                        isActive
                          ? i === 1
                            ? 'border-cobalt/55 bg-cobalt/14 text-ink shadow-cobalt-ring'
                            : 'border-accent/55 bg-accent/14 text-ink shadow-accent-ring'
                          : 'studio-border bg-elevated/60 text-inkfaint opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="font-semibold">{item.phase}</span>
                      <span>{item.activeItem}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t studio-border pt-3 text-[11px] text-inkmuted">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={pulse.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="min-w-0 flex-1 text-start leading-[1.8]"
                  >
                    {pick(pulse.queueNote)}
                  </motion.span>
                </AnimatePresence>
                <button
                  type="button"
                  onClick={() => onNavigate('/topic/event-loop')}
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-accent hover:underline"
                >
                  <span>{t.exploreLab}</span>
                  <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Interactive 3-Card Starter Journey Deck ("Varagh-khor") */}
        <StarterJourneyDeck onNavigate={onNavigate} />

        {/* Curriculum Tracks + Difficulty Filter Bar */}
        <div className="mb-6 flex flex-col justify-between gap-3 border-b studio-border pb-4 lg:flex-row lg:items-center">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {trackTabs.map((tab) => {
              const active = track === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTrack(tab.key)}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-accent/45 text-ink'
                      : 'studio-border bg-surface text-inkmuted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-track-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent/14"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {tab.key !== 'all' && <TrackMark track={tab.key} className="h-3.5 w-3.5 text-accent" />}
                    <span>{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="radiogroup"
            aria-label="Filter by difficulty"
            className="flex flex-wrap items-center gap-1 self-start rounded-full border studio-border bg-surface p-1 lg:self-auto"
          >
            {diffButtons.map((btn) => {
              const active = difficulty === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setDifficulty(btn.key)}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                    active ? 'text-ink' : 'text-inkmuted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-diff-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-elevated shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{btn.label}</span>
                  <span className={`relative z-10 text-[10px] text-inkfaint ${lang === 'en' ? 'font-mono' : ''}`}>
                    {formatIndex(btn.count, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Bento Concept Grid */}
        <motion.div
          key={`${track}-${difficulty}`}
          layout
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {visibleTopics.map((topic, idx) => {
            const topicTrack = getTopicTrack(topic.slug);
            const trackStyle = TRACK_CARD_ACCENT[topicTrack];

            return (
              <StudioSpotlightCard
                key={topic.id}
                delay={Math.min(idx * 0.018, 0.22)}
                onClick={() => onNavigate(`/topic/${topic.slug}`)}
                accentBarClass={trackStyle.rail}
                cornerAuraClass={trackStyle.aura}
                className="cursor-pointer p-5 text-start"
              >
                <div>
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${trackStyle.emblemBox}`}
                    >
                      <TopicEmblem slug={topic.slug} track={topicTrack} className="h-4.5 w-4.5" />
                    </span>

                    <LevelPips
                      level={topic.difficulty}
                      label={t.difficultyLabels[topic.difficulty]}
                    />
                  </div>

                  <h2 className="font-display text-[16px] font-bold text-ink transition-colors group-hover:text-accent">
                    {pick(topic.title)}
                  </h2>

                  <p className="mt-2 text-xs leading-[1.85] text-inkmuted sm:text-[13px] rtl:leading-[2.05]">
                    <FormattedProse text={pick(topic.summary)} />
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t studio-border pt-3.5 text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5 text-accent transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                    <span>{t.exploreLab}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="rounded-md border studio-border bg-elevated px-2 py-0.5 text-[10px] font-semibold text-inkmuted">
                      {t.labCardIndexPrefix} {formatIndex(topic.number, lang)}
                    </span>

                    {topic.supportsSandbox ? (
                      <span
                        className={`rounded-full border border-cobalt/35 bg-cobalt/12 px-2.5 py-0.5 text-[10px] font-medium text-cobalt ${
                          lang === 'en' ? 'font-mono' : ''
                        }`}
                      >
                        {lang === 'fa' ? 'سندباکس AST' : 'AST Sandbox'}
                      </span>
                    ) : (
                      <span className="text-[11px] text-inkfaint">
                        {lang === 'fa'
                          ? `${formatIndex(topic.presets.length, lang)} مثال`
                          : `${topic.presets.length} ${topic.presets.length === 1 ? 'demo' : 'demos'}`}
                      </span>
                    )}
                  </div>
                </div>
              </StudioSpotlightCard>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
