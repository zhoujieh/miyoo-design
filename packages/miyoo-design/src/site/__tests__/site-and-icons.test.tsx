// Copyright (c) MiYoo.

import {describe, expect, it, vi} from 'vitest';
import {
  fireEvent,
  render,
  screen,
} from '../../../../../internal/test-utils/src/index';
import {MotionConfig} from 'motion/react';
import {
  AnimatedIcon,
  CopyCheckIcon,
  ExternalArrowIcon,
  LanguageSwitchIcon,
  MenuMorphIcon,
  PlayPauseIcon,
  StatusDotIcon,
  TerminalIcon,
  ThemeMorphIcon,
} from '../../icons/index';
import {
  SiteBrandLockup,
  SiteChangelogView,
  SiteCommandBox,
  SiteFooter,
  SiteGlassHeader,
  SiteUtilityControls,
  checkSiteChangelogSync,
  parseChangelogMarkdown,
} from '../index';

describe('animated icons', () => {
  it('renders AnimatedIcon and respects reducedMotion override', () => {
    const {container} = render(
      <MotionConfig reducedMotion="always">
        <AnimatedIcon animation="pulse" label="pulse-icon" reducedMotion>
          <span />
        </AnimatedIcon>
        <ThemeMorphIcon isDark={false} />
        <LanguageSwitchIcon />
        <ExternalArrowIcon />
        <CopyCheckIcon copied={false} />
        <MenuMorphIcon open={false} />
        <PlayPauseIcon playing={false} />
        <TerminalIcon />
        <StatusDotIcon tone="iris" pulse />
      </MotionConfig>,
    );

    expect(
      container
        .querySelector('[data-miyoo-animated-icon]')
        ?.getAttribute('data-animation'),
    ).toBe('reduced');
    expect(
      container.querySelector('[data-miyoo-icon="theme-morph"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-miyoo-icon="language-switch"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-miyoo-icon="external-arrow"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-miyoo-icon="copy-check"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-miyoo-icon="menu-morph"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-miyoo-icon="play-pause"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-miyoo-icon="terminal"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-miyoo-icon="status-dot"]'),
    ).toBeTruthy();
  });

  it('toggles morph states cleanly', () => {
    const {container, rerender} = render(<ThemeMorphIcon isDark={false} />);
    expect(
      container
        .querySelector('[data-miyoo-icon="theme-morph"]')
        ?.getAttribute('data-mode'),
    ).toBe('light');
    rerender(<ThemeMorphIcon isDark={true} />);
    expect(
      container
        .querySelector('[data-miyoo-icon="theme-morph"]')
        ?.getAttribute('data-mode'),
    ).toBe('dark');

    rerender(<CopyCheckIcon copied={true} />);
    expect(
      container
        .querySelector('[data-miyoo-icon="copy-check"]')
        ?.getAttribute('data-copied'),
    ).toBe('true');

    rerender(<MenuMorphIcon open={true} />);
    expect(
      container
        .querySelector('[data-miyoo-icon="menu-morph"]')
        ?.getAttribute('data-open'),
    ).toBe('true');

    rerender(<PlayPauseIcon playing={true} />);
    expect(
      container
        .querySelector('[data-miyoo-icon="play-pause"]')
        ?.getAttribute('data-playing'),
    ).toBe('true');
  });
});

describe('site foundation components', () => {
  it('renders SiteBrandLockup per locale and mode', () => {
    render(
      <SiteBrandLockup
        locale="zh"
        mode="dark"
        lightSrc={{zh: '/zh-l.svg', en: '/en-l.svg'}}
        darkSrc={{zh: '/zh-d.svg', en: '/en-d.svg'}}
      />,
    );
    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBe('/zh-d.svg');
  });

  it('renders SiteUtilityControls and triggers callbacks', () => {
    const onLang = vi.fn();
    const onTheme = vi.fn();
    render(
      <SiteUtilityControls
        locale="zh"
        isDark={false}
        onToggleLocale={onLang}
        onToggleTheme={onTheme}
      />,
    );
    fireEvent.click(screen.getByLabelText('Switch to English'));
    fireEvent.click(screen.getByLabelText('切换为深色主题'));
    expect(onLang).toHaveBeenCalledTimes(1);
    expect(onTheme).toHaveBeenCalledTimes(1);
  });

  it('renders SiteGlassHeader with mobile drawer toggle', () => {
    render(
      <SiteGlassHeader
        brand={<span>MiYoo</span>}
        navItems={[
          {label: '文档', href: '/docs', active: true},
          {label: '品牌', href: '/brand'},
        ]}
        frosted
      />,
    );
    const trigger = screen.getByLabelText('切换菜单');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('renders SiteFooter with default ICP/MPS beian links', () => {
    render(
      <SiteFooter
        columns={[
          {
            heading: '产品',
            links: [
              {
                label: '设计系统',
                href: 'https://design.miyoox.com',
                external: true,
              },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByText('湘ICP备2026024787号-2')).toBeTruthy();
    expect(screen.getByText('湘公网安备43072602000277号')).toBeTruthy();
  });

  it('copies command in SiteCommandBox', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: {writeText},
      configurable: true,
    });
    render(<SiteCommandBox command="pnpm add @zhoujieh/miyoo-design" />);
    fireEvent.click(screen.getByLabelText('复制命令'));
    expect(writeText).toHaveBeenCalledWith('pnpm add @zhoujieh/miyoo-design');
  });

  it('parses CHANGELOG.md, validates sync, and renders SiteChangelogView', () => {
    const md = [
      '# Changelog',
      '',
      '## [0.3.2] - 2026-12-28',
      '### 新增',
      '- 支持全线官网底座',
      '',
      '## [0.3.1] - 2026-12-20',
      '### 修复',
      '- 修复导航遮罩层级',
    ].join('\n');

    const entries = parseChangelogMarkdown(md);
    expect(entries).toHaveLength(2);
    expect(entries[0].version).toBe('0.3.2');
    expect(entries[0].date).toBe('2026-12-28');
    expect(entries[0].sections[0].items[0]).toBe('支持全线官网底座');

    expect(
      checkSiteChangelogSync({
        pkgVersion: '0.3.2',
        changelogMarkdown: md,
        siteVersion: 'v0.3.2',
      }).ok,
    ).toBe(true);

    const mismatch = checkSiteChangelogSync({
      pkgVersion: '0.4.0',
      changelogMarkdown: md,
      siteVersion: '0.3.2',
    });
    expect(mismatch.ok).toBe(false);
    expect(mismatch.errors.length).toBe(2);

    render(<SiteChangelogView markdown={md} maxEntries={1} />);
    expect(screen.getByText('v0.3.2')).toBeTruthy();
    expect(screen.queryByText('v0.3.1')).toBeNull();
  });
});
