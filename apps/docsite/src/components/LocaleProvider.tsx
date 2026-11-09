// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import zhCN from '@astryxdesign/core/locales/zh-CN.generated.js';
import {componentRuntimeZhCN} from '../lib/i18n/component-runtime.zh-CN';
import {
  DEFAULT_LOCALE,
  type MessageValues,
  type SiteLocale,
} from '../lib/i18n/locale';
import {translate} from '../lib/i18n/messages';
import {
  getBrowserLocale,
  getServerLocale,
  setBrowserLocale,
  subscribeToLocale,
} from '../lib/i18n/localeStore';

type LocaleContextValue = {
  locale: SiteLocale;
  setLocale: (locale: SiteLocale) => void;
  t: (message: string, values?: MessageValues) => string;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (message, values) => translate(message, DEFAULT_LOCALE, values),
});
const componentMessages = {'zh-CN': {...zhCN, ...componentRuntimeZhCN}};

export function LocaleProvider({children}: {children: ReactNode}) {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getBrowserLocale,
    getServerLocale,
  );
  return (
    <LocaleScope locale={locale} setLocale={setBrowserLocale}>
      {children}
    </LocaleScope>
  );
}

const ignoreLocaleChange = () => {};

/** A controlled scope also works in an opaque preview iframe without storage. */
export function LocaleScope({
  children,
  locale,
  setLocale = ignoreLocaleChange,
}: {
  children: ReactNode;
  locale: SiteLocale;
  setLocale?: (locale: SiteLocale) => void;
}) {
  const t = useCallback(
    (message: string, values?: MessageValues) =>
      translate(message, locale, values),
    [locale],
  );
  const value = useMemo(() => ({locale, setLocale, t}), [locale, setLocale, t]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LocaleContext value={value}>
      <InternationalizationProvider
        locale={locale}
        messages={componentMessages}>
        {children}
      </InternationalizationProvider>
    </LocaleContext>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

/** A small client leaf for text authored by otherwise static Server Components. */
export function LocalizedText({
  children,
  values,
}: {
  children: string;
  values?: MessageValues;
}) {
  const {t} = useLocale();
  return <>{t(children, values)}</>;
}
