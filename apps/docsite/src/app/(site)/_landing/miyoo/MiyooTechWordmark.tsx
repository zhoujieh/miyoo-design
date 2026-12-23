// Copyright (c) MiYoo.

'use client';

/**
 * 100% Original Interactive Blueprint Vector Wordmark (`MiYoó Design`).
 *
 * - Normal state: clean translucent architectural solid fill
 * - Proximity interaction: smoothly crossfades each glyph from solid fill into
 *   a dashed SVG vector outline (`stroke-dasharray: 4 2`) accompanied by a
 *   design-tool blueprint selection frame (4 white-core Iris anchor nodes,
 *   fine hairline ticks, and floating vector specks) + elastic click-kick
 * - Idle state: subtle periodic auto-sweep invites discovery
 * - Performance: direct DOM rAF updates (zero React re-renders) paused
 *   immediately via IntersectionObserver when out of viewport
 * - Accessibility: honors `prefers-reduced-motion: reduce` with static clarity
 */

import React, {useEffect, useRef} from 'react';
import {useReducedMotion} from '../../../../lib/motionRuntime';
import css from './miyooLanding.module.css';

const WORDMARK_CHARS = Array.from('MiYoó Design');

interface GlyphState {
  current: number;
  kickVel: number;
  kickOffset: number;
  cx: number;
  cy: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function MiyooTechWordmark({mode}: {mode: 'light' | 'dark'}) {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const solidRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const strokeRefs = useRef<(SVGSVGElement | null)[]>([]);
  const frameRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const strokeColor = mode === 'dark' ? '#A994FF' : '#6D4CF6';

  useEffect(() => {
    const root = containerRef.current;
    if (!root || reduced) {
      return;
    }

    const states: GlyphState[] = WORDMARK_CHARS.map(() => ({
      current: 0,
      kickVel: 0,
      kickOffset: 0,
      cx: 0,
      cy: 0,
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    }));

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      lastMoveAt: 0,
    };

    let rafId: number | null = null;
    let isVisible = true;
    let lastTime = performance.now();

    const measureGlyphs = () => {
      for (let i = 0; i < WORDMARK_CHARS.length; i++) {
        const cell = cellRefs.current[i];
        if (!cell) {
          continue;
        }
        const rect = cell.getBoundingClientRect();
        const st = states[i];
        if (!st) {
          continue;
        }
        st.cx = rect.left + rect.width * 0.5;
        st.cy = rect.top + rect.height * 0.5;
        st.left = rect.left;
        st.right = rect.right;
        st.top = rect.top;
        st.bottom = rect.bottom;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastMoveAt = performance.now();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, [role="button"]')) {
        return;
      }
      measureGlyphs();
      for (let i = 0; i < WORDMARK_CHARS.length; i++) {
        if (WORDMARK_CHARS[i] === ' ') {
          continue;
        }
        const st = states[i];
        if (
          st &&
          e.clientX >= st.left - 8 &&
          e.clientX <= st.right + 8 &&
          e.clientY >= st.top - 10 &&
          e.clientY <= st.bottom + 10
        ) {
          st.kickVel = -260;
          break;
        }
      }
    };

    const REACH = 200;

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible) {
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      // Gentle auto-sweep every ~5.6s when pointer is idle away from wordmark
      const idleElapsed = now - pointer.lastMoveAt;
      const showSweep = !pointer.active || idleElapsed > 2600;
      const cycle = (now * 0.001) % 5.6;
      const sweepPos =
        showSweep && cycle < 2.2
          ? (cycle / 2.2) * (WORDMARK_CHARS.length + 2) - 1
          : -10;

      for (let i = 0; i < WORDMARK_CHARS.length; i++) {
        if (WORDMARK_CHARS[i] === ' ') {
          continue;
        }
        const st = states[i];
        if (!st) {
          continue;
        }

        let target = 0;
        if (pointer.active) {
          const dist = Math.hypot(pointer.x - st.cx, pointer.y - st.cy);
          if (dist < REACH) {
            const norm = 1 - dist / REACH;
            // Smooth cubic falloff
            target = norm * norm * (3 - 2 * norm);
          }
        }

        if (sweepPos > -5) {
          const sweepDist = Math.abs(i - sweepPos);
          if (sweepDist < 1.7) {
            const sweepStrength = Math.cos((sweepDist / 1.7) * Math.PI * 0.5);
            target = Math.max(target, sweepStrength * 0.72);
          }
        }

        // Smooth damped approach for proximity
        st.current += (target - st.current) * Math.min(1, dt * 11);
        if (st.current < 0.003) {
          st.current = 0;
        }

        // Elastic click-kick spring
        const springForce = -220 * st.kickOffset - 18 * st.kickVel;
        st.kickVel += springForce * dt;
        st.kickOffset += st.kickVel * dt;
        if (Math.abs(st.kickOffset) < 0.05 && Math.abs(st.kickVel) < 0.5) {
          st.kickOffset = 0;
          st.kickVel = 0;
        }

        const p = st.current;
        const solidEl = solidRefs.current[i];
        const strokeEl = strokeRefs.current[i];
        const frameEl = frameRefs.current[i];
        const cellEl = cellRefs.current[i];

        if (solidEl) {
          solidEl.style.opacity = (1 - p * 0.94).toFixed(3);
        }
        if (strokeEl) {
          strokeEl.style.opacity = p.toFixed(3);
        }
        if (frameEl) {
          frameEl.style.opacity = (
            p > 0.08 ? Math.min(1, p * 1.15) : 0
          ).toFixed(3);
        }
        if (cellEl) {
          const liftY = -p * 3.5 + st.kickOffset;
          cellEl.style.transform =
            Math.abs(liftY) > 0.04
              ? `translate3d(0, ${liftY.toFixed(2)}px, 0)`
              : '';
        }
      }

      if (isVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        measureGlyphs();
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    measureGlyphs();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measureGlyphs)
        : null;
    ro?.observe(root);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            entries => {
              const entry = entries[0];
              if (!entry) {
                return;
              }
              isVisible = entry.isIntersecting;
              if (isVisible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            {threshold: 0.01},
          )
        : null;
    io?.observe(root);

    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    window.addEventListener('pointerdown', handlePointerDown, {passive: true});
    window.addEventListener('scroll', measureGlyphs, {passive: true});
    window.addEventListener('resize', measureGlyphs, {passive: true});
    document.documentElement.addEventListener(
      'pointerleave',
      handlePointerLeave,
      {passive: true},
    );

    startLoop();

    return () => {
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', measureGlyphs);
      window.removeEventListener('resize', measureGlyphs);
      document.documentElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      );
    };
  }, [reduced]);

