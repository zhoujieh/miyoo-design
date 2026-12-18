// Copyright (c) MiYoo.
// Compact neutral workbench theme for canvas and tooling apps.

import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

export const studioTheme = defineTheme({
  name: 'studio',
  extends: neutralTheme,
  motion: {tempo: 1},
  tokens: {
    '--radius-inner': '3px',
    '--radius-element': '6px',
    '--radius-container': '8px',
    '--radius-page': '10px',
    '--radius-chat': '10px',
  },
  components: {
    // Semantic radius tokens own the shape so Core retains connected edges and
    // conditional corner rules.
    card: {
      base: {
        padding: 'var(--spacing-2)',
      },
    },
    section: {
      base: {
        padding: 'var(--spacing-2)',
      },
    },
    dialog: {
      base: {
        padding: 'var(--spacing-3)',
      },
    },
  },
});
