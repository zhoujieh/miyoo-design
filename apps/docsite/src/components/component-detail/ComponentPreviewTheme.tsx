// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

/**
 * ComponentPreviewTheme.
 *
 * @input component preview chrome and preview content from the docsite
 * @output children rendered under the selected preview theme (defaulting to
 *   MiYoo Canvas `canvasTheme`) with optional live switching to `miyooTheme`
 *   and `neutralTheme`
 * @position Component detail previews — wraps the preview container as well as
 * the component so their backgrounds, borders, and content tokens match.
 */

import React, {
  createContext,
  use,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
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
  previewMode: 'light' | 'dark';
  setPreviewMode: (mode: 'light' | 'dark') => void;
}

const PreviewThemeContext = createContext<PreviewThemeContextValue | null>(
  null,
);

export function ComponentPreviewThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const {mode: siteMode} = useThemeMode();
  const [themeId, setThemeId] = useState<PreviewThemeId>('canvas');
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>(
    siteMode === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    setPreviewMode(siteMode === 'dark' ? 'dark' : 'light');
  }, [siteMode]);

  return (
    <PreviewThemeContext
      value={{themeId, setThemeId, previewMode, setPreviewMode}}>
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
    gap: 5,
    backgroundColor: active ? 'var(--color-accent)' : 'transparent',
    color: active ? 'var(--color-on-accent)' : 'var(--color-text-secondary)',
    transition: 'background-color 140ms ease, color 140ms ease',
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 8,
        padding: '6px 0 2px',
      }}>
      <span
        style={{
          fontSize: 12,
          fontWeight: 500,
          color: 'var(--color-text-secondary)',
        }}>
        {isZh
          ? '实时预览主题（默认 MiYoo Canvas 工作台）：'
          : 'Live preview theme (MiYoo Canvas default):'}
      </span>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
        }}>
        <div
          style={pillGroupStyle}
          role="group"
          aria-label={isZh ? '切换组件预览主题' : 'Switch preview theme'}>
          <button
            type="button"
            style={pillBtn(ctx.themeId === 'canvas')}
            onClick={() => ctx.setThemeId('canvas')}>
            <span>MiYoo Canvas</span>
          </button>
          <button
            type="button"
            style={pillBtn(ctx.themeId === 'miyoo')}
            onClick={() => ctx.setThemeId('miyoo')}>
            <span>{isZh ? '微柚相册' : 'MiYoo Album'}</span>
          </button>
          <button
            type="button"
            style={pillBtn(ctx.themeId === 'neutral')}
            onClick={() => ctx.setThemeId('neutral')}>
            <span>Neutral</span>
          </button>
        </div>

        <div
          style={pillGroupStyle}
          role="group"
          aria-label={isZh ? '切换预览明暗模式' : 'Switch preview color mode'}>
          <button
            type="button"
            style={pillBtn(ctx.previewMode === 'light')}
            onClick={() => ctx.setPreviewMode('light')}>
            ☀ Light
          </button>
          <button
            type="button"
            style={pillBtn(ctx.previewMode === 'dark')}
            onClick={() => ctx.setPreviewMode('dark')}>
            ☾ Dark
          </button>
        </div>
      </div>
    </div>
  );
}

export function ComponentPreviewTheme({children}: {children: ReactNode}) {
  const {mode} = useThemeMode();
  const ctx = use(PreviewThemeContext);
  const resolvedTheme = PREVIEW_THEME_MAP[ctx?.themeId ?? 'canvas'];
  const resolvedMode = ctx?.previewMode ?? mode;

  return (
    <Theme theme={resolvedTheme} mode={resolvedMode}>
      {children}
    </Theme>
  );
}
