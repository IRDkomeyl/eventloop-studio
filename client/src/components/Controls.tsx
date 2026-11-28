import { motion } from 'framer-motion';
import {
  Gauge,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Zap,
} from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { formatIndex } from '../utils/formatters';

interface ControlsProps {
  hasTrace: boolean;
  isDirty?: boolean;
  isPlaying: boolean;
  currentStepIndex: number;
  totalSteps: number;
  speedMs: number;
  onBuildAndRun?: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onSeekStep: (stepIndex: number) => void;
  onChangeSpeed: (ms: number) => void;
}

const BASE_SPEED_MS = 750;

export function Controls({
  hasTrace,
  isPlaying,
  currentStepIndex,
  totalSteps,
  speedMs,
  onBuildAndRun,
  onStepBack,
  onStepForward,
  onTogglePlay,
  onReset,
  onSeekStep,
  onChangeSpeed,
}: ControlsProps) {
  const { lang, t } = useI18n();
  const maxIndex = Math.max(0, totalSteps - 1);
  const canStepBack = hasTrace && currentStepIndex > 0;
  const canStepForward = hasTrace && currentStepIndex < maxIndex;
  const speedMultiplier = Math.min(
    4,
    Math.max(0.5, Math.round((BASE_SPEED_MS / speedMs) * 4) / 4)
  );

  return (
    <div className="flex flex-col gap-2.5 border-y studio-border bg-elevated/60 px-3.5 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {onBuildAndRun && (
            <>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onBuildAndRun}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/45 bg-accent/15 px-3.5 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/25"
                title={t.generateTrace}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>{t.generateTrace}</span>
              </motion.button>
              <div className="mx-0.5 hidden h-4 w-px bg-inkfaint/25 sm:block" />
            </>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onReset}
            disabled={!hasTrace}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-surface text-inkmuted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            title={t.resetStep}
            aria-label={lang === 'en' ? 'Reset' : t.resetStep}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onStepBack}
            disabled={!canStepBack}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-surface text-inkmuted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            title={t.stepBack}
            aria-label={lang === 'en' ? 'Step Back' : t.stepBack}
          >
            <SkipBack className="h-3.5 w-3.5 rtl:rotate-180" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={onTogglePlay}
            disabled={!hasTrace || totalSteps <= 1}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              isPlaying
                ? 'border-accent/55 bg-accent/22 text-accent'
                : 'border-cobalt/45 bg-cobalt/14 text-cobalt hover:bg-cobalt/22'
            }`}
            title={isPlaying ? t.pause : t.play}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>{t.pause}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>{t.play}</span>
              </>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onStepForward}
            disabled={!canStepForward}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-surface text-inkmuted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            title={t.stepForward}
            aria-label={lang === 'en' ? 'Step Forward' : t.stepForward}
          >
            <SkipForward className="h-3.5 w-3.5 rtl:rotate-180" />
          </motion.button>
        </div>

        {/* Speed Slider */}
        <div className="flex items-center gap-2 rounded-full border studio-border bg-surface px-2.5 py-1">
          <Gauge className="h-3.5 w-3.5 text-inkfaint" />
          <input
            type="range"
            min={0.5}
            max={4}
            step={0.25}
            value={speedMultiplier}
            onChange={(e) => {
              const factor = Number(e.target.value);
              onChangeSpeed(Math.round(BASE_SPEED_MS / factor));
            }}
            aria-label={lang === 'en' ? 'Animation speed' : t.animSpeedAria}
            title={`${t.speedLabel} (${speedMultiplier}x)`}
            className="studio-scrubber h-1.5 w-20 cursor-pointer appearance-none rounded-lg bg-elevated"
          />
          <span dir="ltr" className="min-w-[34px] text-right font-mono text-[11px] font-medium text-inkmuted">
            {speedMultiplier}x
          </span>
        </div>
      </div>

      {/* Step Progress Scrubber */}
      <div className="flex items-center gap-3">
        <span
          dir={lang === 'en' ? 'ltr' : undefined}
          className={`min-w-[84px] rounded-full border studio-border bg-surface px-2.5 py-0.5 text-center text-[11px] text-inkmuted ${
            lang === 'en' ? 'font-mono' : ''
          }`}
        >
          {lang === 'fa'
            ? hasTrace
              ? `فریم ${formatIndex(currentStepIndex + 1, lang)} / ${formatIndex(totalSteps, lang)}`
              : 'فریم ۰ / ۰'
            : hasTrace
              ? `Step ${currentStepIndex + 1} / ${totalSteps}`
              : 'Step 0 / 0'}
        </span>
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={hasTrace ? currentStepIndex : 0}
          disabled={!hasTrace || totalSteps <= 1}
          onChange={(e) => onSeekStep(Number(e.target.value))}
          aria-label={t.stepProgressAria}
          className="studio-scrubber h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-elevated disabled:cursor-not-allowed disabled:opacity-40"
        />
      </div>
    </div>
  );
}
