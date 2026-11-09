// Copyright (c) Meta Platforms, Inc. and affiliates.

import type {Preview, Decorator} from '@storybook/react';
import * as React from 'react';
import type {RtlAuditParameters} from '../rtl-audit/story-parameters';
import {Theme, LayerProvider} from '@astryxdesign/core';
import {butterTheme} from '@astryxdesign/theme-butter';
import {chocolateTheme} from '@astryxdesign/theme-chocolate';
import {gothicTheme} from '@astryxdesign/theme-gothic';
import {matchaTheme} from '@astryxdesign/theme-matcha';
import {neutralTheme} from '@astryxdesign/theme-neutral';
import {probeTheme} from '@astryxdesign/theme-probe';
import {stoneTheme} from '@astryxdesign/theme-stone';
import {y2kTheme} from '@astryxdesign/theme-y2k';
// Import the base reset stylesheet
import '@astryxdesign/core/reset.css';

import {storyPadding} from './storyFrame';
import {
  LocalizedStoryFrame,
  hasCustomStoryText,
  useStoryCopyReady,
} from './localization';
import {PreviewLocaleScope} from '../../docsite/src/components/PreviewLocaleProvider';
import {resolveLocale} from '../../docsite/src/lib/i18n/locale';
import {
  getBrowserLocale,
  setBrowserLocale,
} from '../../docsite/src/lib/i18n/localeStore';
import {LocalizedDocs} from './LocalizedDocs';
import {preservedStoryReason} from '../../docsite/src/lib/i18n/storybookPolicy.mjs';
import {LocalizedFeedback} from '../../docsite/src/components/LocalizedFeedback';

/**
 * Every shipped theme, so the toolbar can reach them and the visual gate can
 * photograph a component under each theme that overrides it. A theme missing
 * here is a theme nothing renders and nothing verifies.
 */
const themes = {
  butter: butterTheme,
  chocolate: chocolateTheme,
  gothic: gothicTheme,
  matcha: matchaTheme,
  neutral: neutralTheme,
  // A generated test fixture, not a design: it styles every declared theming
  // target so the visual gate can prove each one still paints. See
  // packages/themes/probe/README.md.
  probe: probeTheme,
  stone: stoneTheme,
  y2k: y2kTheme,
};

/**
 * Decorator that wraps all stories in the Astryx 主题 provider.
 *
 * Sets `color-scheme` on the document root so that CSS `light-dark()`
 * resolves correctly at every level of the page — not just inside the
 * Theme wrapper div.  Without this, the iframe's `<html>` and
 * `<body>` keep the browser-default `color-scheme` (typically "light")
 * and toggling the toolbar has no visible effect.
 *
 * Wraps every story in a 16 px gutter, except stories with the `pageFrame`
 * parameter, which render page frames edge to edge (see `storyPadding`).
 */
