// Copyright (c) MiYoo.

'use client';

import {useEffect, useState, type ReactNode} from 'react';
import {FloatingPortal, type FloatingPortalProps} from './FloatingPortal.js';
import {
  MiYooProvider,
  useMiYooTheme,
  type MiYooProviderProps,
} from './MiYooProvider.js';
import {miyooTheme} from './miyooTheme.js';

export interface OverlayPortalProps extends Omit<
  FloatingPortalProps,
  'children'
> {
  /** Content rendered inside the themed portal subtree. */
  children: ReactNode;
  /** Optional theme override. Defaults to the nearest MiYooProvider theme, then `miyooTheme`. */
  theme?: MiYooProviderProps['theme'];
  /** Optional color mode override. Inherits nearest provider mode, else observes `document.documentElement.dataset.theme`. */
  mode?: MiYooProviderProps['mode'];
  /** Optional reduced-motion override. Inherits nearest provider setting, else `'user'`. */
  reducedMotion?: MiYooProviderProps['reducedMotion'];
  /** Optional locale override. Inherits nearest provider locale, else `'zh-CN'`. */
  locale?: MiYooProviderProps['locale'];
  /** Optional message catalogs override. Inherits nearest provider messages. */
  messages?: MiYooProviderProps['messages'];
  /** Optional per-locale message overrides. Inherits nearest provider overrides. */
  overrides?: MiYooProviderProps['overrides'];
  /** Optional text direction override. Inherits nearest provider dir. */
  dir?: MiYooProviderProps['dir'];
  /** Optional calendar override. Inherits nearest provider calendar. */
  calendar?: MiYooProviderProps['calendar'];
}

function readDocumentThemeMode(): 'light' | 'dark' | undefined {
  if (typeof document === 'undefined') {
    return undefined;
  }
  const value = document.documentElement.dataset.theme;
  return value === 'dark' || value === 'light' ? value : undefined;
}

/**
 * Theme-preserving portal mount built on `FloatingPortal`.
 * Re-wraps portaled overlays in `MiYooProvider` so dialogs, menus, and anchored
 * panels mounted under `document.body` never lose theme tokens or color mode.
 */
export function OverlayPortal({
  children,
  container,
  disabled = false,
  theme,
  mode,
  reducedMotion,
  locale,
  messages,
  overrides,
  dir,
  calendar,
}: OverlayPortalProps) {
  const ctx = useMiYooTheme();
  const explicitMode =
    mode ??
    (ctx?.mode === 'light' || ctx?.mode === 'dark' ? ctx.mode : undefined);

  const [docMode, setDocMode] = useState<'light' | 'dark' | undefined>(() =>
    readDocumentThemeMode(),
  );

  useEffect(() => {
    if (explicitMode !== undefined || typeof document === 'undefined') {
      return;
    }
    setDocMode(readDocumentThemeMode());
    if (typeof MutationObserver === 'undefined') {
      return;
    }
    const observer = new MutationObserver(() => {
      setDocMode(readDocumentThemeMode());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => {
      observer.disconnect();
    };
  }, [explicitMode]);

  const resolvedTheme = theme ?? ctx?.theme ?? miyooTheme;
  const resolvedMode = explicitMode ?? docMode ?? ctx?.mode ?? 'system';
  const resolvedReducedMotion = reducedMotion ?? ctx?.reducedMotion ?? 'user';
  const resolvedLocale = locale ?? ctx?.locale;
  const resolvedMessages = messages ?? ctx?.messages;
  const resolvedOverrides = overrides ?? ctx?.overrides;
  const resolvedDir = dir ?? ctx?.dir;
  const resolvedCalendar = calendar ?? ctx?.calendar;

  return (
    <FloatingPortal container={container} disabled={disabled}>
      <MiYooProvider
        theme={resolvedTheme}
        mode={resolvedMode}
        reducedMotion={resolvedReducedMotion}
        locale={resolvedLocale}
        messages={resolvedMessages}
        overrides={resolvedOverrides}
        dir={resolvedDir}
        calendar={resolvedCalendar}>
        {children}
      </MiYooProvider>
    </FloatingPortal>
  );
}
