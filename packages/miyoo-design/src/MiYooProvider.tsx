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
import {Theme} from '@astryxdesign/core/theme';
import {miyooTheme} from './miyooTheme.js';

export interface MiYooThemeContextValue {
  theme: ComponentProps<typeof Theme>['theme'];
  mode: ComponentProps<typeof Theme>['mode'];
  reducedMotion: 'user' | 'always' | 'never';
}

const MiYooThemeContext = createContext<MiYooThemeContextValue | null>(null);

/** Reads the nearest MiYooProvider theme, mode, and reducedMotion settings, or `null` when outside a provider. */
export function useMiYooTheme(): MiYooThemeContextValue | null {
  return useContext(MiYooThemeContext);
}

export interface MiYooProviderProps {
  children: ReactNode;
  mode?: ComponentProps<typeof Theme>['mode'];
  theme?: ComponentProps<typeof Theme>['theme'];
  /** Controls global reduced-motion behavior for motion primitives. Defaults to `'user'`. */
  reducedMotion?: 'user' | 'always' | 'never';
}

/** Applies a MiYoo package theme (defaulting to `miyooTheme`) and MotionConfig to an application subtree. */
export function MiYooProvider({
  children,
  mode = 'system',
  theme = miyooTheme,
  reducedMotion = 'user',
}: MiYooProviderProps) {
  const value = useMemo<MiYooThemeContextValue>(
    () => ({theme, mode, reducedMotion}),
    [theme, mode, reducedMotion],
  );

  return (
    <MiYooThemeContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion}>
        <Theme theme={theme} mode={mode}>
          {children}
        </Theme>
      </MotionConfig>
    </MiYooThemeContext.Provider>
  );
}
