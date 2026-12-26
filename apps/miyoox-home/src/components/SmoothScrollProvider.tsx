// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import {ReactLenis, useLenis, type LenisRef} from 'lenis/react';
import {cancelFrame, frame, useReducedMotion} from 'motion/react';
import {WORKS} from '../data/content';

interface ScrollNavigatorContextValue {
  scrollToTop: () => void;
  scrollToTopImmediate: () => void;
  scrollToTarget: (selector: string, offset?: number) => void;
  scrollToWorkIndex: (index: number) => void;
}

const ScrollNavigatorContext =
  createContext<ScrollNavigatorContextValue | null>(null);

function ScrollNavigatorBridge({children}: {children: ReactNode}) {
  const lenis = useLenis();
  const prefersReduced = useReducedMotion();

  const scrollToY = useCallback(
    (y: number, duration = 1.05) => {
      const clampedY = Math.max(0, y);
      if (lenis && !prefersReduced) {
        lenis.scrollTo(clampedY, {
          duration,
          easing: t => 1 - Math.pow(1 - t, 3),
        });
      } else {
        window.scrollTo({
          top: clampedY,
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
      }
    },
    [lenis, prefersReduced],
  );

  const scrollToTop = useCallback(() => {
    scrollToY(0, 0.9);
  }, [scrollToY]);

  const scrollToTopImmediate = useCallback(() => {
    if (lenis) {
      lenis.scrollTo(0, {immediate: true});
    }
    window.scrollTo(0, 0);
  }, [lenis]);

  const scrollToTarget = useCallback(
    (selector: string, offset = -76) => {
      const target = document.querySelector<HTMLElement>(selector);
      if (!target) {
        return;
      }
      const top = target.getBoundingClientRect().top + window.scrollY + offset;
      scrollToY(top, 1.0);
    },
    [scrollToY],
  );

  const scrollToWorkIndex = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(WORKS.length - 1, index));
      const isCompact = window.matchMedia('(max-width: 1023px)').matches;

      if (isCompact) {
        const work = WORKS[clampedIndex];
        const card = document.getElementById(`work-card-${work.id}`);
        if (card) {
          const top = card.getBoundingClientRect().top + window.scrollY - 82;
          scrollToY(top, 0.95);
        }
        return;
      }

      const track = document.getElementById('works');
      if (!track) {
        return;
      }

      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);

      // Map each of the 4 work segments cleanly into its scroll-driven sticky slot.
      const segmentTargets = [0.04, 0.34, 0.62, 0.92];
      const ratio = segmentTargets[clampedIndex] ?? 0;
      const targetY = trackTop + scrollable * ratio;
      scrollToY(targetY, 1.05);
    },
    [scrollToY],
  );

  const value = useMemo(
    () => ({
      scrollToTop,
      scrollToTopImmediate,
      scrollToTarget,
      scrollToWorkIndex,
    }),
    [scrollToTop, scrollToTopImmediate, scrollToTarget, scrollToWorkIndex],
  );

  return (
    <ScrollNavigatorContext.Provider value={value}>
      {children}
    </ScrollNavigatorContext.Provider>
  );
}

export function useScrollNavigator(): ScrollNavigatorContextValue {
  const ctx = useContext(ScrollNavigatorContext);
  if (!ctx) {
    throw new Error(
      'useScrollNavigator must be used within SmoothScrollProvider',
    );
  }
  return ctx;
}

/**
 * Root Lenis smooth-scroll provider coupled to Motion's frame.setup loop
 * for zero-jitter synchronization with useScroll / useTransform.
 * Automatically falls back to native scroll under prefers-reduced-motion.
 */
export function SmoothScrollProvider({children}: {children: ReactNode}) {
  const lenisRef = useRef<LenisRef>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) {
      return;
    }

    function update(data: {timestamp: number}) {
      lenisRef.current?.lenis?.raf(data.timestamp);
    }

    frame.setup(update, true);
    return () => cancelFrame(update);
  }, [prefersReduced]);

  if (prefersReduced) {
    return <ScrollNavigatorBridge>{children}</ScrollNavigatorBridge>;
  }

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        autoRaf: false,
        lerp: 0.1,
        smoothWheel: true,
        touchMultiplier: 1.4,
      }}>
      <ScrollNavigatorBridge>{children}</ScrollNavigatorBridge>
    </ReactLenis>
  );
}
