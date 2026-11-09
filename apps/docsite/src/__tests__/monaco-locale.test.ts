// Copyright (c) MiYoo.

// @vitest-environment jsdom

import {beforeEach, describe, expect, it, vi} from 'vitest';
const locale = vi.hoisted(() => ({value: 'zh-CN'}));
vi.mock('../lib/i18n/localeStore', () => ({
  getBrowserLocale: () => locale.value,
}));
beforeEach(() => {
  vi.resetModules();
  document.head.innerHTML = '';
  locale.value = 'zh-CN';
  vi.restoreAllMocks();
});

describe('official Monaco language bootstrap', () => {
  it('loads official Chinese messages once before resolving editor startup', async () => {
    const {prepareMonacoLocale} =
      await import('../app/playground/monacoLocale');
    const ready = prepareMonacoLocale();
    expect(prepareMonacoLocale()).toBe(ready);
    const script = document.head.querySelector('script')!;
    expect(script.getAttribute('src')).toBe('/monaco/nls.messages.zh-cn.js');
    script.dispatchEvent(new Event('load'));
    await ready;
    locale.value = 'en';
    expect(prepareMonacoLocale()).toBe(ready);
    expect(document.head.querySelectorAll('script')).toHaveLength(1);
  });
  it('keeps an initial English choice on the built-in English messages', async () => {
    locale.value = 'en';
    const {prepareMonacoLocale} =
      await import('../app/playground/monacoLocale');
    await prepareMonacoLocale();
    expect(document.head.querySelector('script')).toBeNull();
  });
  it('keeps editor startup available when optional language messages fail to load', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const {prepareMonacoLocale} =
      await import('../app/playground/monacoLocale');
    const ready = prepareMonacoLocale();
    document.head.querySelector('script')!.dispatchEvent(new Event('error'));
    await expect(ready).resolves.toBeUndefined();
    expect(warning).toHaveBeenCalledOnce();
  });
});
