// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * MiYoo Shell Theme (built via `astryx theme build` into `astryx.css`).
 *
 * Implements the MiYoo neutral black/white/gray shell foundations aligned with
 * miyoox.com (#FFFFFF / #0A0A0D body, #F6F6F9 / #14141A surface, #141318 /
 * #F5F5F7 primary ink, Plus Jakarta Sans + humanist CJK, and restrained
 * Iris Balanced --color-brand accent) while keeping product UI themes
 * (`miyooTheme` for 米由相册 and `canvasTheme` for 米由设计) cleanly decoupled.
 */

import {defineTheme, type TokenValue} from '@astryxdesign/core/theme';
import {BRAND_IRIS} from '../constants';

const PRIMARY = 'light-dark(#141318, #F5F5F7)';
const PRIMARY_MUTED =
  'light-dark(rgba(20, 19, 24, 0.08), rgba(245, 245, 247, 0.13))';

const customTokens: Record<string, TokenValue> = {
  '--color-brand': BRAND_IRIS,
};

export const astryxTheme = defineTheme({
  name: 'astryx',

  tokens: {
    '--color-accent': PRIMARY,
    '--color-text-accent': PRIMARY,
    '--color-icon-accent': PRIMARY,
    '--color-accent-muted': PRIMARY_MUTED,
    '--color-on-accent': 'light-dark(#FFFFFF, #0A0A0D)',
    '--color-background-body': 'light-dark(#FFFFFF, #0A0A0D)',
    '--color-background-surface': 'light-dark(#F6F6F9, #14141A)',
    '--color-text-primary': PRIMARY,
    '--color-icon-primary': PRIMARY,

    '--text-display-1-weight': 'var(--font-weight-semibold)',
    '--text-display-2-weight': 'var(--font-weight-semibold)',
    '--text-display-3-weight': 'var(--font-weight-semibold)',
    '--radius-inner': '8px',
    '--radius-element': '12px',
    '--radius-container': '16px',
    '--radius-page': '32px',
    '--radius-chat': '28px',

    ...customTokens,
  },

  typography: {
    body: {
      family: 'Plus Jakarta Sans',
      fallbacks:
        '"PingFang SC", "HarmonyOS Sans SC", "Hiragino Sans GB", "Noto Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },
    heading: {
      family: 'Plus Jakarta Sans',
      fallbacks:
        '"PingFang SC", "HarmonyOS Sans SC", "Hiragino Sans GB", "Noto Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },
  },

  components: {
    button: {
      base: {
        ':not(.astryx-button-group *, .astryx-input-group *)': {
          borderRadius: 'var(--radius-full)',
        },
      },
    },
    'top-nav-item': {
      selected: {
        backgroundColor: 'transparent',
        ':hover': {
          backgroundColor: 'var(--color-overlay-hover)',
        },
        ':active': {
          backgroundColor: 'var(--color-overlay-pressed)',
        },
      },
    },
    'pagination-dot': {
      base: {
        width: '10px',
        height: '10px',
        backgroundColor: 'transparent',
        borderWidth: '2px',
        borderStyle: 'solid',
        borderColor: 'color-mix(in srgb, var(--color-accent) 60%, transparent)',
        boxSizing: 'border-box',
        transitionProperty: 'width, background-color, border-color',
        transitionDuration: 'var(--duration-fast)',
        transitionTimingFunction: 'var(--ease-standard)',
        ':hover': {
          backgroundColor: 'var(--color-accent-muted)',
        },
      },
      active: {
        width: 'var(--spacing-7)',
        backgroundColor: 'var(--color-accent)',
        borderColor: 'var(--color-accent)',
        borderRadius: 'var(--radius-full)',
        ':hover': {
          backgroundColor: 'var(--color-accent)',
        },
      },
    },
  },
});
