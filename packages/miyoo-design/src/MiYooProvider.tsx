// Copyright (c) MiYoo.

import type {ComponentProps, ReactNode} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {miyooTheme} from './miyooTheme.js';

export interface MiYooProviderProps {
  children: ReactNode;
  mode?: ComponentProps<typeof Theme>['mode'];
}

/** Applies MiYoo's package theme to an application subtree. */
export function MiYooProvider({
  children,
  mode = 'system',
}: MiYooProviderProps) {
  return (
    <Theme theme={miyooTheme} mode={mode}>
      {children}
    </Theme>
  );
}
