import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { ChallengeModal } from '../components/ChallengeModal';
import { CreateChallengeModal } from '../components/CreateChallengeModal';
import { StudioSpotlightCard } from '../components/MotionPrimitives';
import { LevelPips, NavArenaMark, PlainIntroMark } from '../components/StudioLogos';
import { StudioSelect } from '../components/StudioSelect';
import { useI18n } from '../context/I18nContext';
import { localizeChallenge } from '../data/challengeTranslations';
import { api, type ChallengeDTO, type Difficulty } from '../services/api';
import { formatIndex } from '../utils/formatters';

interface ChallengesPageProps {
  onVisualizeWhy: (code: string, title: string) => void;
}

const CHALLENGE_ACCENT_BY_DIFF: Record<Difficulty, { rail: string; aura: string }> = {
  EASY: {
    rail: 'bg-gradient-to-r from-transparent via-cobalt/80 to-transparent',
    aura: 'bg-cobalt/16',
  },
  MEDIUM: {
    rail: 'bg-gradient-to-r from-transparent via-ochre/80 to-transparent',
    aura: 'bg-ochre/16',
  },
  HARD: {
    rail: 'bg-gradient-to-r from-transparent via-accent/85 to-transparent',
    aura: 'bg-accent/18',
  },
  MIND_BENDING: {
    rail: 'bg-gradient-to-r from-transparent via-accent to-transparent',
    aura: 'bg-accent/22',
  },
};

