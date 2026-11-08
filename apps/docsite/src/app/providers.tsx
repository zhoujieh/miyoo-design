// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {createContext, useContext, useEffect, useState} from 'react';
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import zhCN from '../../../../packages/core/locales/zh-CN.json';
import {
  DEFAULT_SITE_LOCALE,
  SITE_LOCALE_STORAGE_KEY,
  isSiteLocale,
  siteText,
  type SiteLocale,
} from '../lib/siteI18n';
import Link from 'next/link';
import {Theme} from '@astryxdesign/core/theme';
import {LinkProvider} from '@astryxdesign/core/Link';
import {astryxTheme} from '../themes/astryx';

type ThemeMode = 'light' | 'dark';

const ThemeModeContext = createContext<{
  /** Resolved color mode for UI consumers (toggle icon, ColorSwatch). */
  mode: ThemeMode;
  /**
   * Raw, system-aware mode for theme rendering. Stays 'system' on the first
   * paint so nested <Theme> scopes keep `color-scheme: light dark` and their
   * light-dark() tokens follow the OS preference — no flash before the OS mode
   * resolves (#2713).
   */
  themeMode: 'system' | ThemeMode;
  toggleMode: () => void;
}>({
  mode: 'light',
  themeMode: 'system',
  toggleMode: () => {},
});

const SiteLocaleContext = createContext<{
  locale: SiteLocale;
  setLocale: (next: SiteLocale) => void;
  t: (english: string, chinese: string) => string;
  text: (english: string) => string;
}>({
  locale: DEFAULT_SITE_LOCALE,
  setLocale: () => {},
  t: (_english, chinese) => chinese,
  text: english => siteText(english, DEFAULT_SITE_LOCALE),
});

export function useSiteLanguage() {
  return useContext(SiteLocaleContext);
}

// Reuse the upstream Chinese translations for built-in component interactions.
const siteMessages = {'zh-CN': zhCN};

export function useThemeMode() {
  return useContext(ThemeModeContext);
}

export function Providers({children}: {children: React.ReactNode}) {
  const [siteLocale, setSiteLocale] = useState<SiteLocale>(DEFAULT_SITE_LOCALE);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(SITE_LOCALE_STORAGE_KEY);
      if (isSiteLocale(stored)) setSiteLocale(stored);
    } catch {
      // Storage is optional; the first-visit default remains Chinese.
    }
  }, []);

  // Keep the language preference synchronized across browser tabs.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SITE_LOCALE_STORAGE_KEY || event.key === null) {
        setSiteLocale(
          isSiteLocale(event.newValue) ? event.newValue : DEFAULT_SITE_LOCALE,
        );
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    document.documentElement.lang = siteLocale;
  }, [siteLocale]);

  const setLocale = (next: SiteLocale) => {
    setSiteLocale(next);
    try {
      window.localStorage.setItem(SITE_LOCALE_STORAGE_KEY, next);
    } catch {
      // Still switches language for the current visit.
    }
  };
  const t = (english: string, chinese: string) =>
    siteLocale === 'zh-CN' ? chinese : english;
  const text = (english: string) => siteText(english, siteLocale);
  // Start in 'system' so SSR and the first paint defer to the OS scheme via
  // reset.css's `color-scheme: light dark` + light-dark() tokens — no flash,
  // no script (#2713). The effect resolves it to a concrete 'light'/'dark'
  // (visually identical) and tracks OS changes until the user toggles.
  // A fully SSR-correct manual toggle would need a server-read cookie; left
  // out of scope here.
  const [mode, setMode] = useState<'system' | ThemeMode>('system');
  const [isManual, setIsManual] = useState(false);

  useEffect(() => {
    if (isManual) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setMode(mq.matches ? 'dark' : 'light');
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [isManual]);

  const toggleMode = () => {
    setIsManual(true);
    setMode(m => (m === 'dark' ? 'light' : 'dark'));
  };

  // Expose a concrete light/dark to consumers (toggle icons, ColorSwatch).
  // 'system' only survives the first render before the effect resolves it.
  const resolvedMode: ThemeMode = mode === 'dark' ? 'dark' : 'light';

  return (
    <SiteLocaleContext value={{locale: siteLocale, setLocale, t, text}}>
      <InternationalizationProvider locale={siteLocale} messages={siteMessages}>
        <ThemeModeContext value={{mode: resolvedMode, themeMode: mode, toggleMode}}>
          <Theme theme={astryxTheme} mode={mode}>
            <LinkProvider component={Link}>{children}</LinkProvider>
          </Theme>
        </ThemeModeContext>
      </InternationalizationProvider>
    </SiteLocaleContext>
  );
}
