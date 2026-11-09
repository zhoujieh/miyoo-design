// Copyright (c) MiYoo.

// @vitest-environment jsdom

import {preservedStoryReason} from '../lib/i18n/storybookPolicy.mjs';
import {createTranslator} from '../lib/i18n/translationEngine';
import {matchesPreviewQuery} from '../lib/i18n/previewSearch';

import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  resolveLocale,
} from '../lib/i18n/locale';
import {translate} from '../lib/i18n/messages';
import {toSearchQuery} from '../lib/i18n/searchAliases';

beforeEach(() => {
  vi.resetModules();
  window.localStorage.clear();
});

it('numeric preview parameters do not capture arbitrary prose', () => {
  const t = createTranslator({
    '{number0} errors': '{number0} 个错误',
    '{number0} of {number1}': '{number0} / {number1}',
  });
  expect(t('2 errors', 'zh-CN')).toBe('2 个错误');
  expect(t('2 of 10', 'zh-CN')).toBe('2 / 10');
  expect(t('An unexpected errors', 'zh-CN')).toBe('An unexpected errors');
  expect(t('copy of source', 'zh-CN')).toBe('copy of source');
});
afterEach(() => vi.restoreAllMocks());

describe('site language', () => {
  it('does not treat code keywords or sentence prefixes as numeric counts', () => {
    expect(translate('export default', 'zh-CN')).toBe('export default');
    expect(translate('edited 2h ago', 'zh-CN')).toBe('edited 2h ago');
    expect(translate('2 default', 'zh-CN')).toBe('2 个默认导出');
  });
  it('translates storefront products and keeps design-tool technical values original', () => {
    expect(translate('Strawberry Matcha', 'zh-CN')).toBe('草莓抹茶');
    expect(translate('Stack of three', 'zh-CN')).toBe('三片叠装');
    expect(translate('Glow-in-the-dark, pack of 3', 'zh-CN')).toBe(
      '夜光设计，3 枚装',
    );
    expect(
      translate('One peach bloom, cut fresh each morning.', 'zh-CN'),
    ).toContain('玫瑰');
    for (const value of [
      '--font-family-heading',
      'var(--spacing-4)',
      '0.875rem',
      'const x = 42;',
    ]) {
      expect(translate(value, 'zh-CN')).toBe(value);
    }
  });
  it('localizes finite validation phrases while preserving unknown parameters verbatim', () => {
    expect(
      translate(
        'You are inviting 3 people plus yourself, so you need at least 4 seats.',
        'zh-CN',
      ),
    ).toBe('加上你自己及邀请的 3 人，至少需要 4 个席位。');
    expect(translate('terrace.app/Home is already taken.', 'zh-CN')).toBe(
      'terrace.app/Home 已被使用。',
    );
    expect(translate('Accept the Home to continue.', 'zh-CN')).toBe(
      '请接受Home后继续。',
    );
    expect(
      translate('Accept the Content Policy to continue.', 'zh-CN'),
    ).not.toContain('Content Policy');
  });
  it('preserves original person names and translates built-in missing-value states', () => {
    for (const name of [
      'Alex Johnson',
      'Sarah Chen',
      'Alan Turing',
      'Acme Corp',
      'Northwind',
    ]) {
      expect(translate(name, 'zh-CN')).toBe(name);
    }
    expect(translate('Not provided', 'zh-CN')).toBe('未提供');
    expect(translate('Provided', 'zh-CN')).toBe('已提供');
  });
  it('does not reinterpret interpolated API names or user values as interface labels', () => {
    expect(translate('Open Home', 'zh-CN')).toBe('打开Home');
    expect(translate('Open Button', 'zh-CN')).toBe('打开Button');
  });
  it('keeps object-array types unchanged in prose tables', () => {
    expect(translate('{ code: number; when: string }[]', 'zh-CN')).toBe(
      '{ code: number; when: string }[]',
    );
    expect(translate('{ label?: string; code: string }[]', 'zh-CN')).toBe(
      '{ label?: string; code: string }[]',
    );
  });
  it('defaults to Chinese regardless of browser language or invalid persisted values', async () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US');
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'fr');
    const store = await import('../lib/i18n/localeStore');
    expect(store.getServerLocale()).toBe('zh-CN');
    expect(store.getBrowserLocale()).toBe('zh-CN');
    expect(resolveLocale(null)).toBe(DEFAULT_LOCALE);
  });

  it('restores a saved English choice without changing the hydration snapshot', async () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'en');
    const store = await import('../lib/i18n/localeStore');
    expect(store.getBrowserLocale()).toBe('en');
    expect(store.getServerLocale()).toBe('zh-CN');
  });

  it('keeps switching usable when browser storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    const store = await import('../lib/i18n/localeStore');
    expect(store.getBrowserLocale()).toBe('zh-CN');
    expect(() => store.setBrowserLocale('en')).not.toThrow();
    expect(store.getBrowserLocale()).toBe('en');
  });

  it('synchronizes another tab and falls back to Chinese after storage is cleared', async () => {
    const store = await import('../lib/i18n/localeStore');
    const listener = vi.fn();
    const stop = store.subscribeToLocale(listener);
    window.dispatchEvent(
      new StorageEvent('storage', {key: LOCALE_STORAGE_KEY, newValue: 'en'}),
    );
    expect(store.getBrowserLocale()).toBe('en');
    expect(listener).toHaveBeenCalledTimes(1);
    window.dispatchEvent(
      new StorageEvent('storage', {key: 'another-setting', newValue: 'zh-CN'}),
    );
    expect(store.getBrowserLocale()).toBe('en');
    window.dispatchEvent(
      new StorageEvent('storage', {key: null, newValue: null}),
    );
    expect(store.getBrowserLocale()).toBe('zh-CN');
    stop();
    window.dispatchEvent(
      new StorageEvent('storage', {key: LOCALE_STORAGE_KEY, newValue: 'en'}),
    );
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('preserves missing source text, code identifiers, and parameter values', () => {
    expect(translate('Ghost', 'zh-CN')).toBe('透明样式');
    expect(translate('Destructive', 'zh-CN')).toBe('危险操作');
    expect(translate('Checked', 'zh-CN')).toBe('已勾选');
    expect(translate('Get started', 'en')).toBe('Get started');
    expect(translate('Get started', 'zh-CN')).toBe('开始使用');
    expect(translate('Install v{version}', 'zh-CN', {version: '0.7.11'})).toBe(
      '安装 v0.7.11',
    );
    expect(translate('button.tokens.foreground', 'zh-CN')).toBe(
      'button.tokens.foreground',
    );
    expect(translate('An untranslated source paragraph.', 'zh-CN')).toBe(
      'An untranslated source paragraph.',
    );
    expect(
      translate(
        'ButtonGroup joins related actions into a single connected control. Use it when multiple buttons represent related choices or operations that belong together visually, like copy/cut/paste, or undo/redo.',
        'zh-CN',
      ),
    ).toContain('ButtonGroup 将相关操作组合成一个连贯控件');
    expect(translate('Layout direction of the button group.', 'zh-CN')).toBe(
      '按钮组的布局方向。',
    );
    expect(translate('Seven radius tokens, from 0px to 9999px.', 'zh-CN')).toBe(
      '提供七级圆角令牌，范围从 0px 到 9999px。',
    );
  });

  it('lets Chinese component searches use the existing canonical search API', () => {
    expect(toSearchQuery('按钮')).toBe('Button');
    expect(toSearchQuery('Button')).toBe('Button');
    expect(toSearchQuery('主题')).toBe('theme');
  });
});

