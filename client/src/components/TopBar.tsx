import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Code2,
  GitFork,
  Languages,
  Menu,
  Moon,
  Search,
  Share2,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { CODE_PRESETS, type CodePreset } from '../engine';
import { useI18n } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';
import {
  NavArenaMark,
  NavAtlasMark,
  NavSandboxMark,
} from './StudioLogos';

interface TopBarProps {
  showSandboxActions?: boolean;
  onSelectPreset?: (preset: CodePreset) => void;
  onOpenShare?: () => void;
  onOpenFork?: () => void;
  isSharedSnippet?: boolean;
  activeRoute: 'catalog' | 'topic' | 'sandbox' | 'challenges';
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

export function TopBar({
  showSandboxActions = false,
  onSelectPreset,
  onOpenShare,
  onOpenFork,
  isSharedSnippet = false,
  activeRoute,
  onNavigate,
  onOpenSearch,
}: TopBarProps) {
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPresetsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPresetsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setPresetsOpen(false);
    setMobileMenuOpen(false);
  }, [activeRoute]);

  const navItems: Array<{
    key: 'atlas' | 'sandbox' | 'arena';
    path: string;
    label: string;
    active: boolean;
    icon: JSX.Element;
  }> = [
    {
      key: 'atlas',
      path: '/',
      label: t.navExplore,
      active: activeRoute === 'catalog' || activeRoute === 'topic',
      icon: <NavAtlasMark className="h-3.5 w-3.5 text-cobalt" />,
    },
    {
      key: 'sandbox',
      path: '/sandbox',
      label: t.navSandbox,
      active: activeRoute === 'sandbox',
      icon: <NavSandboxMark className="h-3.5 w-3.5 text-accent" />,
    },
    {
      key: 'arena',
      path: '/challenges',
      label: t.navArena,
      active: activeRoute === 'challenges',
      icon: <NavArenaMark className="h-3.5 w-3.5 text-ochre" />,
    },
  ];

  const handleMobileNav = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b studio-border bg-canvas/88 backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.04)]">
      <div className="relative mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-6">
        {/* Brand Identity: Clean Editorial Wordmark (No Redundant Logo Icon) */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.975 }}
          onClick={() => handleMobileNav('/')}
          className="relative z-10 flex min-w-0 shrink items-center text-start md:max-w-[165px] md:shrink-0 lg:max-w-[235px]"
        >
          <div className="min-w-0">
            <div className="font-display truncate text-[14px] font-bold tracking-tight text-ink sm:text-[16px]">
              {t.brandName}
            </div>
            <div
              className={`truncate text-[10px] leading-tight text-inkfaint ${
                showSandboxActions ? 'hidden 2xl:block' : 'hidden lg:block'
              }`}
            >
              {t.brandTag}
            </div>
          </div>
        </motion.button>

        {/* Desktop & Tablet Segmented Workspace Nav — Centered normally, smoothly shifts toward brand when Sandbox actions appear */}
        <div
          className={
            showSandboxActions
              ? 'hidden min-w-0 flex-1 items-center justify-start md:flex md:ps-2 lg:ps-3'
              : 'pointer-events-none hidden md:absolute md:inset-0 md:flex md:items-center md:justify-center'
          }
        >
          <motion.nav
            layout
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            aria-label="Primary Modes"
            className="studio-surface pointer-events-auto flex items-center gap-1 rounded-full p-1"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.path)}
                className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full py-1.5 font-medium transition-colors ${
                  showSandboxActions
                    ? 'px-2 text-[11px] lg:px-3 lg:text-xs'
                    : 'px-3.5 text-xs'
                } ${item.active ? 'text-ink' : 'text-inkmuted hover:text-ink'}`}
              >
                {item.active && (
                  <motion.span
                    layoutId="topbar-nav-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="studio-elevated absolute inset-0 rounded-full shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              </button>
            ))}
          </motion.nav>
        </div>

        {/* End Utilities: Search, Sandbox Actions, Language, Theme, Mobile Drawer Toggle */}
        <div className="relative z-10 flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Mobile Search Icon */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t.searchTopics}
            className="flex h-7 w-7 items-center justify-center rounded-full border studio-border bg-surface text-inkmuted transition hover:border-accent/45 hover:text-ink sm:h-8 sm:w-8 md:hidden"
          >
            <Search className="h-3.5 w-3.5" />
          </button>

          {/* Desktop Search Pill */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t.searchTopics}
            className="hidden items-center gap-2 whitespace-nowrap rounded-full border studio-border bg-surface px-2.5 py-1.5 text-xs text-inkmuted transition hover:border-accent/45 hover:text-ink md:inline-flex lg:px-3"
          >
            <Search className="h-3.5 w-3.5 text-inkfaint" />
            <span className={showSandboxActions ? 'hidden 2xl:inline' : 'hidden lg:inline'}>
              {t.searchTopics}
            </span>
            <kbd
              dir="ltr"
              className={`rounded border studio-border bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-inkfaint ${
                showSandboxActions ? 'hidden xl:inline' : 'hidden lg:inline'
              }`}
            >
              ⌘K
            </kbd>
          </button>

          {showSandboxActions && onSelectPreset && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-label={t.presetsLabel}
                onClick={() => setPresetsOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border studio-border bg-surface px-2 py-1 text-xs font-medium text-ink transition hover:border-accent/45 sm:gap-1.5 sm:px-3 sm:py-1.5"
              >
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                <span className="hidden xl:inline">{t.presetsLabel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-inkmuted transition-transform ${
                    presetsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {presetsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="studio-surface-solid absolute end-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl shadow-panel-lift sm:w-80"
                  >
                    <div className="border-b studio-border px-3.5 py-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-inkmuted">
                        {t.presetsLabel}
                      </span>
                    </div>
                    <div className="studio-scroll max-h-80 overflow-y-auto p-1.5">
                      {CODE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          dir="ltr"
                          onClick={() => {
                            onSelectPreset(preset);
                            setPresetsOpen(false);
                          }}
                          className="flex w-full flex-col gap-0.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-elevated"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-ink">
                              <Code2 className="h-3.5 w-3.5 text-cobalt" />
                              {preset.title}
                            </span>
                            <span className="rounded border studio-border bg-elevated px-1.5 py-0.5 font-mono text-[9px] text-inkmuted">
                              {preset.category}
                            </span>
                          </div>
                          <p className="line-clamp-2 text-[11px] text-inkmuted">
                            {preset.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {showSandboxActions && isSharedSnippet && onOpenFork && (
            <button
              type="button"
              onClick={onOpenFork}
              aria-label={t.forkSnippet}
              title={t.forkSnippet}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-cobalt/40 bg-cobalt/12 px-2.5 py-1.5 text-xs font-medium text-cobalt transition hover:bg-cobalt/20 sm:inline-flex 2xl:px-3"
            >
              <GitFork className="h-3.5 w-3.5" />
              <span className="hidden 2xl:inline">{t.forkSnippet}</span>
            </button>
          )}

          {showSandboxActions && onOpenShare && (
            <button
              type="button"
              onClick={onOpenShare}
              aria-label={t.shareSnippet}
              title={t.shareSnippet}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/40 bg-accent/12 px-2.5 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/20 sm:inline-flex xl:px-3"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.shareSnippet}</span>
            </button>
          )}

          {/* Language Switcher (EN / فا) with Spring Detent Pill */}
          <div
            role="group"
            aria-label="Language Switcher"
            className="flex items-center rounded-full border studio-border bg-surface p-0.5"
          >
            <Languages
              className={`ms-1.5 me-1 h-3.5 w-3.5 text-inkfaint ${
                showSandboxActions ? 'hidden 2xl:block' : 'hidden xl:block'
              }`}
            />
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`relative rounded-full px-1.5 py-1 font-mono text-[10.5px] font-semibold transition sm:px-2.5 sm:text-[11px] ${
                lang === 'en' ? 'text-ink' : 'text-inkmuted hover:text-ink'
              }`}
            >
              {lang === 'en' && (
                <motion.span
                  layoutId="lang-detent-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-cobalt/35 bg-cobalt/15"
                />
              )}
              <span className="relative z-10">EN</span>
            </button>
            <button
              type="button"
              onClick={() => setLang('fa')}
              className={`relative rounded-full px-1.5 py-1 text-[10.5px] font-semibold transition sm:px-2.5 sm:text-[11px] ${
                lang === 'fa' ? 'text-ink' : 'text-inkmuted hover:text-ink'
              }`}
            >
              {lang === 'fa' && (
                <motion.span
                  layoutId="lang-detent-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-cobalt/35 bg-cobalt/15"
                />
              )}
              <span className="relative z-10">فا</span>
            </button>
          </div>

          {/* Top-to-Bottom Curtain Theme Toggle */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
            title={theme === 'dark' ? t.themeLight : t.themeDark}
            className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border studio-border bg-surface text-inkmuted transition hover:border-accent/45 hover:text-ink sm:h-8 sm:w-8"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ y: -14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 14, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-ochre" />
                ) : (
                  <Moon className="h-4 w-4 text-cobalt" />
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-7 w-7 items-center justify-center rounded-full border studio-border bg-surface text-inkmuted transition hover:text-ink sm:h-8 sm:w-8 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer (< md) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t studio-border bg-surface/95 md:hidden"
          >
            <div className="space-y-2 px-3 py-3">
              <div className="grid grid-cols-1 gap-1.5">
                {navItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleMobileNav(item.path)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                      item.active
                        ? 'border-accent/40 bg-elevated text-ink'
                        : 'studio-border bg-canvas/60 text-inkmuted hover:text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.active && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                  </button>
                ))}
              </div>

              {showSandboxActions && (onOpenShare || (isSharedSnippet && onOpenFork)) && (
                <div className="flex flex-wrap gap-2 border-t studio-border pt-2">
                  {onOpenShare && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenShare();
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-accent/40 bg-accent/12 px-3 py-2 text-xs font-medium text-accent"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>{t.shareSnippet}</span>
                    </button>
                  )}
                  {isSharedSnippet && onOpenFork && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenFork();
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cobalt/40 bg-cobalt/12 px-3 py-2 text-xs font-medium text-cobalt"
                    >
                      <GitFork className="h-3.5 w-3.5" />
                      <span>{t.forkSnippet}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