const withTheme: Decorator = (Story, context) => {
  // Get theme selection from toolbar
  const themeKey = (context.globals?.astryxTheme || 'neutral') as string;
  const mode = context.globals?.colorMode === 'dark' ? 'dark' : 'light';
  const direction = context.globals?.direction === 'rtl' ? 'rtl' : 'ltr';
  const padding = storyPadding(context.parameters);
  const locale = resolveLocale(context.globals?.siteLocale);
  const copyReady = useStoryCopyReady(
    context.id,
    !!context.playFunction,
    context.viewMode,
  );
  const originalFixture = preservedStoryReason(context) != null;
  const effectiveLocale = copyReady && !originalFixture ? locale : 'en';
  const localize =
    copyReady &&
    !originalFixture &&
    !hasCustomStoryText(context.args, context.initialArgs, context.argTypes);
  React.useEffect(() => {
    setBrowserLocale(locale);
  }, [locale]);

  // Sync color-scheme to the document root so light-dark() works
  // everywhere, including on <html>/<body> backgrounds and any
  // elements rendered outside the Theme wrapper.
  React.useEffect(() => {
    document.documentElement.style.setProperty('color-scheme', mode);
  }, [mode]);

  // No theme — render with just base defineVars defaults
  if (themeKey === 'none') {
    return (
      <PreviewLocaleScope
        locale={effectiveLocale}
        ready={originalFixture || copyReady}
        builtinContent={localize}
        dir={direction}>
        {context.viewMode !== 'docs' && !originalFixture && (
          <LocalizedFeedback enabled={localize} />
        )}
        <LocalizedStoryFrame
          preserveOriginal={originalFixture}
          contextName={context.title}
          enabled={localize}
          dir={direction}
          style={{
            colorScheme: mode,
            padding,
          }}>
          <Story />
        </LocalizedStoryFrame>
      </PreviewLocaleScope>
    );
  }

  const theme = themes[themeKey as keyof typeof themes] || neutralTheme;

  return (
    <Theme theme={theme} mode={mode}>
      <PreviewLocaleScope
        locale={effectiveLocale}
        ready={originalFixture || copyReady}
        builtinContent={localize}
        dir={direction}>
        {context.viewMode !== 'docs' && !originalFixture && (
          <LocalizedFeedback enabled={localize} />
        )}
        <LayerProvider>
          <LocalizedStoryFrame
            preserveOriginal={originalFixture}
            includeThemeSiblings
            contextName={context.title}
            enabled={localize}
            dir={direction}
            style={{
              backgroundColor: 'var(--color-background-surface)',
              padding,
            }}>
            <Story />
          </LocalizedStoryFrame>
        </LayerProvider>
      </PreviewLocaleScope>
    </Theme>
  );
};

const withRtlAuditMetadata: Decorator = (Story, context) => {
  const rtlAudit = context.parameters.rtlAudit as
    RtlAuditParameters | undefined;
  React.useEffect(() => {
    const root = document.getElementById('storybook-root');
    if (root == null) {
      return;
    }
    root.dataset.astryxRtlAudit = JSON.stringify(rtlAudit ?? {});
    return () => {
      delete root.dataset.astryxRtlAudit;
    };
  }, [rtlAudit]);
  return <Story />;
};

const preview: Preview = {
  parameters: {
    docs: {container: LocalizedDocs},
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      disable: true, // Disable backgrounds addon, use theme instead
    },
    layout: 'fullscreen',
  },
  globalTypes: {
    siteLocale: {
      description: '示例语言 / Example language',
      toolbar: {
        title: '语言 / Language',
        icon: 'globe',
        items: [
          {value: 'zh-CN', title: '简体中文'},
          {value: 'en', title: 'English'},
        ],
        dynamicTitle: true,
      },
    },
    astryxTheme: {
      description: 'Astryx 主题',
      toolbar: {
        title: '主题 / Theme',
        icon: 'paintbrush',
        items: [
          {value: 'none', title: '无主题（基础令牌）', icon: 'close'},
          {value: 'neutral', title: 'Neutral', icon: 'circle'},
          {value: 'stone', title: 'Stone', icon: 'circlehollow'},
          {value: 'butter', title: 'Butter', icon: 'sun'},
          {value: 'chocolate', title: 'Chocolate', icon: 'circle'},
          {value: 'gothic', title: 'Gothic', icon: 'moon'},
          {value: 'matcha', title: 'Matcha', icon: 'circlehollow'},
          {value: 'probe', title: 'Probe（测试主题）', icon: 'beaker'},
          {value: 'y2k', title: 'Y2K', icon: 'lightning'},
        ],
        dynamicTitle: true,
      },
    },
    colorMode: {
      description: '颜色模式 / Color mode',
      toolbar: {
        title: '模式 / Mode',
        icon: 'contrast',
        items: [
          {value: 'light', title: '浅色 / Light', icon: 'sun'},
          {value: 'dark', title: '深色 / Dark', icon: 'moon'},
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: '文字方向 / Text direction',
      toolbar: {
        title: '方向 / Direction',
        icon: 'transfer',
        items: [
          {value: 'ltr', title: 'LTR'},
          {value: 'rtl', title: 'RTL'},
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    siteLocale: getBrowserLocale(),
    astryxTheme: 'neutral',
    colorMode: 'light',
    direction: 'ltr',
  },
  decorators: [withTheme, withRtlAuditMetadata],
};

export default preview;