  return (
    <div
      ref={containerRef}
      className={css.techWordmarkRow}
      data-tech-wordmark="MiYoó Design"
      aria-hidden="true">
      {WORDMARK_CHARS.map((char, idx) => {
        if (char === ' ') {
          return (
            <span key={`sp-${idx}`} className={css.techGlyphSpace}>
              &nbsp;
            </span>
          );
        }

        return (
          <span
            key={`${char}-${idx}`}
            ref={el => {
              cellRefs.current[idx] = el;
            }}
            className={css.techGlyphCell}>
            {/* Architectural solid fill base */}
            <span
              ref={el => {
                solidRefs.current[idx] = el;
              }}
              className={css.techGlyphSolid}>
              {char}
            </span>

            {/* Dashed vector outline SVG overlay */}
            <svg
              ref={el => {
                strokeRefs.current[idx] = el;
              }}
              className={css.techGlyphVectorSvg}
              aria-hidden="true">
              <text
                x="50%"
                y="78%"
                textAnchor="middle"
                fill="none"
                stroke={strokeColor}
                strokeWidth="1.5"
                strokeDasharray="4 2"
                vectorEffect="non-scaling-stroke"
                className={css.techGlyphVectorText}>
                {char}
              </text>
            </svg>

            {/* Design-tool blueprint selection frame + 4 anchor nodes + specs */}
            <span
              ref={el => {
                frameRefs.current[idx] = el;
              }}
              className={css.techGlyphFrame}>
              <i className={`${css.techAnchor} ${css.techAnchorTL}`} />
              <i className={`${css.techAnchor} ${css.techAnchorTR}`} />
              <i className={`${css.techAnchor} ${css.techAnchorBL}`} />
              <i className={`${css.techAnchor} ${css.techAnchorBR}`} />
              <i className={css.techTickTop} />
              <i className={css.techTickBottom} />
              <i className={css.techSpeckA} />
              <i className={css.techSpeckB} />
            </span>
          </span>
        );
      })}
    </div>
  );
}
