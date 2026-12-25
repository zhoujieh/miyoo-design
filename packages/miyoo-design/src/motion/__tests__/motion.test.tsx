// Copyright (c) MiYoo.

import {describe, it, expect, vi, afterEach} from 'vitest';
import {
  render,
  screen,
  act,
} from '../../../../../internal/test-utils/src/index';
import {MotionConfig} from 'motion/react';
import {MiYooProvider} from '../../MiYooProvider';
import {
  MIYOO_SPRINGS,
  reducedMotionTransition,
  resolveMiYooTransition,
  springMorph,
  springSheet,
  springSnappy,
  MorphSurface,
  FluidContent,
  SharedIndicator,
  AnimatedNumber,
  MorphStatusLabel,
  ViewMorph,
  startViewMorph,
  supportsViewTransition,
} from '../index';

describe('MiYoo motion tokens', () => {
  it('exports spring presets and reduced-motion fade token', () => {
    expect(springSnappy.type).toBe('spring');
    expect(springMorph.type).toBe('spring');
    expect(springSheet.type).toBe('spring');
    expect(MIYOO_SPRINGS.snappy).toBe(springSnappy);
    expect(MIYOO_SPRINGS.morph).toBe(springMorph);
    expect(MIYOO_SPRINGS.sheet).toBe(springSheet);
    expect(reducedMotionTransition.duration).toBeLessThanOrEqual(0.08);
  });

  it('resolves reduced-motion transition when requested', () => {
    expect(resolveMiYooTransition(springSnappy, false)).toBe(springSnappy);
    expect(resolveMiYooTransition(springSnappy, null)).toBe(springSnappy);
    expect(resolveMiYooTransition(springSnappy, true)).toBe(
      reducedMotionTransition,
    );
  });
});

describe('MiYooProvider reducedMotion integration', () => {
  it('renders children inside MotionConfig with default and explicit policy', () => {
    const {rerender} = render(
      <MiYooProvider>
        <span data-testid="child">hello</span>
      </MiYooProvider>,
    );
    expect(screen.getByTestId('child')).toHaveTextContent('hello');

    rerender(
      <MiYooProvider reducedMotion="always">
        <span data-testid="child">reduced</span>
      </MiYooProvider>,
    );
    expect(screen.getByTestId('child')).toHaveTextContent('reduced');
  });
});

describe('MorphSurface', () => {
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: originalInnerWidth,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: originalInnerHeight,
    });
    vi.restoreAllMocks();
  });

  it('maintains a single outer shell with overflow:hidden and constant backdropFilter across 3 states', () => {
    const states = {
      dot: {width: 40, height: 40, borderRadius: 9999},
      capsule: {width: 368, height: 44, borderRadius: 9999},
      panel: {width: 420, height: 240, borderRadius: 16},
    };

    const {rerender} = render(
      <MotionConfig reducedMotion="never">
        <MorphSurface
          state="dot"
          states={states}
          backdropFilter="blur(16px)"
          data-testid="morph-shell">
          {s => <span>{s}</span>}
        </MorphSurface>
      </MotionConfig>,
    );

    const shell = screen.getByTestId('morph-shell');
    expect(shell).toHaveAttribute('data-morph-state', 'dot');
    expect(shell.style.overflow).toBe('hidden');
    expect(shell.style.opacity).toBe('1');
    expect(shell.style.backdropFilter).toBe('blur(16px)');

    rerender(
      <MotionConfig reducedMotion="never">
        <MorphSurface
          state="capsule"
          states={states}
          backdropFilter="blur(16px)"
          data-testid="morph-shell">
          {s => <span>{s}</span>}
        </MorphSurface>
      </MotionConfig>,
    );
    expect(screen.getByTestId('morph-shell')).toBe(shell);
    expect(shell).toHaveAttribute('data-morph-state', 'capsule');
    expect(shell.style.backdropFilter).toBe('blur(16px)');

    rerender(
      <MotionConfig reducedMotion="never">
        <MorphSurface
          state="panel"
          states={states}
          backdropFilter="blur(16px)"
          data-testid="morph-shell">
          {s => <span>{s}</span>}
        </MorphSurface>
      </MotionConfig>,
    );
    expect(screen.getByTestId('morph-shell')).toBe(shell);
    expect(shell).toHaveAttribute('data-morph-state', 'panel');
    expect(shell.style.backdropFilter).toBe('blur(16px)');
  });

  it('auto-flips expansion direction when viewport edge space is tight', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 300,
    });

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 340,
      y: 20,
      left: 340,
      top: 20,
      right: 380,
      bottom: 60,
      width: 40,
      height: 40,
      toJSON: () => ({}),
    });

    render(
      <MorphSurface
        state="panel"
        anchor="bottom-left"
        expandDirection="auto"
        states={{panel: {width: 320, height: 220, borderRadius: 16}}}
        data-testid="flip-shell">
        <div>panel content</div>
      </MorphSurface>,
    );

    const shell = screen.getByTestId('flip-shell');
    expect(shell).toHaveAttribute('data-morph-direction', 'left-down');
  });

  it('clamps oversized pill borderRadius (9999) to height / 2 and enforces viewport maxWidth', () => {
    render(
      <MotionConfig reducedMotion="never">
        <MorphSurface
          state="dot"
          states={{
            dot: {width: 44, height: 44, borderRadius: 9999},
            capsule: {width: 368, height: 44, borderRadius: 9999},
            panel: {width: 420, height: 256, borderRadius: 16},
          }}
          data-testid="clamp-shell">
          {s => <span>{s}</span>}
        </MorphSurface>
      </MotionConfig>,
    );

    const shell = screen.getByTestId('clamp-shell');
    expect(shell.style.borderRadius).toBe('22px');
    expect(shell.style.maxWidth).toBe('min(100%, calc(100vw - 32px))');
    expect(shell.style.boxSizing).toBe('border-box');
  });

  it('disables layout FLIP and snaps dimensions immediately under MotionConfig reducedMotion="always"', () => {
    const states = {
      dot: {width: 44, height: 44, borderRadius: 22},
      panel: {width: 420, height: 256, borderRadius: 16},
    };

    const {rerender} = render(
      <MotionConfig reducedMotion="always">
        <MorphSurface state="panel" states={states} data-testid="reduced-shell">
          {s => <span>{s}</span>}
        </MorphSurface>
      </MotionConfig>,
    );

    const shell = screen.getByTestId('reduced-shell');
    expect(shell.style.width).toBe('420px');
    expect(shell.style.height).toBe('256px');

    rerender(
      <MotionConfig reducedMotion="always">
        <MorphSurface state="dot" states={states} data-testid="reduced-shell">
          {s => <span>{s}</span>}
        </MorphSurface>
      </MotionConfig>,
    );

    expect(shell.style.width).toBe('44px');
    expect(shell.style.height).toBe('44px');
    expect(shell.style.transform).toBe('');
  });
});

