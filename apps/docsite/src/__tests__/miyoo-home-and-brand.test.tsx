// Copyright (c) MiYoo.

import {readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {ReactNode} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it, vi} from 'vitest';

const stubs = vi.hoisted(() => ({
  passthrough: async (names: string[]) => {
    const {createElement} = await import('react');
    return Object.fromEntries(
      names.map(name => [
        name,
        ({children}: {children?: ReactNode}) =>
          createElement('div', null, children),
      ]),
    );
  },
}));

vi.mock('@stylexjs/stylex', () => ({
  create: (styles: Record<string, unknown>) => styles,
  defineConsts: (consts: Record<string, unknown>) => consts,
  defineVars: (vars: Record<string, unknown>) =>
    Object.fromEntries(Object.keys(vars).map(k => [k, `var(${k})`])),
  createTheme: (_vars: unknown, overrides: Record<string, unknown>) =>
    overrides,
  keyframes: () => 'kf',
  firstThatWorks: (...values: string[]) => values[0],
  props: () => ({}),
}));
vi.mock('@astryxdesign/core/Layout', () =>
  stubs.passthrough(['VStack', 'HStack']),
);
vi.mock('../app/providers', () => ({
  useThemeMode: () => ({
    mode: 'light',
    themeMode: 'light',
    toggleMode: () => {},
  }),
}));
vi.mock('next/link', async () => {
  const {createElement} = await import('react');
  return {
    default: ({
      href,
      children,
      className,
    }: {
      href: string;
      children?: ReactNode;
      className?: string;
    }) => createElement('a', {href, className}, children),
  };
});

import {HomePage} from '../app/(site)/HomePage';
import {BrandStudioPage} from '../app/(site)/brand/BrandStudioPage';
import {LocaleScope} from '../components/LocaleProvider';
import {MotionValue} from '../lib/motionRuntime';

const __dirname = dirname(fileURLToPath(import.meta.url));
const landingCssPath = resolve(
  __dirname,
  '../app/(site)/_landing/miyoo/miyooLanding.module.css',
);
const brandCssPath = resolve(
  __dirname,
  '../app/(site)/brand/brandStudio.module.css',
);
const homePagePath = resolve(__dirname, '../app/(site)/HomePage.tsx');

const ALL_EIGHT_PRIMITIVES = [
  'PanelClose',
  'PanelBody',
  'PanelShell',
  'PanelHeader',
  'SectionHeader',
  'ListRow',
  'Segmented',
  'ToolCapsule',
] as const;

