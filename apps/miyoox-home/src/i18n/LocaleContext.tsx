// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type Locale = 'zh-CN' | 'en';

export interface LocalizedText {
  'zh-CN': string;
  en: string;
}

const LOCALE_STORAGE_KEY = 'miyoo-home-locale';

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'zh-CN';
  }
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh-CN') {
      return saved;
    }
  } catch {
    // Storage may be unavailable
  }
  return 'zh-CN';
}

interface LocaleContextValue {
  locale: Locale;
  isZh: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  pick: (text: LocalizedText) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({children}: {children: ReactNode}) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'zh-CN' ? 'en' : 'zh-CN');
  }, [locale, setLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title =
      locale === 'zh-CN'
        ? 'MiYoo（米由）— 设计工具、系统与真实日常产品'
        : 'MiYoo — Design Tools, System & Everyday Products';
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      isZh: locale === 'zh-CN',
      setLocale,
      toggleLocale,
      pick: (text: LocalizedText) => text[locale],
    }),
    [locale, setLocale, toggleLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used within LocaleProvider');
  }
  return ctx;
}
