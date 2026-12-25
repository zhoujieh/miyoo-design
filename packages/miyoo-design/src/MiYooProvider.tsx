// Copyright (c) MiYoo.

'use client';

import type {ComponentProps, ReactNode} from 'react';
import {MotionConfig} from 'motion/react';
import {Theme} from '@astryxdesign/core/theme';
import {miyooTheme} from './miyooTheme.js';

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
  return (
    <MotionConfig reducedMotion={reducedMotion}>
      <Theme theme={theme} mode={mode}>
        {children}
      </Theme>
    </MotionConfig>
  );
}
