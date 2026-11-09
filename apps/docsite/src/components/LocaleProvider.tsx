// Copyright (c) Meta Platforms, Inc. and affiliates.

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
import {translate} from '../lib/i18n/messages';
import {LocaleContext, useLocale} from './LocaleContext';
import {LocalizedFeedback} from './LocalizedFeedback';
export {useLocale} from './LocaleContext';
import {
  getBrowserLocale,
  getServerLocale,
  setBrowserLocale,
  subscribeToLocale,
} from '../lib/i18n/localeStore';

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

const componentMessages = {'zh-CN': {...zhCN, ...componentRuntimeZhCN}};

export function LocaleProvider({children}: {children: ReactNode}) {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getBrowserLocale,
    getServerLocale,
  );
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  return (
    <LocaleScope locale={locale} ready={ready} setLocale={setBrowserLocale}>
      <LocalizedFeedback />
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
  ready = true,
  builtinContent = true,
}: {
  children: ReactNode;
  locale: SiteLocale;
  ready?: boolean;
  builtinContent?: boolean;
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
        messages={componentMessages}>
        {children}
      </InternationalizationProvider>
    </LocaleContext>
  );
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
