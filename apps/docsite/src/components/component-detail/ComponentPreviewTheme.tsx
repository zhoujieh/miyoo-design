// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

/**
 * ComponentPreviewTheme.
 *
 * @input component preview chrome and preview content from the docsite
 * @output children rendered under the selected preview theme (defaulting to
 *   MiYoo Canvas `canvasTheme`) following the global site light/dark mode
 * @position Component detail previews — wraps the preview container as well as
 * the component so their backgrounds, borders, and content tokens match.
 */

import React, {createContext, use, useState, type ReactNode} from 'react';
import {Theme, type DefinedTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
import {canvasTheme} from '@zhoujieh/miyoo-design/themes/canvas';
import {miyooTheme} from '@zhoujieh/miyoo-design/themes/miyoo';
import {useThemeMode} from '../../app/providers';
import {useLocale} from '../LocaleProvider';

// The theme's icons reach the previews through <Theme> alone: it calls
// registerTheme(theme) as it renders, and every Icon below resolves its
// semantic name against that theme (useThemeName -> getIcon(name, themeName)).
//
// Do NOT add a global icon registration here (see component-preview-theme.test.ts).

export type PreviewThemeId = 'canvas' | 'miyoo' | 'neutral';

const PREVIEW_THEME_MAP: Record<PreviewThemeId, DefinedTheme> = {
  canvas: canvasTheme,
  miyoo: miyooTheme,
  neutral: neutralTheme,
};

interface PreviewThemeContextValue {
  themeId: PreviewThemeId;
  setThemeId: (id: PreviewThemeId) => void;
}

const PreviewThemeContext = createContext<PreviewThemeContextValue | null>(
  null,
);

export function ComponentPreviewThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [themeId, setThemeId] = useState<PreviewThemeId>('canvas');

  return (
    <PreviewThemeContext value={{themeId, setThemeId}}>
      {children}
    </PreviewThemeContext>
  );
}

export function ComponentPreviewThemeBar() {
  const ctx = use(PreviewThemeContext);
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';

  if (!ctx) {
    return null;
  }

  const pillGroupStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 3,
    padding: 3,
    borderRadius: 999,
    border: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-background-surface)',
  };

  const pillBtn = (active: boolean): React.CSSProperties => ({
    appearance: 'none',
    border: 0,
    borderRadius: 999,
    height: 26,
    padding: '0 11px',
    fontSize: 12,
    fontWeight: active ? 600 : 500,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: active ? 'var(--color-accent)' : 'transparent',
    color: active ? 'var(--color-on-accent)' : 'var(--color-text-secondary)',
    transition: 'background-color 140ms ease, color 140ms ease',
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 8,
      }}>
      <div
        style={pillGroupStyle}
        role="group"
        aria-label={isZh ? '切换组件预览主题' : 'Switch preview theme'}>
        <button
          type="button"
          style={pillBtn(ctx.themeId === 'canvas')}
          onClick={() => ctx.setThemeId('canvas')}>
          {isZh ? '米由设计' : 'MiYoo Canvas'}
        </button>
        <button
          type="button"
          style={pillBtn(ctx.themeId === 'miyoo')}
          onClick={() => ctx.setThemeId('miyoo')}>
          {isZh ? '米由相册' : 'MiYoo Album'}
        </button>
        <button
          type="button"
          style={pillBtn(ctx.themeId === 'neutral')}
          onClick={() => ctx.setThemeId('neutral')}>
          Neutral
        </button>
      </div>
    </div>
  );
}

export function ComponentPreviewTheme({children}: {children: ReactNode}) {
  const {mode} = useThemeMode();
  const ctx = use(PreviewThemeContext);
  const resolvedTheme = PREVIEW_THEME_MAP[ctx?.themeId ?? 'canvas'];

  return (
    <Theme theme={resolvedTheme} mode={mode}>
      {children}
    </Theme>
  );
}
