import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Code2,
  ExternalLink,
  Gauge,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  JS_TOPICS,
  getTopicBySlug,
  getTopicTrack,
  type TopicStep,
} from '../data/topics';
import { runSimulation, type SimulationResult } from '../engine';
import { localizeEngineExplanation } from '../engine/localizeTrace';
import { useI18n } from '../context/I18nContext';
import { ConsolePanel } from '../components/ConsolePanel';
import { Editor } from '../components/Editor';
import { LevelPips, PlainIntroMark } from '../components/StudioLogos';
import { StudioSelect } from '../components/StudioSelect';
import { VisualizerBoard } from '../components/VisualizerBoard';
import {
  DebounceThrottleVisualizer,
  DomEventFlowVisualizer,
  GeneratorStateVisualizer,
  MemoryModelVisualizer,
  ModuleGraphVisualizer,
  PatternFlowVisualizer,
  PrototypeChainVisualizer,
  ThisBindingVisualizer,
  TypeCoercionVisualizer,
} from '../components/visualizers/LanguageVisualizers';
import {
  ExecutionContextVisualizer,
  HoistingVisualizer,
  PromiseStateVisualizer,
  ScopeClosureVisualizer,
} from '../components/visualizers/RuntimeVisualizers';
import { SourceCodeView } from '../components/visualizers/SourceCodeView';
import {
  ExplanationBanner,
  FormattedProse,
  StudioPanel,
} from '../components/visualizers/StudioPanel';
import { formatIndex } from '../utils/formatters';

interface TopicPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 0.75, 1, 1.5, 2];

