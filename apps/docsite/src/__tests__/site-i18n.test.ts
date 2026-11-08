import {describe, expect, it} from 'vitest';
import {
  DEFAULT_SITE_LOCALE,
  SITE_LOCALE_STORAGE_KEY,
  isSiteLocale,
  siteText,
  componentSearchTerms,
  siteSearchQuery,
} from '../lib/siteI18n';

describe('MiYoo website Chinese-English language', () => {
  it('defaults to simplified Chinese with a stable persisted key', () => {
    expect(DEFAULT_SITE_LOCALE).toBe('zh-CN');
    expect(SITE_LOCALE_STORAGE_KEY).toBe('miyoo-design:site-locale');
    expect(isSiteLocale('zh-CN')).toBe(true);
    expect(isSiteLocale('en')).toBe(true);
    expect(isSiteLocale('fr')).toBe(false);
    expect(isSiteLocale(null)).toBe(false);
  });

  it('changes UI text while retaining canonical identifiers', () => {
    expect(siteText('Components', 'zh-CN')).toBe('组件');
    expect(siteText('Components', 'en')).toBe('Components');
    expect(siteText('Button', 'zh-CN')).toBe('Button');
    expect(siteText('--color-accent', 'zh-CN')).toBe('--color-accent');
    expect(siteText('import {Button} from "@astryxdesign/core"', 'zh-CN'))
      .toBe('import {Button} from "@astryxdesign/core"');
  });

  it('allows English and Chinese component search', () => {
    expect(componentSearchTerms('Button', 'Button')).toContain('button');
    expect(componentSearchTerms('Button', 'Button')).toContain('按钮');
    expect(componentSearchTerms('TextInput', 'Text Input')).toContain('文本输入框');
    expect(siteSearchQuery('按钮')).toBe('Button');
    expect(siteSearchQuery('theme')).toBe('theme');
    expect(siteSearchQuery(' 主题 ')).toBe('theme');
  });
});
