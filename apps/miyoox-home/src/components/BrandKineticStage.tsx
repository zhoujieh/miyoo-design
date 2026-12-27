// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {IconButton} from '@astryxdesign/core/IconButton';
import {Theme} from '@astryxdesign/core/theme';
import {useReducedMotion} from 'motion/react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useLocale} from '../i18n/LocaleContext';
import {portalTheme} from '../themes/portal';
import {BRAND_KINETIC_DATA as DATA} from './brandKineticPayload';

export interface BrandKineticStageProps {
  scene: 'brand' | 'home';
  slotId: string;
  titleText: string;
  eager?: boolean;
}

const DOT_HOME: ReadonlyArray<readonly [number, number]> = [
  [41.28, 132.5],
  [115.28, 132.5],
  [189.28, 132.5],
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

function cubicBezier(
  t: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  if (t <= 0) {
    return 0;
  }
  if (t >= 1) {
    return 1;
  }
  let u = t;
  for (let i = 0; i < 8; i++) {
    const mu = 1 - u;
    const x = 3 * mu * mu * u * x1 + 3 * mu * u * u * x2 + u * u * u - t;
    const dx = 3 * mu * mu * x1 + 6 * mu * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-6) {
      break;
    }
    u = clamp01(u - x / dx);
  }
  const mu = 1 - u;
  return 3 * mu * mu * u * y1 + 3 * mu * u * u * y2 + u * u * u;
}

function easeSilk(u: number): number {
  return cubicBezier(clamp01(u), 0.4, 0.0, 0.16, 1.0);
}

function easeOutSoft(u: number): number {
  return cubicBezier(clamp01(u), 0.16, 0.84, 0.24, 1.0);
}

function smoothStep01(u: number): number {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
}

function motionSpring(u: number): number {
  const x = clamp01(u);
  if (x <= 0) {
    return 0;
  }
  if (x >= 1) {
    return 1;
  }
  const w = 7.6;
  const raw = 1 - (1 + w * x) * Math.exp(-w * x);
  const end = 1 - (1 + w) * Math.exp(-w);
  return raw / end;
}

function seg(
  t: number,
  t0: number,
  t1: number,
  fn?: (u: number) => number,
): number {
  if (t <= t0) {
    return 0;
  }
  if (t >= t1) {
    return 1;
  }
  const u = (t - t0) / (t1 - t0);
  return fn ? fn(u) : easeSilk(u);
}

function evalCalmWave(
  t: number,
  t0: number,
  dur: number,
  amp: number,
): {dy: number; sx: number; sy: number} {
  if (t <= t0 || t >= t0 + dur) {
    return {dy: 0, sx: 1, sy: 1};
  }
  const u = (t - t0) / dur;
  const s = Math.sin(u * Math.PI);
  return {
    dy: -amp * s,
    sx: 1 - 0.04 * s,
    sy: 1 + 0.05 * s,
  };
}

function evalMotionLifecycle(
  t: number,
  tEnter: number,
  enterKind: 'initial' | 'switch',
  tExit: number,
  exitKind: 'none' | 'switch' | 'finale',
): {op: number; dx: number; dy: number; sc: number; blur: number} {
  if (t < tEnter) {
    return {op: 0, dx: 0, dy: 0, sc: 1, blur: 0};
  }

  const durIn = enterKind === 'switch' ? 0.54 : 0.64;
  const uIn = clamp01((t - tEnter) / durIn);
  const spIn = motionSpring(uIn);
  const opIn = smoothStep01(uIn / 0.54);
  const dxIn = enterKind === 'initial' ? lerp(-12, 0, spIn) : 0;
  const dyIn = lerp(enterKind === 'switch' ? 58 : 24, 0, spIn);
  const scIn = lerp(enterKind === 'switch' ? 0.935 : 0.915, 1.0, spIn);
  const blurIn =
    (enterKind === 'switch' ? 4.2 : 4.0) *
    Math.pow(1 - clamp01(uIn / 0.5), 1.85);

  if (exitKind === 'none' || t <= tExit) {
    return {op: opIn, dx: dxIn, dy: dyIn, sc: scIn, blur: blurIn};
  }

  const durOut = exitKind === 'switch' ? 0.31 : 0.46;
  if (t >= tExit + durOut) {
    return {op: 0, dx: 0, dy: 0, sc: 1, blur: 0};
  }
  const uOut = clamp01((t - tExit) / durOut);
  const opOut = 1 - smoothStep01(uOut);
  const eOut = uOut * uOut * (2.15 - 1.15 * uOut);
  const dxOut = exitKind === 'finale' ? -22 * eOut : 0;
  const dyOut = exitKind === 'switch' ? -60 * eOut : 14 * eOut;
  const scOut = lerp(1.0, exitKind === 'switch' ? 0.94 : 0.9, eOut);
  const blurOut = 4.0 * eOut;

  return {
    op: opIn * opOut,
    dx: dxIn + dxOut,
    dy: dyIn + dyOut,
    sc: scIn * scOut,
    blur: Math.max(blurIn, blurOut),
  };
}

function buildMorphSlashD(
  uMorph: number,
  cxNow: number,
  cyNow: number,
  rScale: number,
): string {
  if (uMorph >= 0.999) {
    return DATA.toneSlash;
  }
  const c0x = DATA.slashCenter[0];
  const c0y = DATA.slashCenter[1];
  const n = DATA.slashPts.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const ax = cxNow + (DATA.slashCirclePts[i][0] - c0x) * rScale;
    const ay = cyNow + (DATA.slashCirclePts[i][1] - c0y) * rScale;
    const bx = cxNow + (DATA.slashPts[i][0] - c0x);
    const by = cyNow + (DATA.slashPts[i][1] - c0y);
    const px = lerp(ax, bx, uMorph).toFixed(2);
    const py = lerp(ay, by, uMorph).toFixed(2);
    d += i === 0 ? `M${px},${py}` : `L${px},${py}`;
  }
  return `${d}Z`;
}

function PlayGlyph({size = 14}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true">
      <path d="M6.4 4.35a.9.9 0 0 1 1.36-.77l8.6 5.15a.9.9 0 0 1 0 1.54l-8.6 5.15a.9.9 0 0 1-1.36-.77V4.35Z" />
    </svg>
  );
}

function PauseGlyph({size = 15}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true">
      <rect x="5" y="4" width="3.5" height="12" rx="1.2" />
      <rect x="11.5" y="4" width="3.5" height="12" rx="1.2" />
    </svg>
  );
}

function ReplayGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M4.2 7.2V3.6h3.6" />
      <path d="M4.6 10.6a5.7 5.7 0 1 0 1.2-4.1L4.2 7.2" />
    </svg>
  );
}

function VolumeMutedGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M3.5 8h3l4-3.2v10.4L6.5 12h-3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <path d="m14 8 3 4M17 8l-3 4" />
    </svg>
  );
}

function VolumeOnGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M3.5 8h3l4-3.2v10.4L6.5 12h-3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <path d="M13.5 7.4a3.6 3.6 0 0 1 0 5.2" />
      <path d="M15.8 5.2a6.4 6.4 0 0 1 0 9.6" />
    </svg>
  );
}

