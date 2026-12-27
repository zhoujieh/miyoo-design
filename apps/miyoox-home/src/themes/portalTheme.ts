// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * MiYoo Master Brand Portal Theme (miyoox.com & miyoox.com/brand).
 *
 * Built via `astryx theme build src/themes/portalTheme.ts --out src/themes/portalTheme.css`.
 * Strictly decoupled from MiYoo Album's olive `miyooTheme`: pure Warm Paper (#F7F3EE),
 * Deep Plum Ink (#221C26), Obsidian Plum (#0B090F), restrained Iris focus accent,
 * and crisp architectural button radii (10px lg / 8px md & sm, never full-pill 9999px).
 */

import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

export const portalTheme = defineTheme({
  name: 'portal',
  extends: neutralTheme,

  tokens: {
    // Master brand neutral plum & warm paper palette (zero olive green)
    '--color-accent': 'light-dark(#221C26, #F7F3EE)',
    '--color-on-accent': 'light-dark(#F7F3EE, #14101B)',
    '--color-accent-muted':
      'light-dark(rgba(34, 28, 38, 0.065), rgba(247, 243, 238, 0.09))',
    '--color-neutral':
      'light-dark(rgba(34, 28, 38, 0.065), rgba(247, 243, 238, 0.09))',

    '--color-text-primary': 'light-dark(#221C26, #F7F3EE)',
    '--color-text-secondary': 'light-dark(#55495C, #C1B7C7)',
    '--color-text-accent': 'light-dark(#221C26, #F7F3EE)',
    '--color-icon-primary': 'light-dark(#221C26, #F7F3EE)',
    '--color-icon-secondary': 'light-dark(#55495C, #C1B7C7)',
    '--color-icon-accent': 'light-dark(#221C26, #F7F3EE)',

    '--color-overlay-hover':
      'light-dark(rgba(34, 28, 38, 0.07), rgba(247, 243, 238, 0.11))',
    '--color-overlay-pressed':
      'light-dark(rgba(34, 28, 38, 0.13), rgba(247, 243, 238, 0.18))',
    '--color-border': 'light-dark(#D4CBC0, rgba(247, 243, 238, 0.16))',
    '--focus-outline-color': 'light-dark(#764FD1, #B091E2)',

    '--color-background-body': 'light-dark(#F7F3EE, #0B090F)',
    '--color-background-surface': 'light-dark(#FFFFFF, #1C1725)',
    '--color-background-card': 'light-dark(#F8F5F0, #251F33)',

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
          backgroundColor: 'light-dark(#764FD1, #DFD3F7)',
          color: 'light-dark(#FAF8F5, #14101B)',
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
        '--color-on-accent': 'light-dark(#FAF8F5, #14101B)',
        '--color-track':
          'light-dark(rgba(34, 28, 38, 0.16), rgba(247, 243, 238, 0.22))',
        '--color-tint-hover': 'light-dark(#14101B, #FFFFFF)',
        '--focus-outline-color': 'light-dark(#764FD1, #B091E2)',
      },
    },
    switch: {
      base: {
        '--color-accent': 'light-dark(#764FD1, #B091E2)',
        '--color-background-gray':
          'light-dark(rgba(34, 28, 38, 0.2), rgba(247, 243, 238, 0.24))',
        '--color-tint-hover': 'light-dark(#14101B, #FFFFFF)',
        '--focus-outline-color': 'light-dark(#764FD1, #B091E2)',
      },
    },
    'switch-thumb': {
      base: {
        backgroundColor: '#FAF8F5',
      },
      checked: {
        backgroundColor: 'light-dark(#FFFFFF, #14101B)',
      },
    },
  },
});
