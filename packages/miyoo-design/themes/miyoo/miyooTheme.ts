// Copyright (c) MiYoo.

import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

/**
 * Temporary integration baseline. MiYoo-specific tokens have not been
 * supplied or approved yet; replace this extension once approved tokens exist.
 * A playground theme picker state is not treated as approval.
 */
export const miyooTheme = defineTheme({
  name: 'miyoo',
  extends: neutralTheme,
});

/** Indicates that this package still uses the temporary neutral baseline. */
export const miyooThemePending = true as const;