export function ChallengesPage({ onVisualizeWhy }: ChallengesPageProps) {
  const { lang, t } = useI18n();
  const [challenges, setChallenges] = useState<ChallengeDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | 'ALL'>('ALL');
  const [sort, setSort] = useState<'difficulty_asc' | 'difficulty_desc' | 'newest'>('difficulty_asc');
  const [search, setSearch] = useState('');
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengeDTO | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const requestIdRef = useRef(0);

  const DIFFICULTY_FILTERS: Array<{ value: Difficulty | 'ALL'; label: string }> = [
    { value: 'ALL', label: t.difficultyArena.ALL },
    { value: 'EASY', label: t.difficultyArena.EASY },
    { value: 'MEDIUM', label: t.difficultyArena.MEDIUM },
    { value: 'HARD', label: t.difficultyArena.HARD },
    { value: 'MIND_BENDING', label: t.difficultyArena.MIND_BENDING },
  ];

  const fetchChallenges = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const response = await api.listChallenges({ difficulty, sort, search });
      if (reqId !== requestIdRef.current) return;
      setChallenges(response.challenges);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to the backend challenges API.'
      );
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [difficulty, sort, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchChallenges();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchChallenges]);

  const handleSolved = (challengeId: string, newSolvedCount: number) => {
    setChallenges((prev) =>
      prev.map((c) =>
        c.id === challengeId ? { ...c, solvedCount: newSolvedCount } : c
      )
    );
  };

  return (
    <div className="studio-ambient min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-[1280px] px-3.5 py-6 sm:px-6 sm:py-7">
        {/* Arena Hero Header */}
        <div className="studio-surface mb-4 flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="text-start">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/12 text-accent">
                <NavArenaMark className="h-4.5 w-4.5" />
              </span>
              <h1 className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
                {t.arenaTitle}
              </h1>
            </div>
            <p className="mt-2 text-xs leading-[1.85] text-inkmuted rtl:leading-[2.05]">{t.arenaSub}</p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setCreateOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-accent/45 bg-accent/14 px-4 py-2 text-xs font-semibold text-accent transition hover:bg-accent/22 sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.submitChallengeBtn}</span>
          </motion.button>
        </div>

        {/* Beginner-Friendly How Arena Works Strip */}
        <div className="studio-surface mb-6 flex items-start gap-3 rounded-2xl border-s-2 border-s-cobalt px-4 py-3.5 text-start sm:items-center">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cobalt/35 bg-cobalt/12 text-cobalt">
            <PlainIntroMark className="h-3.5 w-3.5" />
          </span>
          <div className="text-xs leading-[1.85] rtl:leading-[2.05]">
            <span className="font-bold text-ink">{t.arenaGuideTitle}: </span>
            <span className="text-inkmuted">{t.arenaGuideBody}</span>
          </div>
        </div>

        {/* Filters & Search Bar */}
        <div className="relative z-20 mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {DIFFICULTY_FILTERS.map((item) => {
              const active = difficulty === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setDifficulty(item.value)}
                  className={`relative shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-accent/45 text-ink'
                      : 'studio-border bg-surface text-inkmuted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="arena-diff-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent/14"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-inkfaint" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-full border studio-border bg-surface py-1.5 ps-8 pe-3 text-xs text-ink placeholder-inkfaint focus:border-accent/55 focus:outline-none"
              />
            </div>

            <StudioSelect
              value={sort}
              ariaLabel={t.sortChallengesAria}
              align="end"
              options={[
                { value: 'difficulty_asc', label: t.sortEasiestFirst },
                { value: 'difficulty_desc', label: t.sortHardestFirst },
                { value: 'newest', label: t.sortNewest },
              ]}
              onChange={(val) => setSort(val)}
            />
          </div>
        </div>

        {/* Challenges Grid */}
        {loading ? (
          <div className="studio-surface flex min-h-[260px] items-center justify-center rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-inkmuted">
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              <span>{t.loadingChallenges}</span>
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-accent/35 bg-accent/10 p-8 text-center">
            <AlertCircle className="h-6 w-6 text-accent" />
            <div>
              <p className="text-sm font-semibold text-ink">{t.loadChallengesErrTitle}</p>
              <p className="mt-1 text-xs text-inkmuted">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => void fetchChallenges()}
              className="inline-flex items-center gap-1.5 rounded-full border studio-border bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-elevated"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t.retryLabel}</span>
            </button>
          </div>
        ) : challenges.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed studio-border p-8 text-center">
            <Sparkles className="h-5 w-5 text-inkfaint" />
            <p className="text-sm text-ink">{t.noChallengesMatch}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {challenges.map((challenge, idx) => {
              const display = localizeChallenge(challenge, lang);
              return (
              <StudioSpotlightCard
                key={challenge.id}
                delay={Math.min(idx * 0.02, 0.22)}
                onClick={() => setSelectedChallenge(challenge)}
                accentBarClass={CHALLENGE_ACCENT_BY_DIFF[challenge.difficulty].rail}
                cornerAuraClass={CHALLENGE_ACCENT_BY_DIFF[challenge.difficulty].aura}
                className="cursor-pointer p-4 text-start sm:p-5"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <LevelPips
                      level={challenge.difficulty}
                      label={t.difficultyArena[challenge.difficulty]}
                    />
                    <span className="inline-flex items-center gap-1 rounded-md border studio-border bg-elevated px-2 py-0.5 text-[10px] text-inkmuted">
                      <Terminal className="h-3 w-3 text-inkfaint" />
                      {formatIndex(challenge.outputCount, lang)} {t.logsSuffix}
                    </span>
                  </div>

                  <h2 dir="auto" className="font-display text-sm font-bold text-ink transition group-hover:text-accent sm:text-[15px]">
                    {display.title}
                  </h2>
                  <p dir="auto" className="mt-1.5 line-clamp-2 text-xs leading-[1.85] text-inkmuted rtl:leading-[2.05]">
                    {display.description}
                  </p>

                  <pre
                    dir="ltr"
                    className="mt-3.5 max-h-24 overflow-hidden rounded-xl border studio-border bg-codebg p-3 text-left font-mono text-[11px] leading-[1.65] text-inkmuted"
                  >
                    {challenge.code}
                  </pre>
                </div>

                <div className="mt-4 flex items-center justify-between border-t studio-border pt-3 text-[11px] text-inkmuted">
                  <span className="rounded-md border studio-border bg-elevated px-2 py-0.5 text-[10px] font-semibold text-inkmuted">
                    {t.challengeCardIndexPrefix} {formatIndex(idx + 1, lang)}
                  </span>

                  <span className="inline-flex items-center gap-1 font-semibold text-accent group-hover:underline">
                    <span>{t.solveChallengeCta}</span>
                    <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                  </span>
                </div>
              </StudioSpotlightCard>
              );
            })}
          </div>
        )}

        <ChallengeModal
          challenge={selectedChallenge}
          onClose={() => setSelectedChallenge(null)}
          onSolved={handleSolved}
          onVisualizeWhy={(code, title) => {
            setSelectedChallenge(null);
            onVisualizeWhy(code, title);
          }}
        />

        <CreateChallengeModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={(created) => {
            const filterChanged =
              (difficulty !== 'ALL' && created.difficulty !== difficulty) ||
              search.trim().length > 0;
            if (difficulty !== 'ALL' && created.difficulty !== difficulty) {
              setDifficulty('ALL');
            }
            if (search.trim().length > 0) {
              setSearch('');
            }
            if (!filterChanged) {
              void fetchChallenges();
            }
          }}
        />
      </div>
    </div>
  );
}
