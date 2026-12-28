// Copyright (c) MiYoo.
// Compact dual-mode workbench theme for MiYoo Canvas and tooling apps.

import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

export const canvasTheme = defineTheme({
  name: 'canvas',
  extends: neutralTheme,
  motion: {tempo: 1},
  tokens: {
    // Background & surface
    '--color-background-body': ['#F2F2F4', '#0E0E10'],
    '--color-background-surface': ['#FFFFFF', '#1A1A1D'],
    '--color-background-card': ['#FFFFFF', '#232328'],
    '--color-background-popover': ['#FAFAFC', '#18181C'],
    '--color-background-muted': [
      'rgb(120 120 128 / 16%)',
      'rgb(120 120 128 / 28%)',
    ],
    '--color-neutral': ['rgb(120 120 128 / 16%)', 'rgb(120 120 128 / 28%)'],
    '--color-overlay-hover': [
      'rgb(120 120 128 / 8%)',
      'rgb(120 120 128 / 16%)',
    ],
    '--color-overlay-pressed': [
      'rgb(120 120 128 / 12%)',
      'rgb(120 120 128 / 24%)',
    ],

    // Accent, text & icons
    '--color-accent': ['#18181B', '#F4F4F5'],
    '--color-on-accent': ['#FFFFFF', '#18181B'],
    '--color-text-primary': ['#18181B', '#F4F4F5'],
    '--color-text-secondary': ['#52525B', '#A8A8B3'],
    '--color-text-disabled': ['#A1A1AA', '#5C5C66'],
    '--color-icon-primary': ['#18181B', '#F4F4F5'],
    '--color-icon-secondary': ['#52525B', '#A8A8B3'],
    '--color-icon-disabled': ['#A1A1AA', '#5C5C66'],

    // Borders & status
    '--color-border': ['#E4E4E7', '#2E2E34'],
    '--color-border-emphasized': ['#D4D4D8', '#44444C'],
    '--color-error': ['#F24822', '#FF7050'],
    '--color-on-error': ['#FFFFFF', '#18181B'],
    '--color-success': ['#388360', '#4FB285'],
    '--color-warning': ['#B7791F', '#D9A441'],
    '--color-info': ['#009BFF', '#3DB0FF'],

    // Semantic radii
    '--radius-inner': '4px',
    '--radius-element': '8px',
    '--radius-container': '12px',
    '--radius-page': '12px',
    '--radius-chat': '12px',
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