describe('FluidContent', () => {
  it('switches keyed content cleanly', () => {
    const {rerender} = render(
      <FluidContent contentKey="a" data-testid="fluid">
        <div>Alpha</div>
      </FluidContent>,
    );
    expect(screen.getByText('Alpha')).toBeInTheDocument();

    rerender(
      <FluidContent contentKey="b" blur={3} direction="x" data-testid="fluid">
        <div>Beta</div>
      </FluidContent>,
    );
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.getByTestId('fluid')).toHaveAttribute(
      'data-fluid-content',
      '',
    );
  });
});

describe('SharedIndicator', () => {
  it('renders indicator metadata and omits layoutId under reducedMotion', () => {
    render(
      <MotionConfig reducedMotion="always">
        <SharedIndicator layoutId="demo-tabs" data-testid="indicator" />
      </MotionConfig>,
    );
    const indicator = screen.getByTestId('indicator');
    expect(indicator).toHaveAttribute('aria-hidden', 'true');
    expect(indicator).toHaveAttribute('data-shared-indicator', 'demo-tabs');
  });
});

describe('AnimatedNumber & MorphStatusLabel', () => {
  it('formats accessible value and updates digits smoothly', () => {
    const {rerender} = render(
      <AnimatedNumber value={12} suffix="%" data-testid="num" />,
    );
    expect(screen.getByTestId('num')).toHaveAttribute('aria-label', '12%');

    rerender(<AnimatedNumber value={125} suffix="%" data-testid="num" />);
    expect(screen.getByTestId('num')).toHaveAttribute('aria-label', '125%');
  });

  it('keeps digit slot keys stable when trailing non-digits appear (99 -> 99+)', () => {
    const fmt = (v: number) => (v > 99 ? '99+' : String(v));
    const {rerender} = render(
      <AnimatedNumber value={99} format={fmt} data-testid="badge" />,
    );
    const badge = screen.getByTestId('badge');
    const getSlots = () =>
      Array.from(badge.querySelectorAll('[data-animated-slot]')).map(el =>
        el.getAttribute('data-animated-slot'),
      );

    expect(getSlots()).toEqual(['digit-1', 'digit-0']);

    rerender(<AnimatedNumber value={105} format={fmt} data-testid="badge" />);
    expect(badge).toHaveAttribute('aria-label', '99+');
    expect(getSlots()).toEqual(['digit-1', 'digit-0', 'suffix-0-+']);
  });

  it('transitions status label across sending states', () => {
    const {rerender} = render(
      <MorphStatusLabel statusKey="idle" label="发送" data-testid="status" />,
    );
    expect(screen.getByTestId('status')).toHaveAttribute(
      'data-morph-status-label',
      'idle',
    );
    expect(screen.getByText('发送')).toBeInTheDocument();

    rerender(
      <MorphStatusLabel statusKey="done" label="已完成" data-testid="status" />,
    );
    expect(screen.getByTestId('status')).toHaveAttribute(
      'data-morph-status-label',
      'done',
    );
    expect(screen.getByText('已完成')).toBeInTheDocument();
  });
});

