import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import { runSimulation } from '../engine';
import { api, type ChallengeDTO, type Difficulty } from '../services/api';
import { useI18n } from '../context/I18nContext';
import { Editor } from './Editor';
import { StudioSelect } from './StudioSelect';

interface CreateChallengeModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (challenge: ChallengeDTO) => void;
}

const DEFAULT_CHALLENGE_CODE = `console.log('1');

setTimeout(() => console.log('2'), 0);

Promise.resolve().then(() => console.log('3'));

console.log('4');`;

export function CreateChallengeModal({
  open,
  onClose,
  onCreated,
}: CreateChallengeModalProps) {
  const { lang, t } = useI18n();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [code, setCode] = useState(DEFAULT_CHALLENGE_CODE);
  const [expectedLinesText, setExpectedLinesText] = useState('1\n4\n3\n2');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        setError(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleAutoDetectOutput = () => {
    setError(null);
    const sim = runSimulation(code);
    if (!sim.ok) {
      setError(sim.error?.message ?? 'Failed to simulate challenge code.');
      return;
    }
    const last = sim.steps[sim.steps.length - 1];
    const logs = last?.consoleLogs.map((l) => l.message) ?? [];
    if (logs.length === 0) {
      setError(t.noConsoleForChallengeErr);
      return;
    }
    setExpectedLinesText(logs.join('\n'));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const expectedOutput = expectedLinesText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (expectedOutput.length === 0) {
      setError(t.createAtLeastOneLineErr);
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.createChallenge({
        title: title.trim(),
        description: description.trim(),
        code,
        expectedOutput,
        difficulty,
      });
      onCreated(response.challenge);
      setTitle('');
      setDescription('');
      setDifficulty('MEDIUM');
      setCode(DEFAULT_CHALLENGE_CODE);
      setExpectedLinesText('1\n4\n3\n2');
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create challenge.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => {
        if (!submitting) handleClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="studio-surface-solid flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-panel-lift"
      >
        <div className="flex items-center justify-between border-b studio-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-accent" />
            <h2 className="font-display text-sm font-semibold text-ink">{t.createChallengeTitle}</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1 text-inkmuted hover:bg-elevated hover:text-ink"
            aria-label={lang === 'en' ? 'Close modal' : t.closeModalAria}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="studio-scroll space-y-4 overflow-y-auto p-4 text-start">
          <div className="relative z-20 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-ink">
                {t.challengeTitleLabel}
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.challengeTitlePlaceholder}
                className="w-full rounded-xl border studio-border bg-elevated px-3 py-2 text-xs text-ink placeholder-inkfaint focus:border-accent/55 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink">
                {t.challengeDiffLabel}
              </label>
              <StudioSelect
                value={difficulty}
                ariaLabel={t.challengeDiffLabel}
                fullWidth
                align="end"
                options={[
                  { value: 'EASY', label: t.difficultyArena.EASY },
                  { value: 'MEDIUM', label: t.difficultyArena.MEDIUM },
                  { value: 'HARD', label: t.difficultyArena.HARD },
                  { value: 'MIND_BENDING', label: t.difficultyArena.MIND_BENDING },
                ]}
                onChange={(val) => setDifficulty(val)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink">
              {t.challengeDescLabel}
            </label>
            <textarea
              required
              minLength={10}
              maxLength={600}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.challengeDescPlaceholder}
              className="w-full rounded-xl border studio-border bg-elevated px-3 py-2 text-xs text-ink placeholder-inkfaint focus:border-accent/55 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-ink">{t.challengeCodeLabel}</label>
              <button
                type="button"
                onClick={handleAutoDetectOutput}
                className="inline-flex items-center gap-1 rounded-full border border-cobalt/40 bg-cobalt/12 px-2.5 py-0.5 text-[11px] font-medium text-cobalt hover:bg-cobalt/20"
              >
                <Sparkles className="h-3 w-3" />
                <span>{t.autoDetectOutput}</span>
              </button>
            </div>
            <div className="h-44 overflow-hidden rounded-xl border studio-border">
              <Editor value={code} onChange={setCode} height="176px" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink">
              {t.expectedOutputLabel}{' '}
              <span className="text-inkfaint">{t.oneLinePerLog}</span>
            </label>
            <textarea
              required
              dir="ltr"
              rows={4}
              value={expectedLinesText}
              onChange={(e) => setExpectedLinesText(e.target.value)}
              className="w-full rounded-xl border studio-border bg-elevated px-3 py-2 font-mono text-xs text-ink focus:border-accent/55 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-accent/40 bg-accent/12 px-3 py-2 text-xs text-accent">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border studio-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-inkmuted hover:text-ink"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/45 bg-accent/15 px-4 py-1.5 text-xs font-semibold text-accent hover:bg-accent/25 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{t.publishChallengeBtn}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