it('preview search accepts Chinese and original labels without depending on the displayed locale', () => {
  const values = Object.freeze(['Card Examples']);
  expect(matchesPreviewQuery('卡片', values)).toBe(true);
  expect(matchesPreviewQuery('CARD', values)).toBe(true);
  expect(matchesPreviewQuery('无匹配内容', values)).toBe(false);
  expect(values).toEqual(['Card Examples']);
  expect(translate('Card Examples', 'zh-CN')).toBe('Card Examples');
});

it('keeps names and literal API values original while translating their readable labels', () => {
  for (const value of [
    'Angular',
    'Python',
    'Rust',
    'Visa',
    'Mastercard',
    'Doe',
    'Inter',
    'primary',
    'tertiary',
    'disabled',
    'accent',
    'success',
    'error',
    'warning',
    'ghost',
    'none',
    'sm',
    'rtl',
  ]) {
    expect(translate(value, 'zh-CN')).toBe(value);
  }
  expect(translate('Primary', 'zh-CN')).toBe('主要');
  expect(translate('Ghost', 'zh-CN')).toBe('透明样式');
  expect(translate('Draft', 'zh-CN')).toBe('草稿');
  expect(translate('Hi, Andrew', 'zh-CN')).toBe('嗨，Andrew');
  expect(translate('Stroke', 'zh-CN')).toBe('描边');
  expect(translate('Horizontal', 'zh-CN')).toBe('水平');
});

it('retains dedicated Storybook checks without excluding ordinary keyboard features or play functions', () => {
  expect(
    preservedStoryReason({id: 'core-typeahead--logical-order'}),
  ).toBeTruthy();
  expect(
    preservedStoryReason({id: 'core-grid--grid-span-with-long-content'}),
  ).toBeTruthy();
  expect(
    preservedStoryReason({
      id: 'richtext-richtexteditor--markdown-parity',
      title: 'RichText/RichTextEditor',
      name: 'Markdown parity: side by side',
    }),
  ).toBeTruthy();
  expect(
    preservedStoryReason({id: 'a11y-test--default', title: 'A11y/Test'}),
  ).toBeTruthy();
  expect(preservedStoryReason({title: 'Core/CalendarHydration'})).toBeTruthy();
  expect(
    preservedStoryReason({
      title: 'Core/Toast',
      name: 'Accessibility / Nested viewport landmark',
    }),
  ).toBeTruthy();
  expect(
    preservedStoryReason({title: 'Core/Button', name: 'Readiness / probe'}),
  ).toBeTruthy();
  expect(
    preservedStoryReason({
      title: 'Core/Hooks/useKeyboardHint',
      name: 'Default',
    }),
  ).toBeNull();
  expect(
    preservedStoryReason({
      title: 'Core/Typeahead',
      name: 'Incremental results',
      tags: ['play-fn', 'no-visual'],
    }),
  ).toBeNull();
});