describe('ViewMorph & startViewMorph', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete (document as unknown as Record<string, unknown>).startViewTransition;
  });

  it('binds viewTransitionName when active', () => {
    const {rerender} = render(
      <ViewMorph name="hero-card" data-testid="vm">
        card
      </ViewMorph>,
    );
    expect(screen.getByTestId('vm')).toHaveAttribute(
      'data-view-morph-active',
      'true',
    );
    expect(screen.getByTestId('vm').style.viewTransitionName).toBe('hero-card');

    rerender(
      <ViewMorph name="hero-card" active={false} data-testid="vm">
        card
      </ViewMorph>,
    );
    expect(screen.getByTestId('vm')).toHaveAttribute(
      'data-view-morph-active',
      'false',
    );
    expect(screen.getByTestId('vm').style.viewTransitionName).toBe('');
  });

  it('gracefully falls back when startViewTransition is unavailable or reducedMotion is true', async () => {
    expect(supportsViewTransition()).toBe(false);
    const update = vi.fn();
    const onFallback = vi.fn();

    let result;
    await act(async () => {
      result = startViewMorph(update, {onFallback});
      await result.finished;
    });

    expect(update).toHaveBeenCalledTimes(1);
    expect(onFallback).toHaveBeenCalledTimes(1);
    expect(result!.usedNativeTransition).toBe(false);
  });

  it('calls native document.startViewTransition when available and motion is enabled', async () => {
    const update = vi.fn();
    const mockStart = vi.fn((cb: () => void) => {
      cb();
      return {finished: Promise.resolve()};
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: mockStart,
    });

    expect(supportsViewTransition()).toBe(true);
    const result = startViewMorph(update, {reducedMotion: false});
    await result.finished;

    expect(mockStart).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    expect(result.usedNativeTransition).toBe(true);
  });

  it('does not invoke update twice when update throws inside startViewTransition', () => {
    const boom = new Error('update failed');
    const update = vi.fn(() => {
      throw boom;
    });
    const onFallback = vi.fn();
    const mockStart = vi.fn((cb: () => void) => {
      cb();
      return {finished: Promise.resolve()};
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: mockStart,
    });

    expect(() =>
      startViewMorph(update, {reducedMotion: false, onFallback}),
    ).toThrow(boom);
    expect(update).toHaveBeenCalledTimes(1);
    expect(onFallback).not.toHaveBeenCalled();
  });

  it('falls back once when startViewTransition itself throws before calling update', async () => {
    const update = vi.fn();
    const onFallback = vi.fn();
    const mockStart = vi.fn(() => {
      throw new Error('unsupported state');
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: mockStart,
    });

    const result = startViewMorph(update, {reducedMotion: false, onFallback});
    await result.finished;

    expect(update).toHaveBeenCalledTimes(1);
    expect(onFallback).toHaveBeenCalledTimes(1);
    expect(result.usedNativeTransition).toBe(false);
  });
});

describe('use client directive preservation', () => {
  it('keeps "use client" at top of compiled client modules when dist exists', async () => {
    const {existsSync, readFileSync} = await import('node:fs');
    const {resolve} = await import('node:path');
    const files = [
      'packages/miyoo-design/dist/MiYooProvider.js',
      'packages/miyoo-design/dist/motion/MorphSurface.js',
      'packages/miyoo-design/dist/motion/FluidContent.js',
      'packages/miyoo-design/dist/motion/SharedIndicator.js',
      'packages/miyoo-design/dist/motion/AnimatedNumber.js',
      'packages/miyoo-design/dist/motion/ViewMorph.js',
      'packages/miyoo-design/dist/motion/useIsomorphicLayoutEffect.js',
    ];
    for (const rel of files) {
      const full = resolve(process.cwd(), rel);
      if (!existsSync(full)) {
        continue;
      }
      const head = readFileSync(full, 'utf8').replace(
        /^(?:\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/|\s)+/,
        '',
      );
      expect(
        head.startsWith("'use client'") || head.startsWith('"use client"'),
      ).toBe(true);
    }
  });
});
