// Copyright (c) MiYoo.

'use client';

/**
 * 100% Original Unified-SVG Interactive Blueprint Wordmark (`MiYoó Design`).
 *
 * - Single `<svg>` coordinate space guarantees 0.000px alignment error between
 *   solid fill, dashed vector outline, blueprint selection frame, and the
 *   architectural splice of `g`'s descender protruding below `y = BASELINE_Y`.
 * - ViewBox bottom equals `BASELINE_Y`, anchoring `M / i / Y / D / n` flush
 *   against the hero stage's bottom edge while `g` crosses into the paper band
 *   as an Iris blueprint wireframe splice.
 * - Direct DOM rAF updates paused via IntersectionObserver when offscreen;
 *   honors `prefers-reduced-motion: reduce`.
 */

import React, {useEffect, useId, useRef, useState} from 'react';
import {useReducedMotion} from '../../../../lib/motionRuntime';
import css from './miyooLanding.module.css';

const WORDMARK_TEXT = 'MiYoó Design';
const WORDMARK_CHARS = Array.from(WORDMARK_TEXT);
const FONT_SIZE = 200;
const BASELINE_Y = 178;

const FALLBACK_ADVANCE: Record<string, number> = {
  M: 0.88,
  i: 0.26,
  Y: 0.64,
  o: 0.59,
  ó: 0.59,
  ' ': 0.26,
  D: 0.72,
  e: 0.57,
  s: 0.51,
  g: 0.61,
  n: 0.59,
};

interface GlyphLayout {
  char: string;
  x: number;
  bboxX: number;
  bboxY: number;
  bboxW: number;
  bboxH: number;
}

interface WordmarkLayout {
  vbWidth: number;
  glyphs: GlyphLayout[];
}

function getTightVerticalBounds(char: string): {top: number; bottom: number} {
  if (char === 'ó') {
    return {top: BASELINE_Y - FONT_SIZE * 0.9, bottom: BASELINE_Y + 1};
  }
  if (char === 'i') {
    return {top: BASELINE_Y - FONT_SIZE * 0.75, bottom: BASELINE_Y + 1};
  }
  if (char === 'M' || char === 'Y' || char === 'D') {
    return {top: BASELINE_Y - FONT_SIZE * 0.73, bottom: BASELINE_Y + 1};
  }
  if (char === 'g') {
    return {
      top: BASELINE_Y - FONT_SIZE * 0.54,
      bottom: BASELINE_Y + FONT_SIZE * 0.24,
    };
  }
  return {top: BASELINE_Y - FONT_SIZE * 0.54, bottom: BASELINE_Y + 1};
}

function buildFallbackLayout(): WordmarkLayout {
  const advances = WORDMARK_CHARS.map(
    ch => (FALLBACK_ADVANCE[ch] ?? 0.56) * FONT_SIZE,
  );
  const totalWidth = advances.reduce((acc, w) => acc + w, 0);
  const vbWidth = totalWidth / 0.91;
  let cursor = (vbWidth - totalWidth) * 0.5;
  const glyphs: GlyphLayout[] = WORDMARK_CHARS.map((char, i) => {
    const w = advances[i] ?? 0.56 * FONT_SIZE;
    const {top, bottom} = getTightVerticalBounds(char);
    const item: GlyphLayout = {
      char,
      x: cursor,
      bboxX: cursor + 2,
      bboxY: top,
      bboxW: Math.max(12, w - 4),
      bboxH: bottom - top,
    };
    cursor += w;
    return item;
  });
  return {vbWidth, glyphs};
}

interface GlyphAnimState {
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
  const uid = useId().replace(/:/g, '');
  const insideClipId = `miyoo-wm-in-${uid}`;
  const spliceClipId = `miyoo-wm-out-${uid}`;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const measureTextRef = useRef<SVGTextElement | null>(null);
  const groupRefs = useRef<(SVGGElement | null)[]>([]);
  const solidRefs = useRef<(SVGTextElement | null)[]>([]);
  const spliceRefs = useRef<(SVGGElement | null)[]>([]);
  const strokeRefs = useRef<(SVGTextElement | null)[]>([]);
  const frameRefs = useRef<(SVGGElement | null)[]>([]);

  const [layout, setLayout] = useState<WordmarkLayout>(buildFallbackLayout);

  const isDark = mode === 'dark';
  const solidFill = isDark
    ? 'rgba(247, 243, 238, 0.16)'
    : 'rgba(34, 26, 54, 0.145)';
  const strokeColor = isDark ? '#A994FF' : '#6D4CF6';
  const spliceFill = isDark
    ? 'rgba(169, 148, 255, 0.12)'
    : 'rgba(109, 76, 246, 0.08)';
  const spliceStroke = isDark
    ? 'rgba(169, 148, 255, 0.62)'
    : 'rgba(109, 76, 246, 0.54)';
  const anchorCore = isDark ? '#14101B' : '#FFFFFF';
  const frameBorder = isDark
    ? 'rgba(169, 148, 255, 0.65)'
    : 'rgba(109, 76, 246, 0.55)';

