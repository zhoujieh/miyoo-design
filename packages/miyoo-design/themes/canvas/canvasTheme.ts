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
    '--color-info-muted': ['rgb(0 155 255 / 12%)', 'rgb(61 176 255 / 16%)'],
    '--color-on-info-muted': ['#0066B8', '#7AC9FF'],
    '--color-success-muted': ['rgb(56 131 96 / 12%)', 'rgb(79 178 133 / 16%)'],
    '--color-on-success-muted': ['#246447', '#7DD3AC'],
    '--color-warning-muted': ['rgb(183 121 31 / 12%)', 'rgb(217 164 65 / 16%)'],
    '--color-on-warning-muted': ['#8A5A10', '#E9BE6A'],
    '--color-error-muted': ['rgb(242 72 34 / 12%)', 'rgb(255 112 80 / 16%)'],
    '--color-on-error-muted': ['#B52B10', '#FF947B'],

    // 3-level border hierarchy & hairline/short-divider metrics
    '--hairline-width': '0.5px',
    '--divider-short-width': '1px',
    '--edge-weak': ['rgb(24 24 27 / 6%)', 'rgb(255 255 255 / 8%)'],
    '--workspace-card-border': [
      'color-mix(in srgb, var(--color-text-primary, #18181B) 10%, transparent)',
      'color-mix(in srgb, var(--color-text-primary, #F4F4F5) 12%, transparent)',
    ],
    '--edge-float': ['rgb(24 24 27 / 8%)', 'rgb(255 255 255 / 16%)'],

    // Semantic radii
    '--radius-inner': '4px',
    '--radius-element': '8px',
    '--radius-container': '12px',
    '--radius-page': '12px',
    '--radius-chat': '12px',

    // Control radius context & concentric inset tokens
    '--control-radius-compact': '6px',
    '--control-radius': '8px',
    '--control-radius-pill': '9999px',
    '--control-inset': '3px',

    // 4-tier container scene radii
    '--rounded-sm': '4px',
    '--rounded-md': '8px',
    '--rounded-lg': '12px',
    '--rounded-panel': '22px',
    '--rounded-full': '9999px',
  },
  components: {
    // Semantic radius tokens own the shape so Core retains connected edges and
    // conditional corner rules.
    badge: {
      'variant:soft': {
        backgroundColor: 'var(--color-neutral)',
        color: 'var(--color-text-secondary)',
      },
      'variant:soft-info': {
        backgroundColor: 'var(--color-info-muted)',
        color: 'var(--color-on-info-muted)',
      },
      'variant:soft-success': {
        backgroundColor: 'var(--color-success-muted)',
        color: 'var(--color-on-success-muted)',
      },
      'variant:soft-warning': {
        backgroundColor: 'var(--color-warning-muted)',
        color: 'var(--color-on-warning-muted)',
      },
      'variant:soft-error': {
        backgroundColor: 'var(--color-error-muted)',
        color: 'var(--color-on-error-muted)',
      },
    },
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
