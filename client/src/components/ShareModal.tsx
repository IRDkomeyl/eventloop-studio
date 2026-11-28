import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, GitFork, Loader2, Share2, X } from 'lucide-react';
import { api, type SnippetDTO } from '../services/api';
import { useI18n } from '../context/I18nContext';

interface ShareModalProps {
  open: boolean;
  mode: 'share' | 'fork';
  code: string;
  initialTitle?: string;
  forkSlug?: string;
  onClose: () => void;
  onSuccess: (snippet: SnippetDTO, sharePath: string) => void;
}

export function ShareModal({
  open,
  mode,
  code,
  initialTitle = '',
  forkSlug,
  onClose,
  onSuccess,
}: ShareModalProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState(
    initialTitle ||
      (mode === 'fork' ? 'Forked EventLoop Snippet' : 'EventLoop Experiment')
  );
  const [authorName, setAuthorName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Cannot share empty code.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response =
        mode === 'fork' && forkSlug
          ? await api.forkSnippet(forkSlug, {
              title: title.trim() || undefined,
              code,
              authorName: authorName.trim() || undefined,
            })
          : await api.createSnippet({
              title: title.trim() || 'Untitled Snippet',
              code,
              authorName: authorName.trim() || undefined,
            });

      const fullUrl = `${window.location.origin}${response.sharePath}`;
      setShareUrl(fullUrl);
      await copyToClipboard(fullUrl);
      onSuccess(response.snippet, response.sharePath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save snippet.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => {
        if (!submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="studio-surface-solid w-full max-w-md overflow-hidden rounded-2xl shadow-panel-lift"
      >
        <div className="flex items-center justify-between border-b studio-border px-4 py-3">
          <div className="flex items-center gap-2">
            {mode === 'fork' ? (
              <GitFork className="h-4 w-4 text-cobalt" />
            ) : (
              <Share2 className="h-4 w-4 text-accent" />
            )}
            <h2 className="font-display text-sm font-semibold text-ink">
              {mode === 'fork' ? t.forkModalTitle : t.shareModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-inkmuted transition hover:bg-elevated hover:text-ink"
            aria-label={t.closeModalAria}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {shareUrl ? (
          <div className="space-y-4 p-4 text-start">
            <div className="rounded-xl border border-cobalt/35 bg-cobalt/12 p-3 text-xs text-cobalt">
              {t.shareSuccessBanner}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                readOnly
                value={shareUrl}
                className="min-w-0 flex-1 rounded-xl border studio-border bg-elevated px-3 py-2 font-mono text-xs text-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void copyToClipboard(shareUrl)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border studio-border bg-elevated px-3 py-2 text-xs font-medium text-ink transition hover:bg-surface"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-cobalt" />
                    <span>{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.copy}</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border studio-border bg-elevated px-4 py-1.5 text-xs font-medium text-ink hover:bg-surface"
              >
                {t.done}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-4 text-start">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">
                {t.snippetTitleLabel}
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Async/Await Microtask Ordering"
                className="w-full rounded-xl border studio-border bg-elevated px-3 py-2 text-xs text-ink placeholder-inkfaint focus:border-accent/55 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">
                {t.authorOptionalLabel}
              </label>
              <input
                type="text"
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Anonymous"
                className="w-full rounded-xl border studio-border bg-elevated px-3 py-2 text-xs text-ink placeholder-inkfaint focus:border-accent/55 focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-accent/40 bg-accent/12 px-3 py-2 text-xs text-accent">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border studio-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-inkmuted hover:text-ink"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/45 bg-accent/15 px-4 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/25 disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>
                  {mode === 'fork' ? t.createForkAndCopy : t.saveAndCopyLink}
                </span>
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
