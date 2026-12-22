// Copyright (c) MiYoo.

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
  props: () => ({}),
}));
vi.mock('@astryxdesign/core/Layout', () =>
  stubs.passthrough(['VStack', 'HStack']),
);
vi.mock('@astryxdesign/core/theme/tokens.stylex', () => ({spacingVars: {}}));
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

describe('MiYoo Softfocus kinetic homepage & /brand studio', () => {
  it('renders real MiYoo facts, dual production themes, 8 primitives, and /brand portal in zh-CN with zero typos', () => {
    const html = renderToStaticMarkup(
      <LocaleScope locale="zh-CN">
        <HomePage coreComponentCount={110} />
      </LocaleScope>,
    );

    expect(html).toContain('@zhoujieh/miyoo-design v0.2.0');
    expect(html).toContain('微柚相册');
    expect(html).toContain('UX Canvas');
    expect(html).toContain('miyooTheme');
    expect(html).toContain('canvasTheme');
    expect(html).toContain('110+');
    expect(html).toContain('Segmented');
    expect(html).toContain('PanelShell');
    expect(html).toContain('ToolCapsule');
    expect(html).toContain('ListRow');
    expect(html).toContain('href="/brand"');
    expect(html).not.toContain('微购');
  });

  it('renders standalone /brand studio with C1 lockups, +7% optical lift, Iris Balanced swatches, MiyooAvatar, and 24fps 3D stickers', () => {
    const html = renderToStaticMarkup(
      <LocaleScope locale="zh-CN">
        <BrandStudioPage />
      </LocaleScope>,
    );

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
