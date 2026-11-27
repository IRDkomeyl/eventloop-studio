import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  CODE_PRESETS,
  runSimulation,
  type CodePreset,
  type SimulationResult,
} from './engine';
import { I18nProvider } from './context/I18nContext';
import { ThemeProvider } from './context/ThemeContext';
import { SearchModal } from './components/SearchModal';
import { ShareModal } from './components/ShareModal';
import { SmoothScroll } from './components/SmoothScroll';
import { TopBar } from './components/TopBar';
import { CatalogPage } from './pages/CatalogPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { TopicPage } from './pages/TopicPage';
import { api, type SnippetDTO } from './services/api';

function StudioShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { slug, topicSlug } = useParams<{ slug?: string; topicSlug?: string }>();

  const isChallenges = location.pathname.startsWith('/challenges');
  const isSandbox =
    location.pathname.startsWith('/sandbox') || location.pathname.startsWith('/s/');
  const isTopic = location.pathname.startsWith('/topic/');

  const activeRoute: 'catalog' | 'topic' | 'sandbox' | 'challenges' = isChallenges
    ? 'challenges'
    : isSandbox
      ? 'sandbox'
      : isTopic
        ? 'topic'
        : 'catalog';

  const [searchOpen, setSearchOpen] = useState(false);

  const [code, setCode] = useState<string>(CODE_PRESETS[0].code);
  const [simulation, setSimulation] = useState<SimulationResult>(() =>
    runSimulation(CODE_PRESETS[0].code)
  );
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);

  const [activeSnippet, setActiveSnippet] = useState<SnippetDTO | null>(null);
  const [snippetLoading, setSnippetLoading] = useState(false);
  const [snippetError, setSnippetError] = useState<string | null>(null);

  const [shareModalMode, setShareModalMode] = useState<'share' | 'fork' | null>(null);
  const justSavedSlugRef = useRef<string | null>(null);

  // Scroll to top when navigating between views/topics
  useEffect(() => {
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  // Global Cmd/Ctrl+K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load shared snippet when navigating to /s/:slug
  useEffect(() => {
    if (!slug) {
      justSavedSlugRef.current = null;
      setActiveSnippet(null);
      setSnippetError(null);
      setSnippetLoading(false);
      return;
    }

    if (justSavedSlugRef.current === slug) {
      return;
    }
    justSavedSlugRef.current = null;

    let cancelled = false;
    setSnippetLoading(true);
    setSnippetError(null);

    api
      .getSnippet(slug)
      .then((res) => {
        if (cancelled) return;
        setActiveSnippet(res.snippet);
        setCode(res.snippet.code);
        const sim = runSimulation(res.snippet.code);
        setSimulation(sim);
        setCurrentStepIndex(0);
        setIsDirty(false);
        setIsPlaying(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setActiveSnippet(null);
        setSnippetError(
          err instanceof Error ? err.message : 'Failed to load shared snippet.'
        );
      })
      .finally(() => {
        if (!cancelled) setSnippetLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Auto-play timer loop for Sandbox
  useEffect(() => {
    if (!isPlaying) return;
    const total = simulation.steps.length;
    if (total === 0 || currentStepIndex >= total - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStepIndex((prev) => Math.min(total - 1, prev + 1));
    }, speedMs);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, simulation.steps.length, speedMs]);

  const handleCodeChange = useCallback((nextCode: string) => {
    setCode(nextCode);
    setIsDirty(true);
    setIsPlaying(false);
  }, []);

  const handleBuildAndRun = useCallback(() => {
    const result = runSimulation(code);
    setSimulation(result);
    setCurrentStepIndex(0);
    setIsDirty(false);
    setIsPlaying(result.steps.length > 1);
  }, [code]);

  const handleSelectPreset = useCallback(
    (preset: CodePreset) => {
      setActiveSnippet(null);
      setSnippetError(null);
      setCode(preset.code);
      const result = runSimulation(preset.code);
      setSimulation(result);
      setCurrentStepIndex(0);
      setIsDirty(false);
      setIsPlaying(false);
      if (!location.pathname.startsWith('/sandbox')) {
        navigate('/sandbox');
      }
    },
    [location.pathname, navigate]
  );

  const handleVisualizeWhy = useCallback(
    (challengeCode: string) => {
      setActiveSnippet(null);
      setSnippetError(null);
      setCode(challengeCode);
      const result = runSimulation(challengeCode);
      setSimulation(result);
      setCurrentStepIndex(0);
      setIsDirty(false);
      setIsPlaying(result.steps.length > 1);
      navigate('/sandbox');
    },
    [navigate]
  );

  const handleStepBack = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleStepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) =>
      Math.min(Math.max(0, simulation.steps.length - 1), prev + 1)
    );
  }, [simulation.steps.length]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (currentStepIndex >= simulation.steps.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(true);
  }, [isPlaying, currentStepIndex, simulation.steps.length]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }, []);

  const handleSeekStep = useCallback(
    (index: number) => {
      setIsPlaying(false);
      const maxIndex = Math.max(0, simulation.steps.length - 1);
      setCurrentStepIndex(Math.min(maxIndex, Math.max(0, index)));
    },
    [simulation.steps.length]
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SmoothScroll />
      <TopBar
        showSandboxActions={activeRoute === 'sandbox'}
        onSelectPreset={handleSelectPreset}
        onOpenShare={() => setShareModalMode('share')}
        onOpenFork={() => setShareModalMode('fork')}
        isSharedSnippet={Boolean(activeSnippet)}
        activeRoute={activeRoute}
        onNavigate={(path) => navigate(path)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="min-w-0 flex-1">
        {activeRoute === 'challenges' ? (
          <ChallengesPage onVisualizeWhy={(c) => handleVisualizeWhy(c)} />
        ) : activeRoute === 'sandbox' ? (
          <PlaygroundPage
            code={code}
            onChangeCode={handleCodeChange}
            simulation={simulation}
            currentStepIndex={currentStepIndex}
            isDirty={isDirty}
            isPlaying={isPlaying}
            speedMs={speedMs}
            activeSnippet={activeSnippet}
            snippetLoading={snippetLoading}
            snippetError={snippetError}
            onBuildAndRun={handleBuildAndRun}
            onStepBack={handleStepBack}
            onStepForward={handleStepForward}
            onTogglePlay={handleTogglePlay}
            onReset={handleReset}
            onSeekStep={handleSeekStep}
            onChangeSpeed={setSpeedMs}
            onOpenFork={() => setShareModalMode('fork')}
          />
        ) : activeRoute === 'topic' ? (
          <TopicPage
            slug={topicSlug ?? 'event-loop'}
            onNavigate={(path) => navigate(path)}
          />
        ) : (
          <CatalogPage onNavigate={(path) => navigate(path)} />
        )}
      </main>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectPath={(path) => navigate(path)}
      />

      {shareModalMode !== null && (
        <ShareModal
          open={true}
          mode={shareModalMode}
          code={code}
          initialTitle={
            shareModalMode === 'fork' && activeSnippet
              ? `Fork of ${activeSnippet.title}`
              : activeSnippet?.title ?? 'EventLoop Experiment'
          }
          forkSlug={activeSnippet?.slug}
          onClose={() => setShareModalMode(null)}
          onSuccess={(savedSnippet, sharePath) => {
            justSavedSlugRef.current = savedSnippet.slug;
            setActiveSnippet(savedSnippet);
            navigate(sharePath);
          }}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <I18nProvider>
          <Routes>
            <Route path="/" element={<StudioShell />} />
            <Route path="/topic/:topicSlug" element={<StudioShell />} />
            <Route path="/sandbox" element={<StudioShell />} />
            <Route path="/s/:slug" element={<StudioShell />} />
            <Route path="/challenges" element={<StudioShell />} />
            <Route path="*" element={<StudioShell />} />
          </Routes>
        </I18nProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