export function BrandKineticStage({
  scene,
  slotId,
  titleText,
  eager = false,
}: BrandKineticStageProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const {isZh} = useLocale();

  const isBrand = scene === 'brand';
  const duration = isBrand ? 22.7 : 10.8;

  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const elsRef = useRef<Record<string, SVGElement>>({});

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') {
      return false;
    }
    return document.documentElement.getAttribute('data-theme') === 'dark';
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(
    () => !prefersReduced && (isBrand || eager),
  );
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [manualOverrideReduced, setManualOverrideReduced] =
    useState<boolean>(false);

  const effectiveReduced = prefersReduced && !manualOverrideReduced;

  const tRef = useRef<number>(0);
  const playingRef = useRef<boolean>(isPlaying);
  const inViewRef = useRef<boolean>(eager);
  const hasTriggeredOnceRef = useRef<boolean>(isBrand || eager);
  const soundOnRef = useRef<boolean>(soundOn);
  const isZhRef = useRef<boolean>(isZh);
  const isDarkRef = useRef<boolean>(isDark);
  const reducedRef = useRef<boolean>(effectiveReduced);
  const firedCuesRef = useRef<Set<string>>(new Set());
  const audioCtxRef = useRef<AudioContext | null>(null);

  playingRef.current = isPlaying;
  soundOnRef.current = soundOn;
  isZhRef.current = isZh;
  isDarkRef.current = isDark;
  reducedRef.current = effectiveReduced;

  // Observe global html[data-theme] changes synchronously
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const syncTheme = () => {
      setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => obs.disconnect();
  }, []);

  const ensureAudio = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    if (!audioCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext})
          .webkitAudioContext;
      if (Ctx) {
        audioCtxRef.current = new Ctx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  const playTone = useCallback(
    (freq: number, gainVal: number, decaySec: number) => {
      const ctx = audioCtxRef.current;
      if (!soundOnRef.current || !ctx) {
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainVal, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decaySec + 0.05);
    },
    [],
  );

  const gridLines = useMemo(() => {
    const items: Array<{x1: string; y1: string; x2: string; y2: string}> = [];
    for (let i = 1; i < 8; i++) {
      const vx = (-6 + i * (242 / 8)).toFixed(2);
      const hy = (-5 + i * (238 / 8)).toFixed(2);
      items.push({x1: vx, y1: '-5', x2: vx, y2: '233'});
      items.push({x1: '-6', y1: hy, x2: '236', y2: hy});
    }
    return items;
  }, []);

  const renderFrame = useCallback(
    (t: number) => {
      const els = elsRef.current;
      if (!els.cameraRig) {
        return;
      }

      const zhMode = isZhRef.current;
      const darkMode = isDarkRef.current;
      const reduced = reducedRef.current;

      const setHoleScale = (
        wrapKey: string,
        center: readonly [number, number],
        sc: number,
      ) => {
        const el = els[wrapKey];
        if (!el) {
          return;
        }
        const s = clamp01(sc);
        const tx = center[0] * (1 - s);
        const ty = center[1] * (1 - s);
        el.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${s.toFixed(4)})`,
        );
      };

      const applyMotionGlyph = (
        elKey: string,
        blurIdx: number,
        op: number,
        dx: number,
        dy: number,
        sc: number,
        center: readonly [number, number],
        blurPx: number,
      ) => {
        const el = els[elKey];
        if (!el) {
          return;
        }
        if (op <= 0.002) {
          el.setAttribute('opacity', '0');
          el.setAttribute('visibility', 'hidden');
          if (el.hasAttribute('filter')) {
            el.removeAttribute('filter');
          }
          return;
        }
        el.setAttribute('visibility', 'visible');
        el.setAttribute('opacity', op.toFixed(3));
        const tx = dx + center[0] * (1 - sc);
        const ty = dy + center[1] * (1 - sc);
        el.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${sc.toFixed(4)})`,
        );
        if (blurIdx >= 0 && blurPx > 0.11) {
          const bNode = els[`mbBlur${blurIdx}`];
          if (bNode) {
            bNode.setAttribute(
              'stdDeviation',
              `${(blurPx * 0.5).toFixed(2)} ${blurPx.toFixed(2)}`,
            );
            el.setAttribute('filter', `url(#mbG${blurIdx}-${slotId})`);
          }
        } else if (el.hasAttribute('filter')) {
          el.removeAttribute('filter');
        }
      };

      const enDynamicMaxX = (rollPos: number) => {
        if (!isBrand) {
          return DATA.enBrandMaxX[0];
        }
        // Order: Canvas (0) -> Design (1) -> Album (2) -> Memo (3) -> Canvas (4)
        const maxXs = [
          DATA.enBrandMaxX[0],
          DATA.enHomeMaxX,
          DATA.enBrandMaxX[1],
          DATA.enBrandMaxX[2],
          DATA.enBrandMaxX[0],
        ];
        const idx = Math.min(3, Math.max(0, Math.floor(rollPos)));
        return lerp(maxXs[idx], maxXs[idx + 1], clamp01(rollPos - idx));
      };

      const zhDynamicFrame = (rollPos: number): {s: number; cx: number} => {
        if (!isBrand) {
          return {s: 0.84, cx: 933.0 / 2};
        }
        // Order: 米由设计 (0) -> 米由设计系统 (1) -> 米由相册 (2) -> 米由妙记 (3) -> 米由设计 (4)
        const frames = [
          {s: 0.84, cx: 933.0 / 2},
          {s: 0.72, cx: DATA.zhSysMaxX / 2},
          {s: 0.84, cx: 933.0 / 2},
          {s: 0.84, cx: 933.0 / 2},
          {s: 0.84, cx: 933.0 / 2},
        ];
        const idx = Math.min(3, Math.max(0, Math.floor(rollPos)));
        const u = clamp01(rollPos - idx);
        return {
          s: lerp(frames[idx].s, frames[idx + 1].s, u),
          cx: lerp(frames[idx].cx, frames[idx + 1].cx, u),
        };
      };

      const applyCameraFraming = (
        uRoot: number,
        uFull: number,
        rollPos: number,
      ) => {
        const sA = 1.38;
        const cxA = 115.28;
        const sB = zhMode ? 0.98 : 0.86;
        const cxB = zhMode ? 593.0 / 2 : 803.8 / 2;
        const enRightEdge = enDynamicMaxX(rollPos);
        const zhFrame = zhDynamicFrame(rollPos);
        const sC = zhMode ? zhFrame.s : 0.65;
        const cxC = zhMode ? zhFrame.cx : enRightEdge / 2;

        const s = lerp(lerp(sA, sB, uRoot), sC, uFull);
        const cx = lerp(lerp(cxA, cxB, uRoot), cxC, uFull);
        const tx = 640 - cx * s;
        const ty = 360 - 132.5 * s;
        els.cameraRig.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${s.toFixed(4)})`,
        );
      };

      const mixIrisToInk = (u: number) => {
        if (u <= 0.001) {
          return 'var(--kinetic-iris)';
        }
        if (u >= 0.999) {
          return 'var(--kinetic-ink-primary)';
        }
        const c0 = darkMode ? [176, 145, 226] : [118, 79, 209];
        const c1 = darkMode ? [247, 243, 238] : [48, 40, 51];
        const r = Math.round(c0[0] + (c1[0] - c0[0]) * u);
        const g = Math.round(c0[1] + (c1[1] - c0[1]) * u);
        const b = Math.round(c0[2] + (c1[2] - c0[2]) * u);
        return `rgb(${r}, ${g}, ${b})`;
      };

      const fireCue = (id: string, targetT: number, fn: () => void) => {
        if (
          t >= targetT &&
          t < targetT + 0.22 &&
          !firedCuesRef.current.has(id)
        ) {
          firedCuesRef.current.add(id);
          fn();
        }
      };

      // Toggle active locale groups cleanly (strictly ZH or EN, never mixed)
      els.zhRootWrap.style.display = zhMode ? '' : 'none';
      els.enRootWrap.style.display = zhMode ? 'none' : '';
      els.zhDrumGroup.style.display = zhMode ? '' : 'none';
      els.enDrumGroup.style.display = zhMode ? 'none' : '';

      if (reduced) {
        els.blueprintLayer.setAttribute('opacity', '0');
        els.opticalCueLayer.setAttribute('opacity', '0');
        els.specUnderlay.setAttribute('opacity', '0');
        els.typingCursor.setAttribute('opacity', '0');
        els.originDot1.setAttribute('opacity', '0');
        els.originDot2.setAttribute('opacity', '0');
        els.splitLobeL.setAttribute('opacity', '0');
        els.splitLobeR.setAttribute('opacity', '0');
        els.inkCapsuleSplitWrap.removeAttribute('filter');

        applyCameraFraming(1, 1, 0);
        els.inkMarkGroup.setAttribute('transform', 'translate(0, 0)');
        els.inkCapsule.setAttribute('opacity', '1');
        els.inkRadialCircle.setAttribute('r', '340');
        setHoleScale('maskHoleLWrap', DATA.vplCenter, 1);
        setHoleScale('maskHoleRWrap', DATA.vprCenter, 1);
        els.liveToneSlash.setAttribute('d', DATA.toneSlash);
        els.liveToneSlash.setAttribute('fill', 'var(--kinetic-ink-primary)');
        els.liveToneSlash.setAttribute('opacity', '1');

        applyMotionGlyph('pathZhChar1', -1, 1, 0, 0, 1, DATA.zhChar1Center, 0);
        applyMotionGlyph('pathZhChar2', -1, 1, 0, 0, 1, DATA.zhChar2Center, 0);
        for (let i = 0; i < 5; i++) {
          applyMotionGlyph(
            `pathEnL${i}`,
            -1,
            1,
            0,
            0,
            1,
            DATA.enRootCenters[i],
            0,
          );
        }
        for (let k = 0; k < 4; k++) {
          const op = k === 0 ? 1 : 0;
          const cA = DATA.zhColACenters[k % 3];
          const cB = DATA.zhColBCenters[k % 3];
          const cE = isBrand
            ? DATA.enBrandCenters[k % 3]
            : DATA.enBrandCenters[0];
          applyMotionGlyph(`zhColA${k}`, -1, op, 0, 0, 1, cA, 0);
          applyMotionGlyph(`zhColB${k}`, -1, op, 0, 0, 1, cB, 0);
          applyMotionGlyph(`enSlot${k}`, -1, op, 0, 0, 1, cE, 0);
        }
        applyMotionGlyph('zhSys1', -1, 0, 0, 0, 1, DATA.zhSysChar1Center, 0);
        applyMotionGlyph('zhSys2', -1, 0, 0, 0, 1, DATA.zhSysChar2Center, 0);
        applyMotionGlyph('enSlot4', -1, 0, 0, 0, 1, DATA.enBrandCenters[0], 0);
        return;
      }

      els.splitLobeL.setAttribute('opacity', '0');
      els.splitLobeR.setAttribute('opacity', '0');
      els.inkCapsuleSplitWrap.removeAttribute('filter');
      els.inkCapsule.setAttribute('opacity', '1');
      setHoleScale('maskHoleLWrap', DATA.vplCenter, 1);
      setHoleScale('maskHoleRWrap', DATA.vprCenter, 1);

      // Phase 1 & 2: 3-Dot Origin -> Blueprint -> Radial Ink -> +7% Optical Lift
      const uLift = seg(t, 4.18, 5.12, easeSilk);
      const uFinaleLiftBack = isBrand ? seg(t, 20.75, 21.45, easeSilk) : 0;
      const markYOffset = lerp(15.5, 0.0, uLift * (1 - uFinaleLiftBack));
      els.inkMarkGroup.setAttribute(
        'transform',
        `translate(0, ${markYOffset.toFixed(2)})`,
      );
      els.blueprintLayer.setAttribute(
        'transform',
        `translate(0, ${markYOffset.toFixed(2)})`,
      );

      const inFinaleSplit = isBrand && t >= 20.78;

      if (!inFinaleSplit) {
        const w1 = evalCalmWave(t, 0.14, 0.72, 19);
        const w2 = evalCalmWave(t, 0.24, 0.72, 19);
        const w3 = evalCalmWave(t, 0.34, 0.72, 19);
        fireCue('c-w1', 0.18, () => playTone(523.25, 0.032, 0.35));
        fireCue('c-w2', 0.28, () => playTone(587.33, 0.032, 0.35));
        fireCue('c-w3', 0.38, () => playTone(659.25, 0.035, 0.45));

        const uArc1 = seg(t, 0.96, 1.78, easeSilk);
        const uArc2 = seg(t, 1.04, 1.86, easeSilk);
        const uArc3 = seg(t, 1.12, 1.94, easeSilk);

        const dot12FadeOut = 1 - seg(t, 1.52, 1.92, easeSilk);
        if (dot12FadeOut > 0.002) {
          const x1 = lerp(DOT_HOME[0][0], DATA.vplCenter[0], uArc1);
          const y1 =
            lerp(DOT_HOME[0][1], DATA.vplCenter[1] + 15.5, uArc1) +
            w1.dy +
            Math.sin(uArc1 * Math.PI) * 16;
          const x2 = lerp(DOT_HOME[1][0], DATA.vprCenter[0], uArc2);
          const y2 =
            lerp(DOT_HOME[1][1], DATA.vprCenter[1] + 15.5, uArc2) +
            w2.dy -
            Math.sin(uArc2 * Math.PI) * 12;

          els.dot1Wrap.setAttribute(
            'transform',
            `translate(${x1.toFixed(2)}, ${y1.toFixed(2)}) scale(${w1.sx.toFixed(3)}, ${w1.sy.toFixed(3)})`,
          );
          els.dot2Wrap.setAttribute(
            'transform',
            `translate(${x2.toFixed(2)}, ${y2.toFixed(2)}) scale(${w2.sx.toFixed(3)}, ${w2.sy.toFixed(3)})`,
          );
          els.originDot1.setAttribute('r', lerp(18.5, 34.0, uArc1).toFixed(2));
          els.originDot2.setAttribute('r', lerp(18.5, 31.0, uArc2).toFixed(2));
          els.originDot1.setAttribute('opacity', dot12FadeOut.toFixed(3));
          els.originDot2.setAttribute('opacity', dot12FadeOut.toFixed(3));
        } else {
          els.originDot1.setAttribute('opacity', '0');
          els.originDot2.setAttribute('opacity', '0');
        }

        const d3HomeLocalY = DOT_HOME[2][1] - markYOffset;
        const slCx = lerp(DOT_HOME[2][0], DATA.slashCenter[0], uArc3);
        const slCy =
          lerp(d3HomeLocalY, DATA.slashCenter[1], uArc3) +
          w3.dy -
          Math.sin(uArc3 * Math.PI) * 20;
        const uSlashMorph = seg(t, 1.72, 2.38, easeSilk);
        els.liveToneSlash.setAttribute(
          'd',
          buildMorphSlashD(uSlashMorph, slCx, slCy, w3.sy),
        );
        const uSlashInk = seg(t, 2.48, 3.22, easeSilk);
        els.liveToneSlash.setAttribute('fill', mixIrisToInk(uSlashInk));
        els.liveToneSlash.setAttribute('opacity', '1');
      }

      const uGridIn = seg(t, 1.28, 1.9, easeOutSoft);
      const uGridOut = seg(t, 3.1, 3.85, easeSilk);
      const bpVis = uGridIn * (1 - uGridOut);
      els.blueprintLayer.setAttribute('opacity', clamp01(bpVis).toFixed(3));

      if (bpVis > 0.002) {
        els.bpRingL.setAttribute(
          'stroke-dashoffset',
          ((1 - seg(t, 1.4, 2.15, easeOutSoft)) * 100).toFixed(1),
        );
        els.bpRingR.setAttribute(
          'stroke-dashoffset',
          ((1 - seg(t, 1.5, 2.25, easeOutSoft)) * 100).toFixed(1),
        );

        const uLobe = seg(t, 1.48, 2.18, easeSilk);
        const uCap = seg(t, 1.88, 2.42, easeSilk);
        els.bpLobeL.setAttribute('r', lerp(34.0, 71.5, uLobe).toFixed(1));
        els.bpLobeR.setAttribute('r', lerp(31.0, 62.5, uLobe).toFixed(1));
        els.bpLobeL.setAttribute('opacity', (1 - uCap).toFixed(3));
        els.bpLobeR.setAttribute('opacity', (1 - uCap).toFixed(3));
        els.bpCapsulePath.setAttribute('opacity', uCap.toFixed(3));

        const gooStd = Math.sin(seg(t, 1.52, 2.32, x => x) * Math.PI) * 7.5;
        if (gooStd > 0.2) {
          els.bpGooBlur.setAttribute('stdDeviation', gooStd.toFixed(2));
          els.bpSculptWrap.setAttribute(
            'filter',
            `url(#blueprintGoo-${slotId})`,
          );
        } else {
          els.bpSculptWrap.removeAttribute('filter');
        }

        els.bpHoleL.setAttribute(
          'r',
          lerp(0, 37.84, seg(t, 1.85, 2.48, easeOutSoft)).toFixed(2),
        );
        els.bpHoleR.setAttribute(
          'r',
          lerp(0, 33.95, seg(t, 1.95, 2.58, easeOutSoft)).toFixed(2),
        );
        els.bpSlashAxis.setAttribute(
          'stroke-dashoffset',
          ((1 - seg(t, 1.65, 2.28, easeOutSoft)) * 100).toFixed(1),
        );
        els.bpSlashPath.setAttribute(
          'opacity',
          seg(t, 1.85, 2.4, easeOutSoft).toFixed(3),
        );
      }

      if (!inFinaleSplit) {
        const uInkIn = seg(t, 2.4, 3.52, easeSilk);
        els.inkRadialCircle.setAttribute('r', lerp(0, 330, uInkIn).toFixed(1));
        fireCue('c-ink', 2.44, () => playTone(440.0, 0.035, 0.75));
      }

      const uOptCueIn = seg(t, 3.88, 4.36, easeOutSoft);
      const uOptCueOut = seg(t, 5.1, 5.68, easeSilk);
      els.opticalCueLayer.setAttribute(
        'opacity',
        (uOptCueIn * (1 - uOptCueOut)).toFixed(3),
      );
      fireCue('c-lift', 4.25, () => playTone(587.33, 0.038, 0.65));

      // Phase 3 & 4: Root Wordmark & Motion Spring Multi-Scenario Handoff
      const tRootSlide0 = isBrand ? 6.1 : 5.95;
      const tRootType0 = isBrand ? 6.28 : 6.12;
      const tFullSlide0 = isBrand ? 9.0 : 8.35;
      const tFullType0 = isBrand ? 9.18 : 8.52;

      let rA = 0;
      if (isBrand) {
        rA =
          seg(t, 12.1, 12.92, easeSilk) +
          seg(t, 14.0, 14.82, easeSilk) +
          seg(t, 15.9, 16.72, easeSilk) +
          seg(t, 17.8, 18.62, easeSilk);
      }

      const uResetCamera = isBrand ? seg(t, 19.85, 20.9, easeSilk) : 0;
      const uRootCamera =
        seg(t, tRootSlide0, tRootSlide0 + 1.1, easeSilk) * (1 - uResetCamera);
      const uFullCamera =
        seg(t, tFullSlide0, tFullSlide0 + 1.06, easeSilk) * (1 - uResetCamera);
      applyCameraFraming(uRootCamera, uFullCamera, rA);

      if (zhMode) {
        const mZh1 = evalMotionLifecycle(
          t,
          tRootType0,
          'initial',
          19.89,
          isBrand ? 'finale' : 'none',
        );
        const mZh2 = evalMotionLifecycle(
          t,
          tRootType0 + 0.11,
          'initial',
          19.81,
          isBrand ? 'finale' : 'none',
        );
        applyMotionGlyph(
          'pathZhChar1',
          0,
          mZh1.op,
          mZh1.dx,
          mZh1.dy,
          mZh1.sc,
          DATA.zhChar1Center,
          mZh1.blur,
        );
        applyMotionGlyph(
          'pathZhChar2',
          1,
          mZh2.op,
          mZh2.dx,
          mZh2.dy,
          mZh2.sc,
          DATA.zhChar2Center,
          mZh2.blur,
        );
      } else {
        for (let i = 0; i < 5; i++) {
          const mEn = evalMotionLifecycle(
            t,
            tRootType0 + i * 0.048,
            'initial',
            19.78 + (4 - i) * 0.038,
            isBrand ? 'finale' : 'none',
          );
          applyMotionGlyph(
            `pathEnL${i}`,
            i,
            mEn.op,
            mEn.dx,
            mEn.dy,
            mEn.sc,
            DATA.enRootCenters[i],
            mEn.blur,
          );
        }
      }
      fireCue('c-root', tRootType0 + 0.08, () => playTone(523.25, 0.038, 0.6));

      // 4-product 1:1 cycle:
      // 0: 米由设计 ↔ MiYoo Canvas (9.18 -> 12.10)
      // 1: 米由设计系统 ↔ MiYoo Design (12.10 -> 14.00)
      // 2: 米由相册 ↔ MiYoo Album (14.00 -> 15.90)
      // 3: 米由妙记 ↔ MiYoo Memo (15.90 -> 17.80)
      // 4: 米由设计 ↔ MiYoo Canvas (17.80 -> 19.70 -> finale)
      const swA = [12.1, 14.0, 15.9, 17.8] as const;
      const swB = [12.18, 14.08, 15.98, 17.88] as const;
      const overlapDelay = 0.17;

      const specsA = isBrand
        ? ([
            {
              // 设计 stays anchored across 0 (米由设计) -> 1 (米由设计系统)
              tIn: tFullType0,
              inK: 'initial',
              tOut: swA[1],
              outK: 'switch',
              c: DATA.zhColACenters[0],
            },
            {
              tIn: swA[1] + overlapDelay,
              inK: 'switch',
              tOut: swA[2],
              outK: 'switch',
              c: DATA.zhColACenters[1],
            },
            {
              tIn: swA[2] + overlapDelay,
              inK: 'switch',
              tOut: swA[3],
              outK: 'switch',
              c: DATA.zhColACenters[2],
            },
            {
              tIn: swA[3] + overlapDelay,
              inK: 'switch',
              tOut: 19.73,
              outK: 'finale',
              c: DATA.zhColACenters[0],
            },
          ] as const)
        : ([
            {
              tIn: tFullType0,
              inK: 'initial',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColACenters[0],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColACenters[1],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColACenters[2],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColACenters[0],
            },
          ] as const);

      const specsB = isBrand
        ? ([
            {
              // 计 stays anchored across 0 (米由设计) -> 1 (米由设计系统)
              tIn: tFullType0 + 0.1,
              inK: 'initial',
              tOut: swB[1],
              outK: 'switch',
              c: DATA.zhColBCenters[0],
            },
            {
              tIn: swB[1] + overlapDelay,
              inK: 'switch',
              tOut: swB[2],
              outK: 'switch',
              c: DATA.zhColBCenters[1],
            },
            {
              tIn: swB[2] + overlapDelay,
              inK: 'switch',
              tOut: swB[3],
              outK: 'switch',
              c: DATA.zhColBCenters[2],
            },
            {
              tIn: swB[3] + overlapDelay,
              inK: 'switch',
              tOut: 19.65,
              outK: 'finale',
              c: DATA.zhColBCenters[0],
            },
          ] as const)
        : ([
            {
              tIn: tFullType0 + 0.1,
              inK: 'initial',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColBCenters[0],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColBCenters[1],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColBCenters[2],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.zhColBCenters[0],
            },
          ] as const);

      const specsE = isBrand
        ? ([
            {
              tIn: tFullType0,
              inK: 'initial',
              tOut: swA[0],
              outK: 'switch',
              c: DATA.enBrandCenters[0],
            },
            {
              tIn: swA[0] + overlapDelay,
              inK: 'switch',
              tOut: swA[1],
              outK: 'switch',
              c: DATA.enHomeCenter,
            },
            {
              tIn: swA[1] + overlapDelay,
              inK: 'switch',
              tOut: swA[2],
              outK: 'switch',
              c: DATA.enBrandCenters[1],
            },
            {
              tIn: swA[2] + overlapDelay,
              inK: 'switch',
              tOut: swA[3],
              outK: 'switch',
              c: DATA.enBrandCenters[2],
            },
            {
              tIn: swA[3] + overlapDelay,
              inK: 'switch',
              tOut: 19.68,
              outK: 'finale',
              c: DATA.enBrandCenters[0],
            },
          ] as const)
        : ([
            {
              tIn: tFullType0,
              inK: 'initial',
              tOut: 99,
              outK: 'none',
              c: DATA.enBrandCenters[0],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.enBrandCenters[0],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.enBrandCenters[0],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.enBrandCenters[0],
            },
            {
              tIn: 99,
              inK: 'switch',
              tOut: 99,
              outK: 'none',
              c: DATA.enBrandCenters[0],
            },
          ] as const);

      if (zhMode) {
        for (let k = 0; k < 4; k++) {
          const sA = specsA[k];
          const sB = specsB[k];
          const mA = evalMotionLifecycle(t, sA.tIn, sA.inK, sA.tOut, sA.outK);
          const mB = evalMotionLifecycle(t, sB.tIn, sB.inK, sB.tOut, sB.outK);
          applyMotionGlyph(
            `zhColA${k}`,
            5 + (k % 2),
            mA.op,
            mA.dx,
            mA.dy,
            mA.sc,
            sA.c,
            mA.blur,
          );
          applyMotionGlyph(
            `zhColB${k}`,
            7 + (k % 2),
            mB.op,
            mB.dx,
            mB.dy,
            mB.sc,
            sB.c,
            mB.blur,
          );
        }
        if (isBrand) {
          const mSys1 = evalMotionLifecycle(
            t,
            swA[0] + 0.08,
            'switch',
            swA[1],
            'switch',
          );
          const mSys2 = evalMotionLifecycle(
            t,
            swB[0] + 0.08,
            'switch',
            swB[1],
            'switch',
          );
          applyMotionGlyph(
            'zhSys1',
            9,
            mSys1.op,
            mSys1.dx,
            mSys1.dy,
            mSys1.sc,
            DATA.zhSysChar1Center,
            mSys1.blur,
          );
          applyMotionGlyph(
            'zhSys2',
            10,
            mSys2.op,
            mSys2.dx,
            mSys2.dy,
            mSys2.sc,
            DATA.zhSysChar2Center,
            mSys2.blur,
          );
        } else {
          applyMotionGlyph('zhSys1', -1, 0, 0, 0, 1, DATA.zhSysChar1Center, 0);
          applyMotionGlyph('zhSys2', -1, 0, 0, 0, 1, DATA.zhSysChar2Center, 0);
        }
      } else {
        for (let k = 0; k < 5; k++) {
          const sE = specsE[k];
          const mE = evalMotionLifecycle(t, sE.tIn, sE.inK, sE.tOut, sE.outK);
          applyMotionGlyph(
            `enSlot${k}`,
            5 + (k % 2),
            mE.op,
            mE.dx,
            mE.dy,
            mE.sc,
            sE.c,
            mE.blur,
          );
        }
      }

      fireCue('c-full', tFullType0 + 0.08, () => playTone(659.25, 0.04, 0.8));
      if (isBrand) {
        fireCue('c-roll1', 12.14, () => playTone(587.33, 0.035, 0.55));
        fireCue('c-roll2', 14.04, () => playTone(659.25, 0.035, 0.55));
        fireCue('c-roll3', 15.94, () => playTone(587.33, 0.035, 0.55));
        fireCue('c-roll4', 17.84, () => {
          playTone(293.66, 0.044, 1.05);
          window.setTimeout(() => playTone(440.0, 0.038, 0.95), 25);
          window.setTimeout(() => playTone(739.99, 0.032, 0.85), 50);
        });
      }

      const enSlot0MaxX = enDynamicMaxX(rA);
      const zhRightX =
        isBrand && rA > 0.02 && rA < 1.98
          ? lerp(
              950,
              DATA.zhSysMaxX + 16,
              seg(t, 12.1, 12.92, easeSilk) *
                (1 - seg(t, 14.0, 14.82, easeSilk)),
            )
          : 950;
      const specEndX = zhMode
        ? uFullCamera > 0.05
          ? zhRightX
          : 606
        : uFullCamera > 0.05
          ? enSlot0MaxX + 16
          : 818;
      els.specTopHair.setAttribute('x2', String(specEndX));
      els.specBotHair.setAttribute('x2', String(specEndX));

      const specPulse1 =
        seg(t, tRootSlide0 + 0.15, tRootSlide0 + 0.65, easeOutSoft) *
        (1 - seg(t, tRootType0 + 1.05, tRootType0 + 1.55, easeSilk));
      const specPulse2 =
        seg(t, tFullSlide0 + 0.15, tFullSlide0 + 0.65, easeOutSoft) *
        (1 - seg(t, tFullType0 + 1.0, tFullType0 + 1.5, easeSilk));
      els.specUnderlay.setAttribute(
        'opacity',
        Math.max(specPulse1, specPulse2).toFixed(3),
      );

      if (specPulse2 > 0.01) {
        const selStart = zhMode ? 610 : 834;
        const selTargetW = zhMode ? 328 : enSlot0MaxX - 830;
        els.specSelectionHighlight.setAttribute('x', String(selStart));
        els.specSelectionHighlight.setAttribute(
          'width',
          (
            selTargetW * seg(t, tFullType0, tFullType0 + 0.82, easeOutSoft)
          ).toFixed(1),
        );
        els.specSelectionHighlight.setAttribute(
          'opacity',
          specPulse2.toFixed(3),
        );
      } else {
        els.specSelectionHighlight.setAttribute('opacity', '0');
      }

      let cursorX = 286;
      let cursorOp = 0;
      const rootWinIn = seg(
        t,
        tRootSlide0 + 0.15,
        tRootSlide0 + 0.42,
        easeOutSoft,
      );
      const rootWinOut = seg(t, tRootType0 + 0.95, tRootType0 + 1.3, easeSilk);
      const fullWinIn = seg(
        t,
        tFullSlide0 + 0.15,
        tFullSlide0 + 0.42,
        easeOutSoft,
      );
      const fullWinOut = seg(t, tFullType0 + 0.92, tFullType0 + 1.28, easeSilk);

      if (t < tFullSlide0 + 0.12) {
        const rootEnd = zhMode ? 598 : 810;
        cursorX = lerp(
          286,
          rootEnd,
          seg(t, tRootType0, tRootType0 + 0.86, easeOutSoft),
        );
        cursorOp = rootWinIn * (1 - rootWinOut);
      } else if (!isBrand || t < 11.4) {
        const slotStart = zhMode ? 610 : 834;
        const slotEnd = zhMode ? 938 : enSlot0MaxX + 8;
        cursorX = lerp(
          slotStart,
          slotEnd,
          seg(t, tFullType0, tFullType0 + 0.84, easeOutSoft),
        );
        cursorOp = fullWinIn * (1 - fullWinOut);
      }
      els.typingCursor.setAttribute('x1', cursorX.toFixed(1));
      els.typingCursor.setAttribute('x2', cursorX.toFixed(1));
      els.typingCursor.setAttribute('opacity', cursorOp.toFixed(3));

      // Phase 5: Scene 1 Seamless 3-Dot Loop Closure (20.78s -> 22.70s)
      if (inFinaleSplit) {
        els.inkRadialCircle.setAttribute('r', '330');
        const vpOpen = 1 - seg(t, 20.78, 21.18, easeSilk);
        setHoleScale('maskHoleLWrap', DATA.vplCenter, vpOpen);
        setHoleScale('maskHoleRWrap', DATA.vprCenter, vpOpen);

        const uCapFade = seg(t, 21.02, 21.34, easeSilk);
        els.inkCapsule.setAttribute('opacity', (1 - uCapFade).toFixed(3));

        const uSplit1 = seg(t, 21.04, 21.9, easeSilk);
        const uSplit2 = seg(t, 21.12, 21.96, easeSilk);
        const uSplit3 = seg(t, 21.18, 22.02, easeSilk);

        const gooOut = Math.sin(seg(t, 20.98, 21.52, x => x) * Math.PI) * 7.5;
        if (gooOut > 0.2) {
          els.inkSplitBlur.setAttribute('stdDeviation', gooOut.toFixed(2));
          els.inkCapsuleSplitWrap.setAttribute(
            'filter',
            `url(#inkSplitGoo-${slotId})`,
          );
        }

        const handoff = seg(t, 21.26, 21.48, easeSilk);
        const lobeVis = seg(t, 20.96, 21.14, easeOutSoft) * (1 - handoff);

        const d1LocalHomeY = DOT_HOME[0][1] - markYOffset;
        const d2LocalHomeY = DOT_HOME[1][1] - markYOffset;
        const lxLocal = lerp(DATA.vplCenter[0], DOT_HOME[0][0], uSplit1);
        const lyLocal =
          lerp(DATA.vplCenter[1], d1LocalHomeY, uSplit1) +
          Math.sin(uSplit1 * Math.PI) * 12;
        const rxLocal = lerp(DATA.vprCenter[0], DOT_HOME[1][0], uSplit2);
        const ryLocal =
          lerp(DATA.vprCenter[1], d2LocalHomeY, uSplit2) -
          Math.sin(uSplit2 * Math.PI) * 10;
        const rNow1 = lerp(52.0, 18.5, uSplit1);
        const rNow2 = lerp(46.0, 18.5, uSplit2);

        if (lobeVis > 0.002) {
          els.splitLobeL.setAttribute('cx', lxLocal.toFixed(2));
          els.splitLobeL.setAttribute('cy', lyLocal.toFixed(2));
          els.splitLobeL.setAttribute('r', rNow1.toFixed(2));
          els.splitLobeL.setAttribute('opacity', lobeVis.toFixed(3));

          els.splitLobeR.setAttribute('cx', rxLocal.toFixed(2));
          els.splitLobeR.setAttribute('cy', ryLocal.toFixed(2));
          els.splitLobeR.setAttribute('r', rNow2.toFixed(2));
          els.splitLobeR.setAttribute('opacity', lobeVis.toFixed(3));
        }

        els.dot1Wrap.setAttribute(
          'transform',
          `translate(${lxLocal.toFixed(2)}, ${(lyLocal + markYOffset).toFixed(2)}) scale(1.000, 1.000)`,
        );
        els.dot2Wrap.setAttribute(
          'transform',
          `translate(${rxLocal.toFixed(2)}, ${(ryLocal + markYOffset).toFixed(2)}) scale(1.000, 1.000)`,
        );
        els.originDot1.setAttribute('r', rNow1.toFixed(2));
        els.originDot2.setAttribute('r', rNow2.toFixed(2));
        els.originDot1.setAttribute('opacity', handoff.toFixed(3));
        els.originDot2.setAttribute('opacity', handoff.toFixed(3));

        const uSlashToDot = seg(t, 20.96, 21.62, easeSilk);
        const d3LocalHomeY = DOT_HOME[2][1] - markYOffset;
        const slCx = lerp(DATA.slashCenter[0], DOT_HOME[2][0], uSplit3);
        const slCy =
          lerp(DATA.slashCenter[1], d3LocalHomeY, uSplit3) -
          Math.sin(uSplit3 * Math.PI) * 16;
        els.liveToneSlash.setAttribute(
          'd',
          buildMorphSlashD(1 - uSlashToDot, slCx, slCy, 1.0),
        );
        const uSlashBackIris = seg(t, 20.96, 21.46, easeSilk);
        els.liveToneSlash.setAttribute(
          'fill',
          mixIrisToInk(1 - uSlashBackIris),
        );
        els.liveToneSlash.setAttribute('opacity', '1');
        fireCue('c-loop', 21.15, () => playTone(523.25, 0.032, 0.6));
      }
    },
    [isBrand, playTone, slotId],
  );

  // Cache data-k SVG elements once on mount & render initial frame
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }
    const map: Record<string, SVGElement> = {};
    svg.querySelectorAll<SVGElement>('[data-k]').forEach(node => {
      const k = node.getAttribute('data-k');
      if (k) {
        map[k] = node;
      }
    });
    elsRef.current = map;
    renderFrame(tRef.current);
  }, [renderFrame]);

  // Re-paint current frame immediately on locale, theme, or reduced-motion toggle
  useEffect(() => {
    renderFrame(tRef.current);
  }, [isZh, isDark, effectiveReduced, renderFrame]);

  // Viewport IntersectionObserver: auto-play home slot once on scroll-in, and pause off-screen loops
  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      inViewRef.current = true;
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        inViewRef.current = entry.isIntersecting;
        if (
          entry.isIntersecting &&
          !hasTriggeredOnceRef.current &&
          !reducedRef.current
        ) {
          hasTriggeredOnceRef.current = true;
          tRef.current = 0;
          firedCuesRef.current.clear();
          setIsPlaying(true);
        }
      },
      {threshold: isBrand ? 0.06 : 0.22},
    );
    io.observe(node);
    return () => io.disconnect();
  }, [isBrand]);

  // 60fps requestAnimationFrame clock
  useEffect(() => {
    let rafId = 0;
    let lastTs: number | null = null;

    const tick = (ts: number) => {
      if (lastTs === null) {
        lastTs = ts;
      }
      const dt = Math.min(0.064, (ts - lastTs) / 1000);
      lastTs = ts;

      if (playingRef.current && inViewRef.current && !reducedRef.current) {
        tRef.current += dt;
        if (tRef.current >= duration) {
          if (isBrand) {
            tRef.current = tRef.current % duration;
            firedCuesRef.current.clear();
          } else {
            tRef.current = duration;
            playingRef.current = false;
            setIsPlaying(false);
          }
        }
        renderFrame(tRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [duration, isBrand, renderFrame]);

  const handleTogglePlay = useCallback(() => {
    ensureAudio();
    if (effectiveReduced) {
      setManualOverrideReduced(true);
      tRef.current = 0;
      firedCuesRef.current.clear();
      setIsPlaying(true);
      return;
    }
    if (!playingRef.current && tRef.current >= duration - 0.05) {
      tRef.current = 0;
      firedCuesRef.current.clear();
      renderFrame(0);
    }
    setIsPlaying(prev => !prev);
  }, [duration, effectiveReduced, ensureAudio, renderFrame]);

  const handleReplay = useCallback(() => {
    ensureAudio();
    if (effectiveReduced) {
      setManualOverrideReduced(true);
    }
    tRef.current = 0;
    firedCuesRef.current.clear();
    setIsPlaying(true);
    renderFrame(0);
  }, [effectiveReduced, ensureAudio, renderFrame]);

  const handleToggleSound = useCallback(() => {
    ensureAudio();
    setSoundOn(prev => {
      const next = !prev;
      soundOnRef.current = next;
      if (next) {
        playTone(587.33, 0.036, 0.48);
      }
      return next;
    });
  }, [ensureAudio, playTone]);

  const enSlot0D = DATA.enBrandSlots[0];

  return (
    <div ref={rootRef} className="brand-kinetic-stage-inner">
      <svg
        ref={svgRef}
        className="brand-kinetic-svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={titleText}>
        <defs>
          <filter
            id={`blueprintGoo-${slotId}`}
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
            colorInterpolationFilters="sRGB">
            <feGaussianBlur
              data-k="bpGooBlur"
              in="SourceGraphic"
              stdDeviation="0"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
            />
          </filter>

          <filter
            id={`inkSplitGoo-${slotId}`}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
            colorInterpolationFilters="sRGB">
            <feGaussianBlur
              data-k="inkSplitBlur"
              in="SourceGraphic"
              stdDeviation="0"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
            />
          </filter>

          <clipPath id={`inkRadialClip-${slotId}`}>
            <circle data-k="inkRadialCircle" cx="82.6" cy="156.5" r="0" />
          </clipPath>

          <mask
            id={`inkViewportsMask-${slotId}`}
            maskUnits="userSpaceOnUse"
            x="-40"
            y="-40"
            width="320"
            height="320">
            <rect x="-40" y="-40" width="320" height="320" fill="#FFFFFF" />
            <g data-k="maskHoleLWrap">
              <path d={DATA.vpLeft} fill="#000000" />
            </g>
            <g data-k="maskHoleRWrap">
              <path d={DATA.vpRight} fill="#000000" />
            </g>
          </mask>

          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(idx => (
            <filter
              key={idx}
              id={`mbG${idx}-${slotId}`}
              x="-16%"
              y="-20%"
              width="132%"
              height="140%"
              colorInterpolationFilters="sRGB">
              <feGaussianBlur
                data-k={`mbBlur${idx}`}
                in="SourceGraphic"
                stdDeviation="0 0"
              />
            </filter>
          ))}
        </defs>

        <g data-k="cameraRig" transform="translate(502, 200) scale(1.22)">
          {/* Under-Ink Layer A: 1:1 Micro-Grid & Tonal Blueprint */}
          <g data-k="blueprintLayer" transform="translate(0, 15.5)" opacity="0">
            <rect
              x="-6"
              y="-5"
              width="242"
              height="238"
              fill="none"
              stroke="var(--kinetic-bp-border)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <g stroke="var(--kinetic-bp-grid)" strokeWidth="1">
              {gridLines.map((ln, idx) => (
                <line
                  key={idx}
                  x1={ln.x1}
                  y1={ln.y1}
                  x2={ln.x2}
                  y2={ln.y2}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>

            <g data-k="bpSculptWrap">
              <circle
                data-k="bpLobeL"
                cx="82.61"
                cy="156.55"
                r="0"
                fill="var(--kinetic-bp-fill)"
              />
              <circle
                data-k="bpLobeR"
                cx="164.25"
                cy="129.93"
                r="0"
                fill="var(--kinetic-bp-fill)"
              />
              <path
                data-k="bpCapsulePath"
                d={DATA.capsuleOuter}
                fill="var(--kinetic-bp-fill)"
                opacity="0"
              />
            </g>
            <circle
              data-k="bpHoleL"
              cx="82.61"
              cy="156.55"
              r="0"
              fill="var(--kinetic-bg-stage)"
            />
            <circle
              data-k="bpHoleR"
              cx="164.25"
              cy="129.93"
              r="0"
              fill="var(--kinetic-bg-stage)"
            />
            <line
              data-k="bpSlashAxis"
              x1="134"
              y1="73"
              x2="218"
              y2="-10"
              stroke="var(--kinetic-bp-stroke)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset="100"
            />
            <path
              data-k="bpSlashPath"
              d={DATA.toneSlash}
              fill="var(--kinetic-bp-fill)"
              opacity="0"
            />
            <circle
              data-k="bpRingL"
              cx="82.61"
              cy="156.55"
              r="71.5"
              fill="none"
              stroke="var(--kinetic-bp-stroke)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset="100"
            />
            <circle
              data-k="bpRingR"
              cx="164.25"
              cy="129.93"
              r="62.5"
              fill="none"
              stroke="var(--kinetic-bp-stroke)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset="100"
            />
          </g>

          {/* Under-Ink Layer B: Minimalist Sight-Eye +7% Optical Lift Cue */}
          <g data-k="opticalCueLayer" opacity="0">
            <g transform="translate(0, 15.5)">
              <path
                d={DATA.capsuleOuter}
                fill="none"
                stroke="var(--kinetic-bp-ghost)"
                strokeWidth="1"
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={DATA.toneSlash}
                fill="none"
                stroke="var(--kinetic-bp-ghost)"
                strokeWidth="1"
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
              />
            </g>
            <g transform="translate(-54, 142)">
              <path
                d="M-11,0 Q0,-8.5 11,0 Q0,8.5 -11,0 Z"
                fill="none"
                stroke="var(--kinetic-ink-muted)"
                strokeOpacity="0.52"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
              />
              <circle
                cx="0"
                cy="0"
                r="3.0"
                fill="var(--kinetic-ink-muted)"
                fillOpacity="0.52"
              />
              <line
                x1="15"
                y1="-4"
                x2="44"
                y2="-15"
                stroke="var(--kinetic-bp-stroke)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="15"
                y1="4"
                x2="44"
                y2="15"
                stroke="var(--kinetic-bp-stroke)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </g>

          {/* Under-Ink Layer C: Pastel Clear-Space & Selection Bands */}
          <g data-k="specUnderlay" opacity="0">
            <line
              data-k="specTopHair"
              x1="-12"
              y1="59.3"
              x2="956"
              y2="59.3"
              stroke="var(--kinetic-spec-line)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <line
              data-k="specBotHair"
              x1="-12"
              y1="208.5"
              x2="956"
              y2="208.5"
              stroke="var(--kinetic-spec-line)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <rect
              x="228.5"
              y="59.3"
              width="59.5"
              height="149.2"
              fill="var(--kinetic-pastel-band)"
            />
            <rect
              data-k="specSelectionHighlight"
              x="610"
              y="54"
              width="0"
              height="160"
              rx="5"
              fill="var(--kinetic-pastel-select)"
              opacity="0"
            />
          </g>

          {/* Foreground Layer 0: 3-Dot Origin & Loop Closure */}
          <g>
            <g data-k="dot1Wrap">
              <circle
                data-k="originDot1"
                cx="0"
                cy="0"
                r="18.5"
                fill="var(--kinetic-ink-primary)"
              />
            </g>
            <g data-k="dot2Wrap">
              <circle
                data-k="originDot2"
                cx="0"
                cy="0"
                r="18.5"
                fill="var(--kinetic-ink-primary)"
              />
            </g>
          </g>

          {/* Foreground Ink Layer 1: Official Graphic Mark */}
          <g data-k="inkMarkGroup" transform="translate(0, 15.5)">
            <g data-k="inkCapsuleSplitWrap">
              <g clipPath={`url(#inkRadialClip-${slotId})`}>
                <path
                  data-k="inkCapsule"
                  d={DATA.capsuleOuter}
                  mask={`url(#inkViewportsMask-${slotId})`}
                  fill="var(--kinetic-ink-primary)"
                />
              </g>
              <circle
                data-k="splitLobeL"
                cx="82.61"
                cy="156.55"
                r="0"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
              <circle
                data-k="splitLobeR"
                cx="164.25"
                cy="129.93"
                r="0"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
            </g>
            <path data-k="liveToneSlash" fill="var(--kinetic-iris)" />
          </g>

          {/* Foreground Ink Layer 2: Root Mother-Brand Wordmark (米由 / MiYoo) */}
          <g>
            <g data-k="zhRootWrap">
              <path
                data-k="pathZhChar1"
                d={DATA.zhChar1}
                fillRule="nonzero"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
              <path
                data-k="pathZhChar2"
                d={DATA.zhChar2}
                fillRule="nonzero"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
            </g>
            <g data-k="enRootWrap" style={{display: 'none'}}>
              {DATA.enRootLetters.map((dStr, idx) => (
                <path
                  key={idx}
                  data-k={`pathEnL${idx}`}
                  d={dStr}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
              ))}
            </g>
          </g>

          {/* Foreground Ink Layer 3: Multi-Scenario Motion Spring Switcher */}
          <g>
            <g data-k="zhDrumGroup">
              <g>
                <path
                  data-k="zhColA0"
                  d={DATA.zhColA[0]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
                <path
                  data-k="zhColA1"
                  d={DATA.zhColA[1]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
                <path
                  data-k="zhColA2"
                  d={DATA.zhColA[2]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
                <path
                  data-k="zhColA3"
                  d={DATA.zhColA[0]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
              </g>
              <g>
                <path
                  data-k="zhColB0"
                  d={DATA.zhColB[0]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
                <path
                  data-k="zhColB1"
                  d={DATA.zhColB[1]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
                <path
                  data-k="zhColB2"
                  d={DATA.zhColB[2]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
                <path
                  data-k="zhColB3"
                  d={DATA.zhColB[0]}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
              </g>
              <g>
                <path
                  data-k="zhSys1"
                  d={DATA.zhSysChar1}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
                <path
                  data-k="zhSys2"
                  d={DATA.zhSysChar2}
                  fillRule="nonzero"
                  fill="var(--kinetic-ink-primary)"
                  opacity="0"
                />
              </g>
            </g>

            <g data-k="enDrumGroup" style={{display: 'none'}}>
              <path
                data-k="enSlot0"
                d={enSlot0D}
                fillRule="nonzero"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
              <path
                data-k="enSlot1"
                d={DATA.enHomeSlot}
                fillRule="nonzero"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
              <path
                data-k="enSlot2"
                d={DATA.enBrandSlots[1]}
                fillRule="nonzero"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
              <path
                data-k="enSlot3"
                d={DATA.enBrandSlots[2]}
                fillRule="nonzero"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
              <path
                data-k="enSlot4"
                d={enSlot0D}
                fillRule="nonzero"
                fill="var(--kinetic-ink-primary)"
                opacity="0"
              />
            </g>
          </g>

          {/* Minimalist Vertical Typing Cursor */}
          <line
            data-k="typingCursor"
            x1="286"
            y1="53"
            x2="286"
            y2="214"
            stroke="var(--kinetic-iris)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            opacity="0"
          />
        </g>
      </svg>

      <Theme theme={portalTheme} mode={isDark ? 'dark' : 'light'}>
        <div className="brand-video-controls">
          <IconButton
            variant="secondary"
            size="sm"
            onClick={handleTogglePlay}
            label={
              isPlaying
                ? isZh
                  ? '暂停演示'
                  : 'Pause'
                : isZh
                  ? '播放演示'
                  : 'Play'
            }
            icon={isPlaying ? <PauseGlyph /> : <PlayGlyph />}
          />

          <IconButton
            variant="secondary"
            size="sm"
            onClick={handleReplay}
            label={isZh ? '重播演示' : 'Replay'}
            icon={<ReplayGlyph />}
          />

          <IconButton
            variant="secondary"
            size="sm"
            onClick={handleToggleSound}
            label={
              soundOn ? (isZh ? '静音' : 'Mute') : isZh ? '开启声音' : 'Unmute'
            }
            icon={soundOn ? <VolumeOnGlyph /> : <VolumeMutedGlyph />}
          />
        </div>
      </Theme>
    </div>
  );
}
