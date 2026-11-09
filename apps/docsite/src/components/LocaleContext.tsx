// Copyright (c) MiYoo.

'use client';

import {createContext, useContext} from 'react';
import {
  DEFAULT_LOCALE,
  type MessageValues,
  type SiteLocale,
} from '../lib/i18n/locale';
import {translate} from '../lib/i18n/baseMessages';

export type LocaleContextValue = {
  locale: SiteLocale;
  ready: boolean;
  builtinContent: boolean;
  setLocale: (locale: SiteLocale) => void;
  t: (message: string, values?: MessageValues) => string;
};

export const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  ready: true,
  builtinContent: true,
  setLocale: () => {},
  t: (message, values) => translate(message, DEFAULT_LOCALE, values),
});

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
