// Copyright (c) MiYoo.

import type {ComponentProps, ReactNode} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {miyooTheme} from './miyooTheme.js';

export interface MiYooProviderProps {
  children: ReactNode;
  mode?: ComponentProps<typeof Theme>['mode'];
  theme?: ComponentProps<typeof Theme>['theme'];
}

/** Applies a MiYoo package theme (defaulting to `miyooTheme`) to an application subtree. */
export function MiYooProvider({
  children,
  mode = 'system',
  theme = miyooTheme,
}: MiYooProviderProps) {
  return (
    <Theme theme={theme} mode={mode}>
      {children}
    </Theme>
  );
}
