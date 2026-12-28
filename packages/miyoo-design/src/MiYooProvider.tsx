// Copyright (c) MiYoo.

'use client';

import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from 'react';
import {MotionConfig} from 'motion/react';
import {
  InternationalizationProvider,
  type CalendarSystem,
  type Catalog,
  type Locale,
  type Overrides,
  type ProviderMessagesByLocale,
  type RuntimeCatalog,
} from '@astryxdesign/core/i18n';
import zhCN from '@astryxdesign/core/locales/zh-CN.generated.js';
import {Theme} from '@astryxdesign/core/theme';
import {miyooTheme} from './miyooTheme.js';

const DEFAULT_LOCALE: Locale = 'zh-CN';
const DEFAULT_MESSAGES: ProviderMessagesByLocale = {'zh-CN': zhCN};

function mergeZhCNCatalog(
  base: RuntimeCatalog,
  consumer: Catalog | RuntimeCatalog,
): Catalog | RuntimeCatalog {
  const hasRichEntry = Object.values(consumer).some(
    entry => typeof entry !== 'string',
  );
  if (!hasRichEntry) {
    return {...base, ...(consumer as RuntimeCatalog)};
  }
  const merged: Catalog = {};
  for (const [key, value] of Object.entries(base)) {
    merged[key] = {defaultMessage: value};
  }
  for (const [key, value] of Object.entries(consumer)) {
    merged[key] = typeof value === 'string' ? {defaultMessage: value} : value;
  }
  return merged;
}

export interface MiYooThemeContextValue {
  theme: ComponentProps<typeof Theme>['theme'];
  mode: ComponentProps<typeof Theme>['mode'];
  reducedMotion: 'user' | 'always' | 'never';
  locale: Locale;
  messages?: ProviderMessagesByLocale;
  overrides?: Overrides;
  dir?: 'ltr' | 'rtl';
  calendar?: CalendarSystem;
}

const MiYooThemeContext = createContext<MiYooThemeContextValue | null>(null);

/** Reads the nearest MiYooProvider theme, mode, reducedMotion, and i18n settings, or `null` when outside a provider. */
export function useMiYooTheme(): MiYooThemeContextValue | null {
  return useContext(MiYooThemeContext);
}

export interface MiYooProviderProps {
  children: ReactNode;
  mode?: ComponentProps<typeof Theme>['mode'];
  theme?: ComponentProps<typeof Theme>['theme'];
  /** Controls global reduced-motion behavior for motion primitives. Defaults to `'user'`. */
  reducedMotion?: 'user' | 'always' | 'never';
  /** BCP 47 locale tag passed to InternationalizationProvider. Defaults to `'zh-CN'`. */
  locale?: Locale;
  /** Additional message catalogs merged with the built-in `zh-CN` catalog (consumer entries take precedence). */
  messages?: ProviderMessagesByLocale;
  /** Sparse per-locale message overrides passed to InternationalizationProvider. */
  overrides?: Overrides;
  /** Explicit text direction override forwarded to InternationalizationProvider. */
  dir?: 'ltr' | 'rtl';
  /** Calendar system forwarded to InternationalizationProvider. */
  calendar?: CalendarSystem;
}

/** Applies a MiYoo package theme (defaulting to `miyooTheme`), i18n context (defaulting to `zh-CN`), and MotionConfig to an application subtree. */
export function MiYooProvider({
  children,
  mode = 'system',
  theme = miyooTheme,
  reducedMotion = 'user',
  locale = DEFAULT_LOCALE,
  messages,
  overrides,
  dir,
  calendar,
}: MiYooProviderProps) {
  const mergedMessages = useMemo<ProviderMessagesByLocale>(() => {
    if (!messages) {
      return DEFAULT_MESSAGES;
    }
    const consumerZhCN = messages['zh-CN'];
    return {
      ...messages,
      'zh-CN': consumerZhCN ? mergeZhCNCatalog(zhCN, consumerZhCN) : zhCN,
    };
  }, [messages]);

  const value = useMemo<MiYooThemeContextValue>(
    () => ({
      theme,
      mode,
      reducedMotion,
      locale,
      messages,
      overrides,
      dir,
      calendar,
    }),
    [theme, mode, reducedMotion, locale, messages, overrides, dir, calendar],
  );

  return (
    <MiYooThemeContext.Provider value={value}>
      <InternationalizationProvider
        locale={locale}
        messages={mergedMessages}
        overrides={overrides}
        dir={dir}
        calendar={calendar}>
        <MotionConfig reducedMotion={reducedMotion}>
          <Theme theme={theme} mode={mode}>
            {children}
          </Theme>
        </MotionConfig>
      </InternationalizationProvider>
    </MiYooThemeContext.Provider>
  );
}
