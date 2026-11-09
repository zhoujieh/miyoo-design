// Copyright (c) MiYoo.

'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import zhCN from '@astryxdesign/core/locales/zh-CN.generated.js';
import {componentRuntimeZhCN} from '../lib/i18n/component-runtime.zh-CN';
import {type MessageValues, type SiteLocale} from '../lib/i18n/locale';
import {
  getBrowserLocale,
  getServerLocale,
  setBrowserLocale,
  subscribeToLocale,
} from '../lib/i18n/localeStore';
import {translate} from '../lib/i18n/previewMessages';
import {LocaleContext} from './LocaleContext';
import {LocalizedFeedback} from './LocalizedFeedback';

const messages = {'zh-CN': {...zhCN, ...componentRuntimeZhCN}};
const ignoreChange = () => {};

/** Shared static apps consume source catalogs without docsite build registries. */
export function PreviewLocaleScope({
  children,
  locale,
  dir,
  setLocale = ignoreChange,
  ready = true,
  builtinContent = true,
}: {
  children: ReactNode;
  locale: SiteLocale;
  ready?: boolean;
  builtinContent?: boolean;
  dir?: 'ltr' | 'rtl';
  setLocale?: (locale: SiteLocale) => void;
}) {
  const t = useCallback(
    (message: string, values?: MessageValues) =>
      translate(message, locale, values),
    [locale],
  );
  const value = useMemo(
    () => ({locale, setLocale, t, ready, builtinContent}),
    [locale, setLocale, t, ready, builtinContent],
  );
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <LocaleContext value={value}>
      <InternationalizationProvider
        locale={locale}
        dir={dir}
        messages={messages}>
        {children}
      </InternationalizationProvider>
    </LocaleContext>
  );
}

export function PreviewLocaleProvider({
  children,
  ready = true,
  feedback = true,
}: {
  children: ReactNode;
  ready?: boolean;
  feedback?: boolean;
}) {
  const selectedLocale = useSyncExternalStore(
    subscribeToLocale,
    getBrowserLocale,
    getServerLocale,
  );
  const locale = ready ? selectedLocale : getServerLocale();
  return (
    <PreviewLocaleScope
      locale={locale}
      ready={ready}
      setLocale={setBrowserLocale}>
      {feedback && <LocalizedFeedback enabled={ready} />}
      {children}
    </PreviewLocaleScope>
  );
}
