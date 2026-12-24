// Copyright (c) MiYoo.

'use client';

/**
 * 100% Original 2D-Canvas Marching-Squares Interactive Tech Wordmark (`MiYoó Design`).
 *
 * - Extracts clean, crossing-free outer + hole contours via Marching Squares on
 *   an offscreen 2x alpha mask per glyph (eliminating variable-font interior
 *   stroke overlaps on `M`, `Y`, `g`) and computes exact 1px ink bounding boxes.
 * - Anchors `y = BASELINE_Y` flush with the hero stage's bottom edge (`0px`)
 *   while `g`'s descender protrudes below into the paper band as an Iris
 *   blueprint wireframe splice with dual cut-seam anchor squares.
 * - Hover / click activates flowing marching-ants contour (`[4, 2]`), exact
 *   1px selection frame + 4 solid 5x5 corner handles, monospace dimension ruler
 *   (`${char}  W × H`), and 14 drifting micro-specks.
 * - Pauses rAF immediately via IntersectionObserver when offscreen; renders a
 *   single static frame under `prefers-reduced-motion: reduce`.
 */

import React, {useEffect, useRef} from 'react';
import {useReducedMotion} from '../../../../lib/motionRuntime';
import css from './miyooLanding.module.css';

const WORDMARK_TEXT = 'MiYoó Design';
const WORDMARK_CHARS = Array.from(WORDMARK_TEXT);

interface SpeckSeed {
  side: number; // 0=top, 1=right, 2=bottom, 3=left
  t: number; // 0..1 along edge
  offset: number; // px outward
  size: number; // 2..6 px
  hollow: boolean;
  phase: number;
  amp: number;
}

function createSpecks(charIdx: number): SpeckSeed[] {
  const specs: SpeckSeed[] = [];
  let s = (charIdx + 1) * 9301 + 49297;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 14; i++) {
    specs.push({
      side: i % 4,
      t: 0.05 + rand() * 0.9,
      offset: 6 + rand() * 18,
      size: 2 + Math.floor(rand() * 4.5),
      hollow: rand() > 0.55,
      phase: rand() * Math.PI * 2,
      amp: 1.4 + rand() * 2.4,
    });
  }
  return specs;
}

interface GlyphCache {
  char: string;
  drawX: number;
  inkX: number;
  inkY: number;
  inkW: number;
  inkH: number;
  cx: number;
  cy: number;
  contourPath: Path2D | null;
  specks: SpeckSeed[];
}

interface GlyphAnim {
  reveal: number;
  oy: number;
  vy: number;
}

interface PendingKick {
  idx: number;
  fireAt: number;
  vel: number;
}

const SPRING = 320;
const BOUNCE = 0.44;
const SPRING_DAMPING = 2 * Math.sqrt(SPRING) * (1 - BOUNCE * 0.96);
const KICK_DECAY = 0.62;
const KICK_STAGGER_MS = 55;

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const inv = 1 - c;
  return 1 - inv * inv * inv;
}

/** Map normalized perimeter progress u in [0, 1) to a point on rect (x, y, w, h). */
function pointOnRectPerimeter(
  x: number,
  y: number,
  w: number,
  h: number,
  u: number,
): [number, number] {
  const wrapped = ((u % 1) + 1) % 1;
  const perim = 2 * (w + h);
  let d = wrapped * perim;
  if (d <= w) {
    return [x + d, y];
  }
  d -= w;
  if (d <= h) {
    return [x + w, y + d];
  }
  d -= h;
  if (d <= w) {
    return [x + w - d, y + h];
  }
  d -= w;
  return [x, y + h - d];
}

/**
 * Extract clean closed contour loops from a binary alpha grid via Marching Squares
 * and compile them into a Path2D in main-canvas coordinates.
 */