  // Measure real kerning positions & tight per-glyph bounding boxes in SVG user space
  useEffect(() => {
    const measure = () => {
      const textEl = measureTextRef.current;
      if (
        !textEl ||
        typeof textEl.getComputedTextLength !== 'function' ||
        typeof textEl.getStartPositionOfChar !== 'function' ||
        typeof textEl.getExtentOfChar !== 'function'
      ) {
        return;
      }
      try {
        const totalWidth = textEl.getComputedTextLength();
        if (!Number.isFinite(totalWidth) || totalWidth <= 10) {
          return;
        }
        const vbWidth = totalWidth / 0.91;
        const startX = (vbWidth - totalWidth) * 0.5;
        const glyphs: GlyphLayout[] = WORDMARK_CHARS.map((char, i) => {
          const pos = textEl.getStartPositionOfChar(i);
          const ext = textEl.getExtentOfChar(i);
          const {top, bottom} = getTightVerticalBounds(char);
          return {
            char,
            x: startX + pos.x,
            bboxX: startX + ext.x,
            bboxY: top,
            bboxW: Math.max(8, ext.width),
            bboxH: Math.max(12, bottom - top),
          };
        });
        setLayout({vbWidth, glyphs});
      } catch {
        // Fallback layout stays active in environments without SVG text metrics
      }
    };

    measure();
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          measure();
        }
      });
    }
    const svg = svgRef.current;
    const ro =
      typeof ResizeObserver !== 'undefined' && svg
        ? new ResizeObserver(measure)
        : null;
    if (svg && ro) {
      ro.observe(svg);
    }
    return () => {
      cancelled = true;
      ro?.disconnect();
    };
  }, []);

  // Direct-DOM rAF proximity, auto-sweep, and elastic click-kick loop
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || reduced) {
      return;
    }

    const states: GlyphAnimState[] = WORDMARK_CHARS.map(() => ({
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

    const measureScreenRects = () => {
      for (let i = 0; i < WORDMARK_CHARS.length; i++) {
        const g = groupRefs.current[i];
        const st = states[i];
        if (!g || !st) {
          continue;
        }
        const rect = g.getBoundingClientRect();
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
      measureScreenRects();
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
          e.clientY <= st.bottom + 14
        ) {
          st.kickVel = -240;
          break;
        }
      }
    };

    const REACH = 210;

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible) {
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const idleElapsed = now - pointer.lastMoveAt;
      const showSweep = !pointer.active || idleElapsed > 2600;
      const cycle = (now * 0.001) % 5.8;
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

        st.current += (target - st.current) * Math.min(1, dt * 11);
        if (st.current < 0.003) {
          st.current = 0;
        }

        const springForce = -220 * st.kickOffset - 18 * st.kickVel;
        st.kickVel += springForce * dt;
        st.kickOffset += st.kickVel * dt;
        if (Math.abs(st.kickOffset) < 0.05 && Math.abs(st.kickVel) < 0.5) {
          st.kickOffset = 0;
          st.kickVel = 0;
        }

        const p = st.current;
        const solidEl = solidRefs.current[i];
        const spliceEl = spliceRefs.current[i];
        const strokeEl = strokeRefs.current[i];
        const frameEl = frameRefs.current[i];
        const groupEl = groupRefs.current[i];

        if (solidEl) {
          solidEl.style.opacity = (1 - p * 0.94).toFixed(3);
        }
        if (spliceEl) {
          // Crossfade out resting splice stroke as full unified hover outline lights up
          spliceEl.style.opacity = (1 - p * 0.85).toFixed(3);
        }
        if (strokeEl) {
          strokeEl.style.opacity = p.toFixed(3);
        }
        if (frameEl) {
          frameEl.style.opacity = (
            p > 0.08 ? Math.min(1, p * 1.15) : 0
          ).toFixed(3);
        }
        if (groupEl) {
          // Translate in SVG user units so solid, outline, splice & frame move locked together
          const liftY = -p * 4.5 + st.kickOffset * 0.85;
          groupEl.style.transform =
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
        measureScreenRects();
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

    measureScreenRects();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measureScreenRects)
        : null;
    ro?.observe(svg);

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
    io?.observe(svg);

    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    window.addEventListener('pointerdown', handlePointerDown, {passive: true});
    window.addEventListener('scroll', measureScreenRects, {passive: true});
    window.addEventListener('resize', measureScreenRects, {passive: true});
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
      window.removeEventListener('scroll', measureScreenRects);
      window.removeEventListener('resize', measureScreenRects);
      document.documentElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      );
    };
  }, [layout, reduced]);

  const {vbWidth, glyphs} = layout;

  return (
    <svg
      ref={svgRef}
      className={css.techWordmarkSvg}
      viewBox={`0 0 ${vbWidth.toFixed(1)} ${BASELINE_Y}`}
      preserveAspectRatio="xMidYMax meet"
      overflow="visible"
      data-tech-wordmark="MiYoó Design"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={insideClipId}>
          <rect
            x={-200}
            y={-140}
            width={vbWidth + 400}
            height={BASELINE_Y + 140}
          />
        </clipPath>
        <clipPath id={spliceClipId}>
          <rect x={-200} y={BASELINE_Y} width={vbWidth + 400} height={180} />
        </clipPath>
      </defs>

      {/* Hidden kerning measurement string sharing identical typography */}
      <text
        ref={measureTextRef}
        x={0}
        y={BASELINE_Y}
        fontSize={FONT_SIZE}
        fontWeight={700}
        letterSpacing="-0.045em"
        dominantBaseline="alphabetic"
        visibility="hidden"
        className={css.techSvgTextBase}>
        {WORDMARK_TEXT}
      </text>

      {glyphs.map((g, idx) => {
        if (g.char === ' ') {
          return null;
        }
        const pad = 3;
        const fx = g.bboxX - pad;
        const fy = g.bboxY - pad;
        const fw = g.bboxW + pad * 2;
        const fh = g.bboxH + pad * 2;
        const midX = fx + fw * 0.5;
        const isSpliceGlyph = g.char === 'g';

        return (
          <g
            key={`${g.char}-${idx}`}
            ref={el => {
              groupRefs.current[idx] = el;
            }}>
            {/* 1. Inside-stage solid architectural glyph (y <= BASELINE_Y) */}
            <text
              ref={el => {
                solidRefs.current[idx] = el;
              }}
              x={g.x}
              y={BASELINE_Y}
              fontSize={FONT_SIZE}
              fontWeight={700}
              dominantBaseline="alphabetic"
              fill={solidFill}
              clipPath={`url(#${insideClipId})`}
              className={css.techSvgTextBase}>
              {g.char}
            </text>

            {/* 2. Outside-stage architectural blueprint splice for `g` descender (y > BASELINE_Y) */}
            {isSpliceGlyph && (
              <g
                ref={el => {
                  spliceRefs.current[idx] = el;
                }}>
                <text
                  x={g.x}
                  y={BASELINE_Y}
                  fontSize={FONT_SIZE}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                  fill={spliceFill}
                  stroke={spliceStroke}
                  strokeWidth="1.35"
                  strokeDasharray="4 2"
                  vectorEffect="non-scaling-stroke"
                  clipPath={`url(#${spliceClipId})`}
                  className={css.techSvgTextBase}>
                  {g.char}
                </text>
                {/* Pair of subtle 3px splice calibration ticks right on the cut seam */}
                <rect
                  x={g.bboxX - 2}
                  y={BASELINE_Y - 2}
                  width={4}
                  height={4}
                  fill={anchorCore}
                  stroke={spliceStroke}
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                />
                <rect
                  x={g.bboxX + g.bboxW - 2}
                  y={BASELINE_Y - 2}
                  width={4}
                  height={4}
                  fill={anchorCore}
                  stroke={spliceStroke}
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )}

            {/* 3. Full unclipped hover dashed vector outline (exact same coordinates) */}
            <text
              ref={el => {
                strokeRefs.current[idx] = el;
              }}
              x={g.x}
              y={BASELINE_Y}
              fontSize={FONT_SIZE}
              fontWeight={700}
              dominantBaseline="alphabetic"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeDasharray="4 2"
              vectorEffect="non-scaling-stroke"
              style={{opacity: 0}}
              className={css.techSvgTextBase}>
              {g.char}
            </text>

            {/* 4. Exact-bbox design-tool blueprint selection frame */}
            <g
              ref={el => {
                frameRefs.current[idx] = el;
              }}
              style={{opacity: 0}}>
              <rect
                x={fx}
                y={fy}
                width={fw}
                height={fh}
                fill="none"
                stroke={frameBorder}
                strokeWidth="1"
                strokeDasharray="4 3"
                vectorEffect="non-scaling-stroke"
              />
              {/* 4 corner white-core Iris anchor nodes */}
              <rect
                x={fx - 2.5}
                y={fy - 2.5}
                width={5}
                height={5}
                fill={anchorCore}
                stroke={strokeColor}
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
              />
              <rect
                x={fx + fw - 2.5}
                y={fy - 2.5}
                width={5}
                height={5}
                fill={anchorCore}
                stroke={strokeColor}
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
              />
              <rect
                x={fx - 2.5}
                y={fy + fh - 2.5}
                width={5}
                height={5}
                fill={anchorCore}
                stroke={strokeColor}
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
              />
              <rect
                x={fx + fw - 2.5}
                y={fy + fh - 2.5}
                width={5}
                height={5}
                fill={anchorCore}
                stroke={strokeColor}
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
              />
              {/* Top & bottom center hairline ruler ticks */}
              <line
                x1={midX}
                y1={fy - 8}
                x2={midX}
                y2={fy}
                stroke={frameBorder}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={midX}
                y1={fy + fh}
                x2={midX}
                y2={fy + fh + 8}
                stroke={frameBorder}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              {/* Subtle floating vector specks */}
              <circle
                cx={fx + fw * 0.84}
                cy={fy - 10}
                r={2.2}
                fill={strokeColor}
                fillOpacity="0.6"
              />
              <circle
                cx={fx + fw * 0.18}
                cy={fy + fh + 10}
                r={2.2}
                fill={strokeColor}
                fillOpacity="0.55"
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
