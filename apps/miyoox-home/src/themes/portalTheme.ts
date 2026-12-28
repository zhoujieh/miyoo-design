// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * MiYoo Master Brand Portal Theme (miyoox.com & miyoox.com/brand).
 *
 * Built via `astryx theme build src/themes/portalTheme.ts --out src/themes/portalTheme.css`.
 * Strictly follows the unified MiYoo web portal standard: 96%+ neutral monochrome
 * black/white/gray base with 1-2% cool violet bias (#F8F8FA / #0A0A0D / #141318),
 * Iris (#764FD1 / #B091E2) strictly reserved for special focal emphasis (Slider,
 * Switch, focus outlines, hero CTA), and crisp architectural button radii (10px lg / 8px md & sm).
 */

import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

export const portalTheme = defineTheme({
  name: 'portal',
  extends: neutralTheme,

  tokens: {
    // Unified neutral black/white/gray base with barely perceptible cool violet bias
    '--color-accent': 'light-dark(#141318, #F5F5F7)',
    '--color-on-accent': 'light-dark(#FFFFFF, #0D0D11)',
    '--color-accent-muted':
      'light-dark(rgba(20, 19, 24, 0.06), rgba(245, 245, 247, 0.09))',
    '--color-neutral':
      'light-dark(rgba(20, 19, 24, 0.06), rgba(245, 245, 247, 0.09))',

    '--color-text-primary': 'light-dark(#141318, #F5F5F7)',
    '--color-text-secondary': 'light-dark(#52505A, #A3A2AC)',
    '--color-text-accent': 'light-dark(#141318, #F5F5F7)',
    '--color-icon-primary': 'light-dark(#141318, #F5F5F7)',
    '--color-icon-secondary': 'light-dark(#52505A, #A3A2AC)',
    '--color-icon-accent': 'light-dark(#141318, #F5F5F7)',

    '--color-overlay-hover':
      'light-dark(rgba(20, 19, 24, 0.065), rgba(245, 245, 247, 0.1))',
    '--color-overlay-pressed':
      'light-dark(rgba(20, 19, 24, 0.12), rgba(245, 245, 247, 0.16))',
    '--color-border': 'light-dark(#E4E3E9, rgba(245, 245, 247, 0.14))',
    '--focus-outline-color': 'light-dark(#764FD1, #B091E2)',

    '--color-background-body': 'light-dark(#F8F8FA, #0A0A0D)',
    '--color-background-surface': 'light-dark(#FFFFFF, #18181E)',
    '--color-background-card': 'light-dark(#EFEFF3, #1F1F26)',

    // Crisp architectural button scale
    '--size-element-lg': '44px',
    '--size-element-md': '38px',
    '--size-element-sm': '34px',

    '--radius-inner': '6px',
    '--radius-element': '8px',
    '--radius-container': '16px',
    '--radius-page': '24px',
  },

  // Local high-precision system stacks (zero Google Fonts)
  typography: {
    body: {
      family: 'PingFang SC',
      fallbacks:
        '"Hiragino Sans GB", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Noto Sans SC", sans-serif',
    },
    heading: {
      family: 'PingFang SC',
      fallbacks:
        '"Hiragino Sans GB", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Noto Sans SC", sans-serif',
    },
    code: {
      family: 'SF Mono',
      fallbacks:
        '"JetBrains Mono", ui-monospace, Menlo, Monaco, Consolas, monospace',
    },
  },

  components: {
    button: {
      base: {
        letterSpacing: '-0.01em',
      },
      'variant:primary': {
        ':hover': {
          backgroundColor: 'light-dark(#2B2A33, #E4E3EA)',
          color: 'light-dark(#FFFFFF, #0D0D11)',
        },
      },
      'size:lg': {
        fontSize: '14.5px',
        fontWeight: '600',
        letterSpacing: '-0.01em',
        ':not(.astryx-button-group *, .astryx-input-group *)': {
          borderRadius: '10px',
        },
        ':not(:has(> span > span:only-child > svg))': {
          paddingInline: '22px',
        },
      },
      'size:md': {
        fontSize: '14px',
        fontWeight: '500',
        ':not(.astryx-button-group *, .astryx-input-group *)': {
          borderRadius: '8px',
        },
        ':not(:has(> span > span:only-child > svg))': {
          paddingInline: '16px',
        },
      },
      'size:sm': {
        fontSize: '13.5px',
        fontWeight: '500',
        ':not(.astryx-button-group *, .astryx-input-group *)': {
          borderRadius: '8px',
        },
        ':not(:has(> span > span:only-child > svg))': {
          paddingInline: '13px',
        },
      },
    },
    slider: {
      base: {
        '--color-accent': 'light-dark(#764FD1, #B091E2)',
        '--color-on-accent': 'light-dark(#FFFFFF, #0D0D11)',
        '--color-track':
          'light-dark(rgba(20, 19, 24, 0.14), rgba(245, 245, 247, 0.2))',
        '--color-tint-hover': 'light-dark(#141318, #FFFFFF)',
        '--focus-outline-color': 'light-dark(#764FD1, #B091E2)',
      },
    },
    switch: {
      base: {
        '--color-accent': 'light-dark(#764FD1, #B091E2)',
        '--color-background-gray':
          'light-dark(rgba(20, 19, 24, 0.18), rgba(245, 245, 247, 0.22))',
        '--color-tint-hover': 'light-dark(#141318, #FFFFFF)',
        '--focus-outline-color': 'light-dark(#764FD1, #B091E2)',
      },
    },
    'switch-thumb': {
      base: {
        backgroundColor: '#FFFFFF',
      },
      checked: {
        backgroundColor: 'light-dark(#FFFFFF, #0D0D11)',
      },
    },
  },
});