function buildMarchingSquaresPath(
  alphaGrid: Uint8Array,
  gw: number,
  gh: number,
  originX: number,
  originY: number,
  invScale: number,
): Path2D | null {
  if (typeof Path2D === 'undefined') {
    return null;
  }

  // Directed edge segments on cell boundaries: [x1, y1, x2, y2] in grid coords (half-units)
  const segments: [number, number, number, number][] = [];

  for (let y = 0; y < gh - 1; y++) {
    const row0 = y * gw;
    const row1 = (y + 1) * gw;
    for (let x = 0; x < gw - 1; x++) {
      const tl = alphaGrid[row0 + x] ? 8 : 0;
      const tr = alphaGrid[row0 + x + 1] ? 4 : 0;
      const br = alphaGrid[row1 + x + 1] ? 2 : 0;
      const bl = alphaGrid[row1 + x] ? 1 : 0;
      const state = tl | tr | br | bl;
      if (state === 0 || state === 15) {
        continue;
      }

      // Edge midpoints in grid space
      const tx = x + 0.5;
      const ty = y;
      const rx = x + 1;
      const ry = y + 0.5;
      const bx = x + 0.5;
      const by = y + 1;
      const lx = x;
      const ly = y + 0.5;

      switch (state) {
        case 1:
          segments.push([lx, ly, bx, by]);
          break;
        case 2:
          segments.push([bx, by, rx, ry]);
          break;
        case 3:
          segments.push([lx, ly, rx, ry]);
          break;
        case 4:
          segments.push([rx, ry, tx, ty]);
          break;
        case 5:
          segments.push([lx, ly, tx, ty], [bx, by, rx, ry]);
          break;
        case 6:
          segments.push([bx, by, tx, ty]);
          break;
        case 7:
          segments.push([lx, ly, tx, ty]);
          break;
        case 8:
          segments.push([tx, ty, lx, ly]);
          break;
        case 9:
          segments.push([tx, ty, bx, by]);
          break;
        case 10:
          segments.push([tx, ty, rx, ry], [lx, ly, bx, by]);
          break;
        case 11:
          segments.push([tx, ty, rx, ry]);
          break;
        case 12:
          segments.push([rx, ry, lx, ly]);
          break;
        case 13:
          segments.push([rx, ry, bx, by]);
          break;
        case 14:
          segments.push([bx, by, lx, ly]);
          break;
      }
    }
  }

  if (segments.length === 0) {
    return null;
  }

  // Stitch segments into closed polyline loops via integer half-grid key
  const keyOf = (x: number, y: number) =>
    `${Math.round(x * 2)},${Math.round(y * 2)}`;

  const nextMap = new Map<string, number[]>();
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!seg) {
      continue;
    }
    const k = keyOf(seg[0], seg[1]);
    const list = nextMap.get(k);
    if (list) {
      list.push(i);
    } else {
      nextMap.set(k, [i]);
    }
  }

  const visited = new Uint8Array(segments.length);
  const path = new Path2D();

  for (let i = 0; i < segments.length; i++) {
    if (visited[i]) {
      continue;
    }
    const loop: [number, number][] = [];
    let currIdx = i;

    while (currIdx !== -1 && !visited[currIdx]) {
      visited[currIdx] = 1;
      const seg = segments[currIdx];
      if (!seg) {
        break;
      }
      loop.push([seg[0], seg[1]]);
      const endKey = keyOf(seg[2], seg[3]);
      const candidates = nextMap.get(endKey);
      let nextIdx = -1;
      if (candidates) {
        for (const c of candidates) {
          if (!visited[c]) {
            nextIdx = c;
            break;
          }
        }
      }
      currIdx = nextIdx;
    }

    if (loop.length < 3) {
      continue;
    }

    // 1 gentle smoothing pass (removes pixel stair-stepping cleanly)
    const n = loop.length;
    const smooth: [number, number][] = [];
    for (let j = 0; j < n; j++) {
      const prev = loop[(j - 1 + n) % n];
      const cur = loop[j];
      const next = loop[(j + 1) % n];
      if (!prev || !cur || !next) {
        continue;
      }
      smooth.push([
        prev[0] * 0.25 + cur[0] * 0.5 + next[0] * 0.25,
        prev[1] * 0.25 + cur[1] * 0.5 + next[1] * 0.25,
      ]);
    }

    const p0 = smooth[0];
    if (!p0) {
      continue;
    }
    path.moveTo(originX + p0[0] * invScale, originY + p0[1] * invScale);
    for (let j = 1; j < smooth.length; j++) {
      const pt = smooth[j];
      if (!pt) {
        continue;
      }
      path.lineTo(originX + pt[0] * invScale, originY + pt[1] * invScale);
    }
    path.closePath();
  }

  return path;
}

