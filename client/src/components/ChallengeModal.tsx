import { useEffect, useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  GripVertical,
  Keyboard,
  ListOrdered,
  Loader2,
  Lock,
  Plus,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { api, type ChallengeDTO, type VerifyChallengeResponse } from '../services/api';
import { useI18n } from '../context/I18nContext';
import { localizeChallenge } from '../data/challengeTranslations';
import { formatIndex } from '../utils/formatters';
import { Editor } from './Editor';
import { LevelPips } from './StudioLogos';

interface ChallengeModalProps {
  challenge: ChallengeDTO | null;
  onClose: () => void;
  onSolved: (challengeId: string, newSolvedCount: number) => void;
  onVisualizeWhy: (code: string, title: string) => void;
}

interface DraggableLineItem {
  key: string;
  text: string;
}

export function ChallengeModal({
  challenge,
  onClose,
  onSolved,
  onVisualizeWhy,
}: ChallengeModalProps) {
  const { lang, t } = useI18n();
  const [inputMode, setInputMode] = useState<'reorder' | 'type'>('reorder');
  const [orderedItems, setOrderedItems] = useState<DraggableLineItem[]>([]);
  const [typedLines, setTypedLines] = useState<string[]>(['']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyChallengeResponse | null>(null);

  useEffect(() => {
    if (!challenge) return;
    setOrderedItems(
      challenge.shuffledOutputs.map((text, idx) => ({
        key: `${challenge.id}-opt-${idx}-${text}`,
        text,
      }))
    );
    setTypedLines(Array.from({ length: Math.max(1, challenge.outputCount) }, () => ''));
    setResult(null);
    setError(null);
    setInputMode('reorder');
  }, [challenge]);

  useEffect(() => {
    if (!challenge) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [challenge, submitting, onClose]);

  if (!challenge) return null;

  const display = localizeChallenge(challenge, lang);

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= orderedItems.length) return;
    const next = [...orderedItems];
    [next[index], next[target]] = [next[target], next[index]];
    setOrderedItems(next);
  };

  const handleSubmit = async () => {
    if (inputMode === 'type') {
      const hasBlank = typedLines.some((l) => l.trim().length === 0);
      if (hasBlank) {
        setError(t.emptyLinesErr);
        return;
      }
    }

    const prediction =
      inputMode === 'reorder'
        ? orderedItems.map((i) => i.text)
        : typedLines.map((l) => l.trim());

    if (prediction.length === 0) {
      setError(t.atLeastOneLineErr);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await api.verifyChallenge(challenge.id, prediction);
      setResult(response);
      if (response.correct) {
        onSolved(challenge.id, response.solvedCount);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => {
        if (!submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2.5 backdrop-blur-sm sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="studio-surface-solid flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl shadow-panel-lift"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b studio-border px-4 py-3 text-start sm:px-5 sm:py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <LevelPips
                level={challenge.difficulty}
                label={t.difficultyArena[challenge.difficulty]}
              />
              <h2 dir="auto" className="font-display text-sm font-bold text-ink sm:text-base">{display.title}</h2>
            </div>
            <p dir="auto" className="mt-1 text-xs text-inkmuted">{display.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-inkmuted transition hover:bg-elevated hover:text-ink"
            aria-label={t.closeChallengeAria}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body Split */}
        <div className="studio-scroll grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-2">
          {/* Code & Locked Run Button */}
          <div className="flex flex-col border-b studio-border lg:border-b-0 lg:border-e">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b studio-border bg-elevated/65 px-4 py-2">
              <span dir="ltr" className="font-mono text-xs text-ink">
                {t.readOnlyBadge}
              </span>
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border studio-border bg-surface px-3 py-1 text-[11px] font-medium text-inkfaint"
              >
                <Lock className="h-3 w-3 text-accent" />
                <span>{t.runLocked}</span>
              </button>
            </div>
            <div className="h-[220px] flex-1 sm:h-[300px] lg:h-[360px]">
              <Editor value={challenge.code} readOnly height="100%" />
            </div>
          </div>

          {/* Prediction Workspace */}
          <div className="flex flex-col gap-3 p-4 text-start">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
                  {t.predictHeading}
                </h3>
                <p className="text-[11px] text-inkmuted">
                  {t.predictSubPrefix} {formatIndex(challenge.outputCount, lang)} {t.predictSubSuffix}
                </p>
              </div>

              <div className="flex rounded-full border studio-border bg-elevated p-0.5">
                <button
                  type="button"
                  onClick={() => setInputMode('reorder')}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    inputMode === 'reorder'
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-inkmuted hover:text-ink'
                  }`}
                >
                  <ListOrdered className="h-3 w-3" />
                  <span>{t.dragReorderMode}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('type')}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    inputMode === 'type'
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-inkmuted hover:text-ink'
                  }`}
                >
                  <Keyboard className="h-3 w-3" />
                  <span>{t.typeLinesMode}</span>
                </button>
              </div>
            </div>

            {inputMode === 'reorder' ? (
              <Reorder.Group
                axis="y"
                values={orderedItems}
                onReorder={setOrderedItems}
                className="space-y-1.5"
              >
                {orderedItems.map((item, idx) => (
                  <Reorder.Item
                    key={item.key}
                    value={item}
                    className="flex cursor-grab items-center justify-between gap-2 rounded-xl border studio-border bg-elevated/65 px-3 py-2 active:cursor-grabbing"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <GripVertical className="h-3.5 w-3.5 shrink-0 text-inkfaint" />
                      <span dir="ltr" className="w-5 font-mono text-[11px] text-inkfaint">
                        {idx + 1}.
                      </span>
                      <span dir="ltr" className="truncate font-mono text-xs text-ink">
                        {item.text}
                      </span>
                    </div>

                    <div
                      className="flex shrink-0 items-center gap-1"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-lg border studio-border bg-surface p-1 text-inkmuted hover:text-ink disabled:opacity-30"
                        aria-label={`Move line ${idx + 1} up`}
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === orderedItems.length - 1}
                        className="rounded-lg border studio-border bg-surface p-1 text-inkmuted hover:text-ink disabled:opacity-30"
                        aria-label={`Move line ${idx + 1} down`}
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            ) : (
              <div className="space-y-2">
                {typedLines.map((line, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span dir="ltr" className="w-5 text-right font-mono text-[11px] text-inkfaint">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      value={line}
                      onChange={(e) => {
                        const next = [...typedLines];
                        next[idx] = e.target.value;
                        setTypedLines(next);
                      }}
                      placeholder={`Output line #${idx + 1}`}
                      className="min-w-0 flex-1 rounded-xl border studio-border bg-elevated px-3 py-1.5 font-mono text-xs text-ink placeholder-inkfaint focus:border-accent/55 focus:outline-none"
                    />
                    {typedLines.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setTypedLines((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-lg border studio-border bg-elevated p-1.5 text-inkmuted hover:text-accent"
                        aria-label="Remove line"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setTypedLines((prev) => [...prev, ''])}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed studio-border px-3 py-1 text-[11px] text-inkmuted hover:text-ink"
                >
                  <Plus className="h-3 w-3" />
                  <span>{t.addOutputLine}</span>
                </button>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-accent/40 bg-accent/12 px-3 py-2 text-xs text-accent">
                {error}
              </div>
            )}

            {/* Submit & Visualize Why Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/45 bg-accent/16 px-4 py-2 text-xs font-semibold text-accent transition hover:bg-accent/25 disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>{t.submitPrediction}</span>
              </motion.button>

              {result && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onVisualizeWhy(challenge.code, challenge.title)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/45 bg-cobalt/16 px-4 py-2 text-xs font-semibold text-cobalt transition hover:bg-cobalt/25"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{t.visualizeWhy}</span>
                </motion.button>
              )}
            </div>

            {/* Result Verdict */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border p-3.5 ${
                  result.correct
                    ? 'border-cobalt/45 bg-cobalt/12'
                    : 'border-accent/45 bg-accent/12'
                }`}
              >
                <div className="flex items-center gap-2">
                  {result.correct ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-cobalt" />
                      <span className="text-xs font-semibold text-cobalt">
                        {t.correctVerdict}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 shrink-0 text-accent" />
                      <span className="text-xs font-semibold text-accent">
                        {t.wrongVerdictPrefix} #{formatIndex(result.firstMismatchIndex + 1, lang)}.
                      </span>
                    </>
                  )}
                </div>

                {!result.correct && (
                  <div dir="ltr" className="mt-3 grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-2">
                    <div className="rounded-xl border studio-border bg-codebg p-2.5">
                      <div className="mb-1 text-[10px] uppercase text-inkfaint">
                        {t.yourPrediction}
                      </div>
                      {result.submittedOutput.map((line, i) => (
                        <div
                          key={i}
                          className={
                            line.trim() === result.expectedOutput[i]?.trim()
                              ? 'text-cobalt'
                              : 'text-accent'
                          }
                        >
                          {i + 1}. {line}
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border studio-border bg-codebg p-2.5">
                      <div className="mb-1 text-[10px] uppercase text-inkfaint">
                        {t.actualOutput}
                      </div>
                      {result.expectedOutput.map((line, i) => (
                        <div key={i} className="text-ink">
                          {i + 1}. {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