export function TopicPage({ slug, onNavigate }: TopicPageProps) {
  const { lang, t, pick } = useI18n();
  const topic = getTopicBySlug(slug) ?? JS_TOPICS[0];

  const [presetIndex, setPresetIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [sandboxCode, setSandboxCode] = useState('');
  const [sandboxLastRunCode, setSandboxLastRunCode] = useState('');
  const [sandboxSim, setSandboxSim] = useState<SimulationResult | null>(null);
  const [deepDiveTab, setDeepDiveTab] = useState<'mechanics' | 'mistakes' | 'qa'>('mechanics');
  const [openQaIdx, setOpenQaIdx] = useState<number | null>(0);

  const activePreset = topic.presets[presetIndex] ?? topic.presets[0];

  const siblingTopics = useMemo(() => {
    const currentTrack = getTopicTrack(topic.slug);
    return JS_TOPICS.filter((item) => getTopicTrack(item.slug) === currentTrack);
  }, [topic.slug]);

  useEffect(() => {
    setPresetIndex(0);
    setStepIndex(0);
    setIsPlaying(false);
    setSandboxOpen(false);
    setDeepDiveTab('mechanics');
    setOpenQaIdx(0);
  }, [topic.slug]);

  const builtInSim: SimulationResult | null = useMemo(() => {
    if (activePreset.steps && activePreset.steps.length > 0) return null;
    return runSimulation(activePreset.code);
  }, [activePreset]);

  const activeSim = sandboxOpen ? sandboxSim : builtInSim;

  const steps: TopicStep[] = useMemo(() => {
    if (activeSim) {
      return activeSim.steps.map((simStep) => ({
        activeLine: simStep.activeLine,
        explanation: {
          en: simStep.explanation,
          fa: localizeEngineExplanation(simStep.explanation, 'fa'),
        },
        consoleLogs: simStep.consoleLogs.map((c) => c.message),
        visual: {
          kind: topic.slug === 'async-await' ? 'async-await' : 'event-loop',
          simStep,
        },
      }));
    }
    return activePreset.steps ?? [];
  }, [activeSim, activePreset, topic.slug]);

  const totalSteps = steps.length;
  const clampedIdx = totalSteps > 0 ? Math.min(stepIndex, totalSteps - 1) : 0;
  const currentStep = steps[clampedIdx] ?? null;

  const handleOpenSandbox = useCallback(() => {
    setSandboxCode(activePreset.code);
    setSandboxLastRunCode(activePreset.code);
    setSandboxSim(runSimulation(activePreset.code));
    setSandboxOpen(true);
    setStepIndex(0);
    setIsPlaying(false);
  }, [activePreset.code]);

  const handleRunSandbox = useCallback(() => {
    const res = runSimulation(sandboxCode);
    setSandboxLastRunCode(sandboxCode);
    setSandboxSim(res);
    setStepIndex(0);
    setIsPlaying(res.steps.length > 1);
  }, [sandboxCode]);

  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    if (clampedIdx >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.round(950 / speedMultiplier);
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, clampedIdx, totalSteps, speedMultiplier]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.closest('.cm-editor') ||
          target.closest('[role="listbox"]') ||
          target.closest('[role="dialog"]'))
      ) {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && sandboxOpen && target.closest('.cm-editor')) {
          e.preventDefault();
          handleRunSandbox();
        }
        return;
      }

      if (document.querySelector('[role="dialog"], [role="listbox"]')) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (clampedIdx >= totalSteps - 1) setStepIndex(0);
        setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((p) => Math.min(totalSteps - 1, p + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((p) => Math.max(0, p - 1));
      } else if (e.key.toLowerCase() === 'r') {
        setIsPlaying(false);
        setStepIndex(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clampedIdx, totalSteps, sandboxOpen, handleRunSandbox]);

  const currentIdxInCatalog = JS_TOPICS.findIndex((item) => item.slug === topic.slug);
  const prevTopic = currentIdxInCatalog > 0 ? JS_TOPICS[currentIdxInCatalog - 1] : null;
  const nextTopic =
    currentIdxInCatalog >= 0 && currentIdxInCatalog < JS_TOPICS.length - 1
      ? JS_TOPICS[currentIdxInCatalog + 1]
      : null;

  const renderVisualStage = () => {
    if (!currentStep) {
      if (topic.supportsSandbox && (sandboxOpen || activeSim?.error)) {
        return (
          <VisualizerBoard
            step={null}
            error={activeSim?.error ?? null}
            totalSteps={0}
            compactHeader={true}
          />
        );
      }
      return null;
    }
    const v = currentStep.visual;

    switch (v.kind) {
      case 'event-loop':
      case 'async-await':
        return (
          <VisualizerBoard
            step={v.simStep}
            error={activeSim?.error ?? null}
            totalSteps={totalSteps}
            compactHeader={true}
          />
        );
      case 'hoisting':
        return <HoistingVisualizer data={v.data} />;
      case 'execution-context':
        return <ExecutionContextVisualizer data={v.data} />;
      case 'closures':
        return <ScopeClosureVisualizer data={v.data} mode="closures" />;
      case 'scope-chain':
        return <ScopeClosureVisualizer data={v.data} mode="scope-chain" />;
      case 'promises':
        return <PromiseStateVisualizer data={v.data} />;
      case 'this-keyword':
        return <ThisBindingVisualizer data={v.data} />;
      case 'type-coercion':
        return <TypeCoercionVisualizer data={v.data} />;
      case 'destructuring':
      case 'spread-rest':
        return <PatternFlowVisualizer data={v.data} />;
      case 'prototypal-inheritance':
        return <PrototypeChainVisualizer data={v.data} />;
      case 'reference-value':
      case 'heap-stack':
      case 'garbage-collection':
        return <MemoryModelVisualizer data={v.data} />;
      case 'generators':
        return <GeneratorStateVisualizer data={v.data} />;
      case 'event-delegation':
        return <DomEventFlowVisualizer data={v.data} />;
      case 'modules-imports':
        return <ModuleGraphVisualizer data={v.data} />;
      case 'debounce-throttle':
        return <DebounceThrottleVisualizer data={v.data} />;
      default:
        return null;
    }
  };

  return (
    <div className="studio-ambient min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-[1400px] px-3.5 py-5 sm:px-6 sm:py-6">
        {/* Top Track Pill Bar + Back Link */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border studio-border bg-surface px-3 py-1 text-xs font-medium text-inkmuted transition hover:border-accent/45 hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{t.backToAtlas}</span>
          </button>

          {/* Sibling Labs Quick Switcher (scrollable rail on narrow mobile) */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {siblingTopics.map((sib) => {
              const active = sib.slug === topic.slug;
              return (
                <button
                  key={sib.id}
                  type="button"
                  onClick={() => onNavigate(`/topic/${sib.slug}`)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-accent/45 bg-accent/14 text-accent'
                      : 'studio-border bg-surface text-inkmuted hover:text-ink'
                  }`}
                >
                  {pick(sib.title)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lab Header */}
        <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 text-start">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display rounded-lg border studio-border bg-elevated px-2 py-0.5 text-xs font-bold text-accent">
                {formatIndex(topic.number, lang)}
              </span>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-[28px]">
                {pick(topic.title)}
              </h1>
              <LevelPips
                level={topic.difficulty}
                label={t.difficultyLabels[topic.difficulty]}
              />
            </div>
            <p className="mt-2 max-w-3xl text-xs leading-[1.85] text-inkmuted sm:text-sm rtl:leading-[2.08]">
              <FormattedProse text={pick(topic.summary)} />
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="#theory"
              className="inline-flex items-center gap-1.5 rounded-full border studio-border bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-cobalt/45"
            >
              <BookOpen className="h-3.5 w-3.5 text-cobalt" />
              <span>{t.theoryBtn}</span>
            </a>
            <a
              href={topic.mdnUrl}
              target="_blank"
              rel="noreferrer"
              title={t.mdnBtn}
              aria-label={t.mdnBtn}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-surface text-inkmuted transition hover:text-ink"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Plain-Language Everyday Mental Model Callout (Accessible even outside JS!) */}
        <motion.div
          key={`plain-${topic.slug}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="studio-surface mb-5 flex items-start gap-3 rounded-2xl border-s-2 border-s-cobalt p-4 text-start shadow-panel-soft"
        >
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cobalt/35 bg-cobalt/12 text-cobalt">
            <PlainIntroMark className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-cobalt">
              {t.plainIntroLabel}
            </div>
            <p className="mt-1.5 text-xs leading-[1.88] text-ink sm:text-[13.5px] rtl:leading-[2.08]">
              <FormattedProse text={pick(topic.plainIntro)} />
            </p>
          </div>
        </motion.div>

        {/* Transport & Scenario Toolbar */}
        <div className="studio-surface relative z-20 mb-5 flex flex-col justify-between gap-3 rounded-2xl p-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {sandboxOpen ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSandboxOpen(false);
                    setStepIndex(0);
                    setIsPlaying(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border studio-border bg-elevated px-3 py-1.5 text-xs font-medium text-inkmuted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{t.closeSandbox}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRunSandbox}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent/45 bg-accent/15 px-3.5 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/25"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>{t.generateTrace}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSandboxCode(activePreset.code);
                    setSandboxLastRunCode(activePreset.code);
                    setSandboxSim(runSimulation(activePreset.code));
                    setStepIndex(0);
                    setIsPlaying(false);
                  }}
                  className="rounded-full border studio-border bg-surface px-3 py-1.5 text-xs text-inkmuted hover:text-ink"
                >
                  {t.resetCode}
                </button>
              </>
            ) : (
              <>
                {topic.presets.length > 1 ? (
                  <StudioSelect
                    value={presetIndex}
                    ariaLabel={t.selectExample}
                    options={topic.presets.map((p, idx) => ({
                      value: idx,
                      label: pick(p.label),
                    }))}
                    onChange={(nextIdx) => {
                      setPresetIndex(nextIdx);
                      setStepIndex(0);
                      setIsPlaying(false);
                    }}
                  />
                ) : (
                  <span className="rounded-full border studio-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-ink">
                    {pick(activePreset.label)}
                  </span>
                )}

                {topic.supportsSandbox && (
                  <button
                    type="button"
                    onClick={handleOpenSandbox}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/40 bg-cobalt/12 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt/20"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>{t.sandboxToggle}</span>
                  </button>
                )}
              </>
            )}
          </div>

          {/* Step Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border studio-border bg-elevated px-2.5 py-1 text-[11px] text-inkmuted ${
                lang === 'fa' ? '' : 'font-mono'
              }`}
            >
              {totalSteps > 0
                ? lang === 'fa'
                  ? `فریم ${formatIndex(clampedIdx + 1, lang)} / ${formatIndex(totalSteps, lang)}`
                  : `Step ${clampedIdx + 1} / ${totalSteps}`
                : '0 / 0'}
            </span>

            <input
              type="range"
              min={0}
              max={Math.max(0, totalSteps - 1)}
              value={clampedIdx}
              disabled={totalSteps <= 1}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIndex(Number(e.target.value));
              }}
              aria-label={t.stepProgressAria}
              className="studio-scrubber h-1.5 w-24 cursor-pointer appearance-none rounded-lg bg-elevated sm:w-40"
            />

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(0);
                }}
                disabled={clampedIdx === 0}
                aria-label={lang === 'en' ? 'Reset' : t.resetStep}
                title={t.resetStep}
                className="flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-elevated text-inkmuted transition hover:text-ink disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex((p) => Math.max(0, p - 1));
                }}
                disabled={clampedIdx <= 0}
                aria-label={lang === 'en' ? 'Step Back' : t.stepBack}
                title={t.stepBack}
                className="flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-elevated text-inkmuted transition hover:text-ink disabled:opacity-40"
              >
                <SkipBack className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    if (clampedIdx >= totalSteps - 1) setStepIndex(0);
                    setIsPlaying(true);
                  }
                }}
                disabled={totalSteps <= 1}
                aria-label={isPlaying ? t.pause : t.play}
                title={isPlaying ? t.pause : t.play}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/50 bg-accent/15 text-accent transition hover:bg-accent/25 disabled:opacity-40"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex((p) => Math.min(totalSteps - 1, p + 1));
                }}
                disabled={clampedIdx >= totalSteps - 1}
                aria-label={lang === 'en' ? 'Step Forward' : t.stepForward}
                title={t.stepForward}
                className="flex h-8 w-8 items-center justify-center rounded-full border studio-border bg-elevated text-inkmuted transition hover:text-ink disabled:opacity-40"
              >
                <SkipForward className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>

              <StudioSelect
                value={speedMultiplier}
                ariaLabel={t.animSpeedAria}
                size="sm"
                align="end"
                icon={<Gauge className="h-3.5 w-3.5" />}
                options={SPEED_OPTIONS.map((sp) => ({
                  value: sp,
                  label: `${sp}x`,
                  mono: true,
                }))}
                onChange={(nextSpeed) => setSpeedMultiplier(nextSpeed)}
              />
            </div>
          </div>
        </div>

        {sandboxOpen && (
          <div className="mb-4 rounded-xl border border-cobalt/35 bg-cobalt/10 px-4 py-2 text-center text-xs text-cobalt">
            {t.sandboxBanner}
          </div>
        )}

        {/* Side-by-Side 12-Col Developer Lab (Code + Console alongside Visual Stage) */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Start Pane (5 cols): Source Code / Sandbox + Console Stream */}
          <div className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:col-span-5">
            {sandboxOpen ? (
              <StudioPanel
                title={t.sandboxEditorHeader}
                tone="amber"
                rightSlot={
                  sandboxCode !== sandboxLastRunCode ? (
                    <span className="rounded-full border border-ochre/40 bg-ochre/12 px-2 py-0.5 text-[10px] text-ochre">
                      {t.modifiedBadge}
                    </span>
                  ) : undefined
                }
                bodyClassName="p-0"
              >
                <div className="h-64 sm:h-72">
                  <Editor
                    value={sandboxCode}
                    onChange={setSandboxCode}
                    activeLine={currentStep?.activeLine ?? null}
                    errorLine={activeSim?.error?.line ?? null}
                    height="100%"
                  />
                </div>
              </StudioPanel>
            ) : (
              <SourceCodeView
                title={t.sourceCodeHeader}
                code={activePreset.code}
                activeLine={currentStep?.activeLine ?? null}
                tone="amber"
              />
            )}

            {topic.slug !== 'event-loop' && topic.slug !== 'async-await' ? (
              <StudioPanel title={t.consoleHeader} tone="cobalt" bodyClassName="p-3">
                <div className="space-y-1 text-xs">
                  {!currentStep || currentStep.consoleLogs.length === 0 ? (
                    <div className="py-2 text-center text-inkfaint">
                      {t.noConsoleOutput}
                    </div>
                  ) : (
                    currentStep.consoleLogs.map((line, i) => (
                      <motion.div
                        key={`${i}-${line}`}
                        dir="ltr"
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 rounded-lg border studio-border bg-codebg px-3 py-1.5 font-mono text-cobalt"
                      >
                        <span className="select-none text-inkfaint">›</span>
                        <span className="break-all">{line}</span>
                      </motion.div>
                    ))
                  )}
                </div>
              </StudioPanel>
            ) : (
              <div className="studio-surface overflow-hidden rounded-2xl">
                <div className="h-44 sm:h-48">
                  <ConsolePanel
                    logs={
                      currentStep?.visual.kind === 'event-loop' ||
                      currentStep?.visual.kind === 'async-await'
                        ? currentStep.visual.simStep.consoleLogs
                        : []
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* End Pane (7 cols): Explanation Callout + Interactive Visual Stage */}
          <div className="min-w-0 space-y-4 lg:col-span-7">
            {currentStep && (
              <ExplanationBanner
                text={pick(currentStep.explanation)}
                stepKey={`${topic.slug}-${presetIndex}-${clampedIdx}-${lang}`}
              />
            )}

            {renderVisualStage()}
          </div>
        </div>

        {/* Previous / Next Lab Strip */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {prevTopic ? (
            <button
              type="button"
              onClick={() => onNavigate(`/topic/${prevTopic.slug}`)}
              className="studio-surface flex items-center justify-between rounded-2xl p-4 text-start transition hover:border-accent/40"
            >
              <div className="min-w-0">
                <div className="text-[11px] text-inkfaint">{t.previousTopic}</div>
                <div className="mt-0.5 truncate text-sm font-semibold text-ink">
                  {pick(prevTopic.title)}
                </div>
              </div>
              <ArrowLeft className="h-4 w-4 shrink-0 text-inkmuted rtl:rotate-180" />
            </button>
          ) : (
            <div />
          )}

          {nextTopic && (
            <button
              type="button"
              onClick={() => onNavigate(`/topic/${nextTopic.slug}`)}
              className="studio-surface flex items-center justify-between rounded-2xl p-4 text-start transition hover:border-accent/40"
            >
              <div className="min-w-0">
                <div className="text-[11px] text-inkfaint">{t.nextTopic}</div>
                <div className="mt-0.5 truncate text-sm font-semibold text-ink">
                  {pick(nextTopic.title)}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-inkmuted rtl:rotate-180" />
            </button>
          )}
        </div>

        {/* Tabbed Deep Dive Educational Section */}
        <section id="theory" className="mt-10 scroll-mt-20 border-t studio-border pt-8 text-start">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-display text-base font-bold text-ink">
              <Sparkles className="h-4 w-4 text-accent" />
              <span>
                {t.whatIsTitle}: {pick(topic.title)}
              </span>
            </div>

            <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full border studio-border bg-surface p-1">
              {(
                [
                  { id: 'mechanics', label: t.howItWorksTitle },
                  { id: 'mistakes', label: t.commonMistakesTitle },
                  { id: 'qa', label: t.interviewQuestionsTitle },
                ] as const
              ).map((tab) => {
                const active = deepDiveTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDeepDiveTab(tab.id)}
                    className={`relative shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                      active ? 'text-ink' : 'text-inkmuted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="deep-dive-tab"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-elevated shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="studio-surface rounded-2xl p-4 sm:p-6">
            {deepDiveTab === 'mechanics' && (
              <>
                <p className="text-sm leading-[1.88] text-inkmuted rtl:leading-[2.1]">
                  <FormattedProse text={pick(topic.theory.whatIs)} />
                </p>
                <ol className="mt-5 space-y-2.5">
                  {topic.theory.howItWorks.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border studio-border bg-elevated/50 px-3.5 py-3 text-xs leading-[1.85] text-ink rtl:leading-[2.08]"
                    >
                      <span
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cobalt/35 bg-cobalt/12 text-[10px] font-bold text-cobalt"
                      >
                        {formatIndex(idx + 1, lang)}
                      </span>
                      <span>
                        <FormattedProse text={pick(item)} />
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {deepDiveTab === 'mistakes' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {topic.theory.mistakes.map((mistake, idx) => (
                  <div
                    key={idx}
                    className="space-y-2.5 rounded-xl border studio-border bg-elevated/50 p-4"
                  >
                    <h4 className="flex items-center gap-1.5 text-xs font-bold text-ink">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-accent" />
                      <span>{pick(mistake.title)}</span>
                    </h4>
                    <div className="rounded-lg border border-accent/30 bg-accent/8 p-3 text-xs leading-[1.85] text-inkmuted rtl:leading-[2.05]">
                      <span className="font-semibold text-accent">
                        {t.problemLabel}:{' '}
                      </span>
                      <FormattedProse text={pick(mistake.problem)} />
                    </div>
                    <div className="rounded-lg border border-cobalt/30 bg-cobalt/8 p-3 text-xs leading-[1.85] text-inkmuted rtl:leading-[2.05]">
                      <span className="font-semibold text-cobalt">
                        {t.fixLabel}:{' '}
                      </span>
                      <FormattedProse text={pick(mistake.fix)} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {deepDiveTab === 'qa' && (
              <div className="space-y-2">
                {topic.theory.interviewQuestions.map((qa, idx) => {
                  const isOpen = openQaIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-xl border studio-border bg-elevated/50"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenQaIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-start text-xs font-semibold text-ink hover:bg-elevated/85"
                      >
                        <span className="flex items-center gap-2">
                          <HelpCircle className="h-3.5 w-3.5 shrink-0 text-cobalt" />
                          <span>
                            <FormattedProse text={pick(qa.question)} />
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-inkmuted transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="border-t studio-border bg-surface/65 px-4 py-3.5 text-xs leading-[1.85] text-inkmuted rtl:leading-[2.08]">
                              <FormattedProse text={pick(qa.answer)} />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Related Concepts */}
            <div className="mt-6 border-t studio-border pt-4">
              <div className="mb-2.5 text-xs font-semibold text-inkmuted">
                {t.relatedConceptsTitle}
              </div>
              <div className="flex flex-wrap gap-2">
                {topic.theory.relatedSlugs.map((relSlug) => {
                  const rel = getTopicBySlug(relSlug);
                  if (!rel) return null;
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onNavigate(`/topic/${rel.slug}`)}
                      className="inline-flex items-center gap-1.5 rounded-full border studio-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-accent/45"
                    >
                      <span>{pick(rel.title)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
