import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { UI_STRINGS, type Language, type UiDictionary } from '../data/uiStrings';

export interface LocalizedText {
  en: string;
  fa: string;
}

interface I18nContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  t: UiDictionary;
  pick: (text: LocalizedText | string) => string;
}

const STORAGE_KEY = 'eventloop-studio-lang';

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fa' || saved === 'en') return saved;
  } catch {
    // Ignore storage access failures
  }
  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(getInitialLang);
  const dir = lang === 'fa' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access failures
    }
  }, [lang, dir]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'fa' : 'en'));
  }, []);

  const pick = useCallback(
    (text: LocalizedText | string): string => {
      if (typeof text === 'string') return text;
      return lang === 'fa' ? text.fa : text.en;
    },
    [lang]
  );

  return (
    <I18nContext.Provider
      value={{
        lang,
        dir,
        isRtl: lang === 'fa',
        setLang,
        toggleLang,
        t: UI_STRINGS[lang],
        pick,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
