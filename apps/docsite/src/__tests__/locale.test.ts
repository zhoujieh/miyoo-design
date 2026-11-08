// @vitest-environment jsdom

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
afterEach(() => vi.restoreAllMocks());

describe('site language', () => {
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
  });

  it('lets Chinese component searches use the existing canonical search API', () => {
    expect(toSearchQuery('按钮')).toBe('Button');
    expect(toSearchQuery('Button')).toBe('Button');
    expect(toSearchQuery('主题')).toBe('theme');
  });
});
