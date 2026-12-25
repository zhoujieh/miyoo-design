// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file previewThemes.ts
 * @input generated theme registry + package registry
 * @output Selectable theme options + value→theme lookup for the playground
 * @position Playground — single source of truth for selectable themes.
 *
 * Derived entirely from the docsite's generated registries, so any discovered
 * official or integration theme automatically shows up in the
 * playground theme selector (and resolves in the preview) with no code change.
 */

import type {DefinedTheme} from '@astryxdesign/core/theme';
import {themeObjectsFull} from '../../generated/themeRegistry';
import {packages} from '../../generated/packageRegistry';

interface PlaygroundTheme {
  /** Short, stable key used as the selector value + postMessage payload. */
  value: string;
  /** Human-readable label shown in the selector. */
  label: string;
  /** The resolved theme object passed to <Theme>. */
  theme: DefinedTheme;
}

const displayNameByPackage = new Map(
  packages.map(p => [p.name, p.displayName]),
);

const CANONICAL_LABELS: Record<string, string> = {
  '@zhoujieh/miyoo-design': 'MiYoo Canvas',
  '@zhoujieh/miyoo-design/miyoo': 'MiYoo Album',
  canvas: 'MiYoo Canvas',
  miyoo: 'MiYoo Album',
};

const THEME_GALLERY_ORDER: ReadonlyArray<string> = [
  'canvas',
  'miyoo',
  'neutral',
  'stone',
  'gothic',
  'matcha',
  'y2k',
  'butter',
];

function toShortName(packageName: string, theme: DefinedTheme): string {
  if (theme.name) {
    return theme.name;
  }
  return packageName.replace(/^@astryxdesign\/theme-/, '');
}

/**
 * Produce a clean label matching /themes gallery display names. Package
 * displayNames can be inconsistent ("Default Theme", "Theme: matcha",
 * "Gothic Theme") — canonical MiYoo theme labels take precedence, otherwise
 * strip the "theme" noise and title-case, falling back to the short name.
 */
function toLabel(packageName: string, shortName: string): string {
  const canonical =
    CANONICAL_LABELS[packageName] ?? CANONICAL_LABELS[shortName];
  if (canonical) {
    return canonical;
  }
  const display = displayNameByPackage.get(packageName);
  const cleaned = display?.replace(/theme:?/gi, '').trim();
  const base = cleaned || shortName;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function compareThemeOrder(a: PlaygroundTheme, b: PlaygroundTheme): number {
  const ai = THEME_GALLERY_ORDER.indexOf(a.value);
  const bi = THEME_GALLERY_ORDER.indexOf(b.value);
  if (ai !== -1 && bi !== -1) {
    return ai - bi;
  }
  if (ai !== -1) {
    return -1;
  }
  if (bi !== -1) {
    return 1;
  }
  return a.label.localeCompare(b.label);
}

const PLAYGROUND_THEMES: PlaygroundTheme[] = Object.entries(themeObjectsFull)
  .map(([packageName, theme]) => {
    const value = toShortName(packageName, theme);
    return {value, label: toLabel(packageName, value), theme};
  })
  .sort(compareThemeOrder);

export const PLAYGROUND_THEME_OPTIONS = PLAYGROUND_THEMES.map(
  ({value, label}) => ({value, label}),
);

export const themeByValue: Record<string, DefinedTheme> = Object.fromEntries(
  PLAYGROUND_THEMES.map(t => [t.value, t.theme]),
);

/** Preferred initial theme — MiYoo Canvas if present, else MiYoo Album or first available. */
export const DEFAULT_PLAYGROUND_THEME =
  PLAYGROUND_THEMES.find(t => t.value === 'canvas')?.value ??
  PLAYGROUND_THEMES.find(t => t.value === 'miyoo')?.value ??
  PLAYGROUND_THEMES[0]?.value ??
  'default';