export function MiyooTechWordmark({mode}: {mode: 'light' | 'dark'}) {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let fontSize = 160;
    let fontCss = '';
    let baselineY = 160;
    let bottomPad = 48;
    let glyphs: GlyphCache[] = [];
    const anims: GlyphAnim[] = WORDMARK_CHARS.map(() => ({
      reveal: 0,
      oy: 0,
      vy: 0,
    }));
    const pendingKicks: PendingKick[] = [];
    const frameSpecks = createSpecks(0);

    // Single shared selection frame that smoothly glides & morphs between glyphs
    const selFrame = {
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      opacity: 0,
      labelIdx: -1,
    };

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      lastMoveAt: 0,
    };

    let rafId: number | null = null;
    let isVisible = true;
    let lastTime = performance.now();
    let sweepClock = 0;
    let orbitClock = 0;

    const rebuildGlyphCache = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 10) {
        return;
      }

      const stageW = rect.width;
      const computedStyle = window.getComputedStyle(wrap);
      const fontFamily =
        computedStyle.fontFamily ||
        '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

      // Measure width at reference 100px size to fill ~90% of stage width
      const refSize = 100;
      const trackingRatio = -0.045;
      ctx.font = `700 ${refSize}px ${fontFamily}`;

      const measureTrackedWidth = (sz: number) => {
        ctx.font = `700 ${sz}px ${fontFamily}`;
        const tr = sz * trackingRatio;
        let total = 0;
        for (let i = 0; i < WORDMARK_CHARS.length; i++) {
          const ch = WORDMARK_CHARS[i];
          if (!ch) {
            continue;
          }
          total += ctx.measureText(ch).width;
          if (i < WORDMARK_CHARS.length - 1) {
            total += tr;
          }
        }
        return total;
      };

      const refTotalW = measureTrackedWidth(refSize);
      const maxCapH = stageW < 768 ? 78 : Math.min(220, stageW * 0.135);
      const fitFontSize =
        refTotalW > 1 ? stageW * 0.9 * (refSize / refTotalW) : 120;
      fontSize = Math.max(36, Math.min(fitFontSize, maxCapH / 0.75));
      fontCss = `700 ${fontSize.toFixed(2)}px ${fontFamily}`;

      const topPad = Math.ceil(fontSize * 0.28) + 36;
      baselineY = Math.round(topPad + fontSize * 0.76);
      bottomPad = Math.ceil(fontSize * 0.34) + 24;
      cssW = Math.ceil(stageW);
      cssH = baselineY + bottomPad;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.style.bottom = `-${bottomPad}px`;
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));

      // Compute exact character X positions centered horizontally
      ctx.font = fontCss;
      const tracking = fontSize * trackingRatio;
      const totalW = measureTrackedWidth(fontSize);
      let cursorX = (cssW - totalW) * 0.5;

      // Offscreen 2x high-res rasterizer for Marching Squares + exact 1px ink bbox
      const sampleScale = 2;
      const offCanvas = document.createElement('canvas');
      const offCtx = offCanvas.getContext('2d', {willReadFrequently: true});

      const nextGlyphs: GlyphCache[] = [];
      for (let i = 0; i < WORDMARK_CHARS.length; i++) {
        const ch = WORDMARK_CHARS[i];
        if (!ch) {
          continue;
        }
        const adv = ctx.measureText(ch).width;
        if (ch === ' ') {
          cursorX += adv + tracking;
          continue;
        }

        const padPx = Math.ceil(fontSize * 0.25);
        const boxW = Math.ceil(adv + padPx * 2);
        const boxH = Math.ceil(fontSize * 1.65);
        const offBaselineY = Math.ceil(fontSize * 1.12);

        let inkX = cursorX;
        let inkY = baselineY - fontSize * 0.7;
        let inkW = adv;
        let inkH = fontSize * 0.7;
        let contourPath: Path2D | null = null;

        if (offCtx) {
          const gw = Math.max(4, Math.ceil(boxW * sampleScale));
          const gh = Math.max(4, Math.ceil(boxH * sampleScale));
          if (offCanvas.width !== gw || offCanvas.height !== gh) {
            offCanvas.width = gw;
            offCanvas.height = gh;
          }
          offCtx.setTransform(1, 0, 0, 1, 0, 0);
          offCtx.clearRect(0, 0, gw, gh);
          offCtx.scale(sampleScale, sampleScale);
          offCtx.font = fontCss;
          offCtx.textBaseline = 'alphabetic';
          offCtx.fillStyle = '#000000';
          offCtx.fillText(ch, padPx, offBaselineY);

          const img = offCtx.getImageData(0, 0, gw, gh).data;
          const alphaGrid = new Uint8Array(gw * gh);
          let minX = gw;
          let maxX = 0;
          let minY = gh;
          let maxY = 0;

          for (let py = 0; py < gh; py++) {
            const rowOffset = py * gw;
            for (let px = 0; px < gw; px++) {
              const a = img[(rowOffset + px) * 4 + 3] ?? 0;
              if (a > 120) {
                alphaGrid[rowOffset + px] = 1;
                if (px < minX) {
                  minX = px;
                }
                if (px > maxX) {
                  maxX = px;
                }
                if (py < minY) {
                  minY = py;
                }
                if (py > maxY) {
                  maxY = py;
                }
              }
            }
          }

          if (maxX >= minX && maxY >= minY) {
            const inv = 1 / sampleScale;
            const originX = cursorX - padPx;
            const originY = baselineY - offBaselineY;
            // Align exact ink bbox with the Marching Squares half-grid contour edges
            inkX = originX + (minX - 0.5) * inv;
            inkY = originY + (minY - 0.5) * inv;
            inkW = (maxX - minX + 1) * inv;
            inkH = (maxY - minY + 1) * inv;
            contourPath = buildMarchingSquaresPath(
              alphaGrid,
              gw,
              gh,
              originX,
              originY,
              inv,
            );
          }
        }

        nextGlyphs.push({
          char: ch,
          drawX: cursorX,
          inkX,
          inkY,
          inkW,
          inkH,
          cx: inkX + inkW * 0.5,
          cy: inkY + inkH * 0.5,
          contourPath,
          specks: createSpecks(i),
        });

        cursorX += adv + tracking;
      }

      glyphs = nextGlyphs;
    };

    const drawFrame = (now: number) => {
      rafId = null;
      if (!isVisible) {
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const dark = modeRef.current === 'dark';
      const solidFill = dark
        ? 'rgba(247, 243, 238, 0.16)'
        : 'rgba(34, 26, 54, 0.145)';
      const irisStroke = dark ? '#A994FF' : '#6D4CF6';
      const handleColor = dark ? '#A994FF' : '#6D4CF6';
      const frameColor = dark
        ? 'rgba(169, 148, 255, 0.58)'
        : 'rgba(109, 76, 246, 0.52)';
      const spliceFill = dark
        ? 'rgba(169, 148, 255, 0.12)'
        : 'rgba(109, 76, 246, 0.08)';
      const spliceStroke = dark
        ? 'rgba(169, 148, 255, 0.62)'
        : 'rgba(109, 76, 246, 0.54)';
      const anchorCore = dark ? '#14101B' : '#FFFFFF';
      const rulerColor = dark ? '#C8B8FF' : '#5335D4';

      const canvasRect = canvas.getBoundingClientRect();
      const localPx = pointer.x - canvasRect.left;
      const localPy = pointer.y - canvasRect.top;

      // Determine strictly ONE hovered glyph under the pointer (zero neighbor bleed)
      let hoveredIdx = -1;
      if (!reduced && pointer.active) {
        let bestDist = Infinity;
        for (let i = 0; i < glyphs.length; i++) {
          const g = glyphs[i];
          if (!g) {
            continue;
          }
          if (
            localPx >= g.inkX - 4 &&
            localPx <= g.inkX + g.inkW + 4 &&
            localPy >= g.inkY - 6 &&
            localPy <= g.inkY + g.inkH + 6
          ) {
            const dx = Math.abs(localPx - g.cx);
            if (dx < bestDist) {
              bestDist = dx;
              hoveredIdx = i;
            }
          }
        }
      }

      // Fire any scheduled symmetrical click-wave impulses
      for (let k = pendingKicks.length - 1; k >= 0; k--) {
        const item = pendingKicks[k];
        if (item && now >= item.fireAt) {
          const targetAnim = anims[item.idx];
          if (targetAnim) {
            targetAnim.vy += item.vel;
          }
          pendingKicks.splice(k, 1);
        }
      }

      // Idle smooth cosine sweep across the full wordmark when pointer is outside/idle
      const idleElapsed = now - pointer.lastMoveAt;
      const isIdleSweep =
        !reduced &&
        hoveredIdx === -1 &&
        (!pointer.active || idleElapsed > 2000) &&
        glyphs.length > 0;

      let activeIdx = hoveredIdx;
      if (isIdleSweep) {
        sweepClock += dt;
        const first = glyphs[0];
        const last = glyphs[glyphs.length - 1];
        if (first && last) {
          const wordLeft = first.inkX;
          const wordRight = last.inkX + last.inkW;
          const u = 0.5 - 0.5 * Math.cos(sweepClock * 0.45);
          const sweepX = wordLeft + u * (wordRight - wordLeft);
          let bestDist = Infinity;
          for (let i = 0; i < glyphs.length; i++) {
            const g = glyphs[i];
            if (!g) {
              continue;
            }
            const d = Math.abs(sweepX - g.cx);
            if (d < bestDist) {
              bestDist = d;
              activeIdx = i;
            }
          }
        }
      }

      if (!reduced) {
        orbitClock += dt;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.font = fontCss;
      ctx.textBaseline = 'alphabetic';

      const framePad = Math.max(6, Math.round(fontSize * 0.035));
      const revealStep = 1 - Math.exp(-dt / 0.09);

      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        const st = anims[i];
        if (!g || !st) {
          continue;
        }

        if (!reduced) {
          const targetReveal = i === activeIdx ? 1 : 0;
          st.reveal += (targetReveal - st.reveal) * revealStep;
          if (st.reveal < 0.004 && targetReveal === 0) {
            st.reveal = 0;
          } else if (st.reveal > 0.996 && targetReveal === 1) {
            st.reveal = 1;
          }

          // Damped harmonic spring for click-wave bounce (hover never modifies oy)
          const force = -SPRING * st.oy - SPRING_DAMPING * st.vy;
          st.vy += force * dt;
          st.oy += st.vy * dt;
          if (Math.abs(st.oy) < 0.05 && Math.abs(st.vy) < 0.5) {
            st.oy = 0;
            st.vy = 0;
          }
        } else {
          st.reveal = 0;
          st.oy = 0;
          st.vy = 0;
        }

        const p = st.reveal;
        const easedP = easeOutCubic(p);
        const oy = reduced ? 0 : st.oy;
        const isSplice = g.char === 'g';

        // Subtle resting-position dashed ghost while displaced by click wave
        if (Math.abs(oy) > 1 && g.contourPath) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, Math.abs(oy) / 24) * 0.45;
          ctx.strokeStyle = irisStroke;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 3]);
          ctx.stroke(g.contourPath);
          ctx.restore();
        }

        ctx.save();
        if (Math.abs(oy) > 0.04) {
          ctx.translate(0, oy);
        }

        // 1. Inside-stage solid fill (fast drop-off so active glyph reveals pure hollow cleanly)
        const solidAlpha = Math.pow(Math.max(0, 1 - p), 2.2);
        if (solidAlpha > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, cssW, baselineY - oy);
          ctx.clip();
          ctx.globalAlpha = solidAlpha;
          ctx.fillStyle = solidFill;
          ctx.fillText(g.char, g.drawX, baselineY);
          ctx.restore();
        }

        // 2. Outside-stage `g` architectural blueprint splice (y > BASELINE_Y)
        if (isSplice && g.contourPath && solidAlpha > 0.02) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, baselineY - oy, cssW, bottomPad + 40);
          ctx.clip();
          ctx.globalAlpha = solidAlpha;
          ctx.fillStyle = spliceFill;
          ctx.fill(g.contourPath);
          ctx.strokeStyle = spliceStroke;
          ctx.lineWidth = 1.35;
          ctx.setLineDash([4, 2]);
          ctx.lineDashOffset = 0;
          ctx.stroke(g.contourPath);
          ctx.restore();

          // Dual 3.5px cut-seam splice anchor squares right on y = BASELINE_Y
          ctx.save();
          ctx.globalAlpha = solidAlpha;
          ctx.fillStyle = anchorCore;
          ctx.strokeStyle = spliceStroke;
          ctx.lineWidth = 1.1;
          const seamY = baselineY - oy;
          for (const ax of [g.inkX, g.inkX + g.inkW]) {
            ctx.fillRect(ax - 1.75, seamY - 1.75, 3.5, 3.5);
            ctx.strokeRect(ax - 1.75, seamY - 1.75, 3.5, 3.5);
          }
          ctx.restore();
        }

        // 3. Activated Marching-Ants pure contour (zero interior crossing lines)
        if (p > 0.01 && g.contourPath) {
          ctx.save();
          ctx.globalAlpha = easedP;
          ctx.strokeStyle = irisStroke;
          ctx.lineWidth = 1.5;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.setLineDash([4, 2]);
          ctx.lineDashOffset = -(now * 0.018);
          ctx.stroke(g.contourPath);
          ctx.restore();
        }

        ctx.restore();
      }

      // 4. Single shared gliding selection frame (morphs smoothly between active glyphs)
      if (!reduced) {
        const opacityTarget = activeIdx !== -1 ? 1 : 0;
        const opacityStep = 1 - Math.exp(-dt / 0.1);
        if (activeIdx !== -1) {
          const ag = glyphs[activeIdx];
          const ast = anims[activeIdx];
          if (ag) {
            const tx = ag.inkX - framePad;
            const ty = ag.inkY + (ast?.oy ?? 0) - framePad;
            const tw = ag.inkW + framePad * 2;
            const th = ag.inkH + framePad * 2;

            if (selFrame.opacity < 0.02 || selFrame.labelIdx === -1) {
              selFrame.x = tx;
              selFrame.y = ty;
              selFrame.w = tw;
              selFrame.h = th;
            } else {
              const glideStep = 1 - Math.exp(-dt / 0.08);
              selFrame.x += (tx - selFrame.x) * glideStep;
              selFrame.y += (ty - selFrame.y) * glideStep;
              selFrame.w += (tw - selFrame.w) * glideStep;
              selFrame.h += (th - selFrame.h) * glideStep;
            }
            selFrame.labelIdx = activeIdx;
          }
        }
        selFrame.opacity += (opacityTarget - selFrame.opacity) * opacityStep;
        if (selFrame.opacity < 0.004 && opacityTarget === 0) {
          selFrame.opacity = 0;
        }
      } else {
        selFrame.opacity = 0;
      }

      if (selFrame.opacity > 0.01 && selFrame.w > 2 && selFrame.h > 2) {
        const uiAlpha = selFrame.opacity;
        const fx = Math.floor(selFrame.x) + 0.5;
        const fy = Math.floor(selFrame.y) + 0.5;
        const fRight = Math.ceil(selFrame.x + selFrame.w) - 0.5;
        const fBottom = Math.ceil(selFrame.y + selFrame.h) - 0.5;
        const fw = fRight - fx;
        const fh = fBottom - fy;

        ctx.save();
        ctx.globalAlpha = uiAlpha;

        // 1px crisp solid gliding bounding box
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        ctx.strokeRect(fx, fy, fw, fh);

        // 4 solid 5x5 corner handles
        ctx.fillStyle = handleColor;
        const hs = 5;
        const half = hs * 0.5;
        ctx.fillRect(fx - half, fy - half, hs, hs);
        ctx.fillRect(fx + fw - half, fy - half, hs, hs);
        ctx.fillRect(fx - half, fy + fh - half, hs, hs);
        ctx.fillRect(fx + fw - half, fy + fh - half, hs, hs);

        // Monospace dimension ruler above top-left corner
        const labelGlyph = glyphs[selFrame.labelIdx];
        if (labelGlyph) {
          ctx.font =
            '600 10.5px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
          ctx.fillStyle = rulerColor;
          ctx.textBaseline = 'bottom';
          ctx.fillText(
            `${labelGlyph.char}  ${Math.round(labelGlyph.inkW)} × ${Math.round(labelGlyph.inkH)}`,
            fx,
            fy - 8,
          );
        }

        // Two orbiting trailing dots gliding along the selection border
        const trailOpacities = [0.95, 0.55, 0.32, 0.16];
        const trailSizes = [3.2, 2.5, 2.0, 1.5];
        const baseOrbit = (orbitClock * 0.42) % 1;
        for (const phaseOffset of [0, 0.5]) {
          for (let tIdx = 0; tIdx < trailOpacities.length; tIdx++) {
            const dotU = baseOrbit + phaseOffset - tIdx * 0.016;
            const [ox, oyPos] = pointOnRectPerimeter(fx, fy, fw, fh, dotU);
            const dotSz = trailSizes[tIdx] ?? 2;
            ctx.globalAlpha = uiAlpha * (trailOpacities[tIdx] ?? 0.2);
            ctx.fillStyle = irisStroke;
            ctx.fillRect(ox - dotSz * 0.5, oyPos - dotSz * 0.5, dotSz, dotSz);
          }
        }

        // Drifting perimeter micro-specks cycling smoothly around the gliding frame
        const tSec = now * 0.0022;
        for (const sp of frameSpecks) {
          const cyclePeriod = 0.75 + (sp.phase / (Math.PI * 2)) * 0.95;
          const localPhase =
            ((orbitClock + sp.phase) % cyclePeriod) / cyclePeriod;
          if (localPhase > 0.72) {
            continue;
          }
          const driftX = Math.sin(tSec + sp.phase) * sp.amp;
          const driftY = Math.cos(tSec * 0.85 + sp.phase) * sp.amp;
          let sx: number;
          let sy: number;
          if (sp.side === 0) {
            sx = fx + sp.t * fw + driftX;
            sy = fy - sp.offset + driftY;
          } else if (sp.side === 1) {
            sx = fx + fw + sp.offset + driftX;
            sy = fy + sp.t * fh + driftY;
          } else if (sp.side === 2) {
            sx = fx + sp.t * fw + driftX;
            sy = fy + fh + sp.offset + driftY;
          } else {
            sx = fx - sp.offset + driftX;
            sy = fy + sp.t * fh + driftY;
          }
          const blinkEnv = Math.sin((localPhase / 0.72) * Math.PI);
          ctx.globalAlpha = uiAlpha * (0.25 + 0.6 * blinkEnv);
          if (sp.hollow) {
            ctx.strokeStyle = irisStroke;
            ctx.lineWidth = 1;
            ctx.strokeRect(sx, sy, sp.size, sp.size);
          } else {
            ctx.fillStyle = irisStroke;
            ctx.fillRect(sx, sy, sp.size, sp.size);
          }
        }

        ctx.restore();
      }

      if (!reduced && isVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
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
      if (reduced || e.button !== 0) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, [role="button"]')) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      let clickedIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        if (!g) {
          continue;
        }
        if (
          lx >= g.inkX - 6 &&
          lx <= g.inkX + g.inkW + 6 &&
          ly >= g.inkY - 6 &&
          ly <= g.inkY + g.inkH + 8
        ) {
          const dx = Math.abs(lx - g.cx);
          if (dx < bestDist) {
            bestDist = dx;
            clickedIdx = i;
          }
        }
      }
      if (clickedIdx !== -1) {
        const now = performance.now();
        const baseStrength = fontSize * 6.2;
        const centerAnim = anims[clickedIdx];
        if (centerAnim) {
          centerAnim.vy -= baseStrength;
        }
        // Symmetrical propagating elastic ripple to neighboring letters
        for (let d = 1; d < glyphs.length; d++) {
          const mag = baseStrength * Math.pow(KICK_DECAY, d);
          if (mag < 30) {
            break;
          }
          const fireAt = now + d * KICK_STAGGER_MS;
          if (clickedIdx - d >= 0) {
            pendingKicks.push({idx: clickedIdx - d, fireAt, vel: -mag});
          }
          if (clickedIdx + d < glyphs.length) {
            pendingKicks.push({idx: clickedIdx + d, fireAt, vel: -mag});
          }
        }
        pointer.lastMoveAt = now;
      }
    };

    rebuildGlyphCache();
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          rebuildGlyphCache();
          if (reduced) {
            drawFrame(performance.now());
          }
        }
      });
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            rebuildGlyphCache();
            drawFrame(performance.now());
          })
        : null;
    ro?.observe(wrap);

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
                if (reduced) {
                  drawFrame(performance.now());
                } else {
                  startLoop();
                }
              } else {
                stopLoop();
              }
            },
            {threshold: 0.01},
          )
        : null;
    io?.observe(wrap);

    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    window.addEventListener('pointerdown', handlePointerDown, {passive: true});
    document.documentElement.addEventListener(
      'pointerleave',
      handlePointerLeave,
      {passive: true},
    );

    drawFrame(performance.now());

    return () => {
      cancelled = true;
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.documentElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      );
    };
  }, [reduced]);

  return (
    <div
      ref={wrapRef}
      className={css.techWordmarkWrap}
      data-tech-wordmark={WORDMARK_TEXT}
      aria-hidden="true">
      <canvas ref={canvasRef} className={css.techWordmarkCanvas} />
    </div>
  );
}