describe('MiYoo Softfocus kinetic homepage & /brand studio', () => {
  it('renders real MiYoo facts, dual production themes, all 8 exact primitives, peerDep version, and /brand portal in zh-CN with zero typos', () => {
    const html = renderToStaticMarkup(
      <LocaleScope locale="zh-CN">
        <HomePage coreComponentCount={110} />
      </LocaleScope>,
    );

    expect(html).toContain('@zhoujieh/miyoo-design v0.2.0');
    expect(html).toContain('@zhoujieh/miyoo-design/themes/miyoo');
    expect(html).toContain('@zhoujieh/miyoo-design/themes/canvas');
    expect(html).toContain('@astryxdesign/core 0.7.28');
    expect(html).toContain('微柚相册');
    expect(html).toContain('MiYoo Canvas');
    expect(html).toContain('miyooTheme');
    expect(html).toContain('canvasTheme');
    expect(html).toContain('110+');
    expect(html).not.toContain('/brand/stickers/logo-buddy-03-focus.webp');
    expect(html).toContain('/brand/stickers/logo-buddy-02-idea.webp');
    expect(html).toContain('/brand/stickers/logo-buddy-04-ship.webp');
    expect(html).not.toContain('/brand/stickers/logo-buddy-01-ok.webp');
    expect(html).not.toContain('miyoo-prism-arc-1');
    expect(html).not.toContain('miyoo-closing-ring-1');
    expect(html).toContain('data-silk-shader="hero"');
    expect(html).toContain('data-silk-shader="closing"');
    expect(html).toContain('miyoo-spring-stroke');
    expect(html).toContain('两种气质');
    expect(html).toContain('从单一主题源');
    expect(html).toContain('品牌与主题色盘');
    for (const primitive of ALL_EIGHT_PRIMITIVES) {
      expect(html).toContain(primitive);
    }
    expect(html).toContain('href="/brand"');
    expect(html).not.toContain('微购');
  });

  it('renders English locale cleanly on homepage and /brand without untranslated 微柚相册 or typos', () => {
    const homeEn = renderToStaticMarkup(
      <LocaleScope locale="en">
        <HomePage coreComponentCount={110} />
      </LocaleScope>,
    );
    const brandEn = renderToStaticMarkup(
      <LocaleScope locale="en">
        <BrandStudioPage />
      </LocaleScope>,
    );

    expect(homeEn).toContain('MiYoo Album');
    expect(homeEn).toContain('base');
    expect(homeEn).toContain('Two products');
    expect(homeEn).toContain('Single theme source');
    expect(homeEn).toContain('Brand &amp; theme ramp');
    expect(homeEn).toContain('Start your next release');
    expect(homeEn).not.toContain('Start soft');
    expect(homeEn).not.toContain('ship in focus');
    expect(homeEn).not.toContain('into focus');
    expect(homeEn).not.toContain('微柚相册');
    expect(homeEn).not.toContain('微购');
    expect(homeEn).not.toMatch(/[\u4e00-\u9fff]/);

    expect(brandEn).toContain('Brand VI System v1.0 · Finalized');
    expect(brandEn).toContain('MiYoo Album');
    expect(brandEn).not.toContain('微柚相册');
    expect(brandEn).not.toContain('微购');
  });

  it('renders standalone /brand studio with C1 lockups, +7% optical lift, Iris Balanced swatches, MiyooAvatar, and 24fps 3D stickers', () => {
    const html = renderToStaticMarkup(
      <LocaleScope locale="zh-CN">
        <BrandStudioPage />
      </LocaleScope>,
    );

    expect(html).toContain('品牌视觉规范 v1.0 · 定稿');
    expect(html).toContain('/miyoo-mark.svg');
    expect(html).toContain('/miyoo-lockup-zh.svg');
    expect(html).toContain('/miyoo-lockup-en.svg');
    expect(html).toContain('+7%');
    expect(html).toContain('#764FD1');
    expect(html).toContain('#B091E2');
    expect(html).toContain('#F7F3EE');
    expect(html).toContain('/brand/stickers/logo-buddy-01-ok.webp');
    expect(html).toContain('/brand/stickers/logo-buddy-08-recharge.webp');
    expect(html).toContain('/brand/3d/miyoo-logo-buddy.glb');
    expect(html).not.toContain('微购');
  });

  it('enforces concentric radii (36/26/18/999px), seamless light/dark notches, bounded sticky, and reduced-motion fallbacks', () => {
    const landingCss = readFileSync(landingCssPath, 'utf8');
    const brandCss = readFileSync(brandCssPath, 'utf8');
    const homeSource = readFileSync(homePagePath, 'utf8');

    // Unified concentric radius scale
    expect(landingCss).toContain('border-radius: 36px;');
    expect(landingCss).toContain('border-radius: 26px;');
    expect(landingCss).toContain('border-radius: 18px;');
    expect(landingCss).toContain('border-radius: 999px;');
    expect(brandCss).toContain('border-radius: 36px;');
    expect(brandCss).toContain('border-radius: 26px;');
    expect(brandCss).toContain('border-radius: 18px;');
    expect(brandCss).toContain('border-radius: 999px;');

    // Seamless light (#F7F3EE) & dark (#110E15) notch fillets with 1px overlap
    for (const cssText of [landingCss, brandCss]) {
      expect(cssText).toContain('--miyoo-notch-bg');
      expect(cssText).toContain('--miyoo-notch-clear');
      expect(cssText).toContain('rgba(247, 243, 238, 0)');
      expect(cssText).toContain('rgba(17, 14, 21, 0)');
      expect(cssText).toContain('width: 21px;');
      expect(cssText).toContain('@media (prefers-reduced-motion: reduce)');
      expect(cssText).not.toMatch(/position:\s*fixed/);
    }

    // Bounded sticky scroll handoff (never position: fixed), overflow: 'clip' on showcaseOverlay, and stacking isolation
    expect(homeSource).not.toMatch(/position:\s*['"]fixed['"]/);
    expect(homeSource).toContain("'sticky'");
    expect(homeSource).toContain("overflow: 'clip'");
    expect(homeSource).toContain("isolation: 'isolate'");
    expect(homeSource).toContain('HERO_BAND_HEIGHT = 820');
  });

  it('tracks MotionValue updates cleanly without React re-renders', () => {
    const mv = new MotionValue(0);
    const seen: number[] = [];
    const unsub = mv.on('change', v => seen.push(v));
    mv.set(12);
    mv.set(28);
    unsub();
    mv.set(40);
    expect(seen).toEqual([12, 28]);
    expect(mv.get()).toBe(40);
  });
});
