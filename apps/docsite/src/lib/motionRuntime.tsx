// Copyright (c) MiYoo.

'use client';

/**
 * Velocity-preserving damped harmonic spring & scroll-timeline runtime with
 * a 1:1 `motion/react`-compatible surface (`motion.*`, `AnimatePresence`,
 * `useScroll`, `useTransform`, `useSpring`, `useMotionValue`, `useVelocity`,
 * `useAnimationFrame`, `useReducedMotion`).
 *
 * Drives transforms, opacity, blur filters, and SVG attributes directly on a
 * single shared `requestAnimationFrame` loop without React re-renders.
 */

import React, {
  createElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

export interface SpringOptions {
  type?: 'spring' | 'tween';
  stiffness?: number;
  damping?: number;
  mass?: number;
  restDelta?: number;
  restSpeed?: number;
  duration?: number;
  delay?: number;
  repeat?: number;
  ease?: string | readonly [number, number, number, number];
}

export type TransitionConfig = SpringOptions &
  Record<
    string,
    SpringOptions | number | string | readonly number[] | undefined
  >;

type FrameJob = (now: number, dt: number) => void;

class FrameScheduler {
  private jobs = new Set<FrameJob>();
  private rafId: number | null = null;
  private lastTime = 0;

  add(job: FrameJob): () => void {
    this.jobs.add(job);
    this.ensureLoop();
    return () => {
      this.jobs.delete(job);
      if (
        this.jobs.size === 0 &&
        this.rafId !== null &&
        typeof window !== 'undefined'
      ) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
        this.lastTime = 0;
      }
    };
  }

  private ensureLoop() {
    if (
      this.rafId !== null ||
      typeof window === 'undefined' ||
      this.jobs.size === 0
    ) {
      return;
    }
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.rafId = null;
    const rawDt = this.lastTime > 0 ? (now - this.lastTime) / 1000 : 1 / 60;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.lastTime = now;

    const snapshot = Array.from(this.jobs);
    for (const job of snapshot) {
      if (this.jobs.has(job)) {
        job(now, dt);
      }
    }
    this.ensureLoop();
  };
}

const scheduler = new FrameScheduler();

type ValueListener<T> = (latest: T) => void;

export class MotionValue<T = number> {
  private current: T;
  private prev: T;
  private lastTimestamp = 0;
  private velocity = 0;
  private listeners = new Set<ValueListener<T>>();

  constructor(initial: T) {
    this.current = initial;
    this.prev = initial;
  }

  get(): T {
    return this.current;
  }

  getPrevious(): T {
    return this.prev;
  }

  getVelocity(): number {
    return this.velocity;
  }

  set(next: T, updateVelocity = true): void {
    if (Object.is(next, this.current)) {
      return;
    }
    const now =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.prev = this.current;
    this.current = next;

    if (
      updateVelocity &&
      typeof next === 'number' &&
      typeof this.prev === 'number'
    ) {
      const dt = this.lastTimestamp > 0 ? (now - this.lastTimestamp) / 1000 : 0;
      if (dt > 0.0005 && dt < 0.25) {
        const instant = (next - this.prev) / dt;
        this.velocity = this.velocity * 0.35 + instant * 0.65;
      }
    } else if (!updateVelocity) {
      this.velocity = 0;
    }
    this.lastTimestamp = now;

    for (const listener of this.listeners) {
      listener(next);
    }
  }

  jump(next: T): void {
    this.set(next, false);
  }

  on(event: 'change', callback: ValueListener<T>): () => void {
    if (event !== 'change') {
      return () => {};
    }
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }
}

export function isMotionValue<T>(
  value: T | MotionValue<T> | undefined,
): value is MotionValue<T>;
export function isMotionValue(value: unknown): value is MotionValue<unknown>;
export function isMotionValue(value: unknown): value is MotionValue<unknown> {
  return value instanceof MotionValue;
}

export function useMotionValue<T>(initial: T): MotionValue<T> {
  const ref = useRef<MotionValue<T> | null>(null);
  if (ref.current === null) {
    ref.current = new MotionValue(initial);
  }
  return ref.current;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export function useAnimationFrame(
  callback: (time: number, delta: number) => void,
): void {
  const cbRef = useRef(callback);
  cbRef.current = callback;
  useEffect(() => {
    return scheduler.add((now, dt) => {
      cbRef.current(now, dt * 1000);
    });
  }, []);
}

export function useSpring(
  source: number | MotionValue<number>,
  config: SpringOptions = {},
): MotionValue<number> {
  const stiffness = config.stiffness ?? 220;
  const damping = config.damping ?? 26;
  const mass = config.mass ?? 1;
  const restDelta = config.restDelta ?? 0.0008;
  const restSpeed = config.restSpeed ?? 0.008;
  const reduced = useReducedMotion();

  const initialValue = isMotionValue(source) ? source.get() : source;
  const out = useMotionValue<number>(initialValue);
  const stateRef = useRef({
    target: initialValue,
    pos: initialValue,
    vel: 0,
    stopLoop: null as (() => void) | null,
  });

  const startLoop = useCallback(() => {
    const st = stateRef.current;
    if (reduced) {
      st.pos = st.target;
      st.vel = 0;
      out.jump(st.target);
      return;
    }
    if (st.stopLoop !== null) {
      return;
    }
    st.stopLoop = scheduler.add((_now, dt) => {
      // Sub-step integration keeps stiff springs unconditionally stable.
      const steps = dt > 0.02 ? 3 : 2;
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const displacement = st.pos - st.target;
        const accel = (-stiffness * displacement - damping * st.vel) / mass;
        st.vel += accel * h;
        st.pos += st.vel * h;
      }
      if (
        Math.abs(st.pos - st.target) <= restDelta &&
        Math.abs(st.vel) <= restSpeed
      ) {
        st.pos = st.target;
        st.vel = 0;
        out.set(st.target, false);
        if (st.stopLoop) {
          st.stopLoop();
          st.stopLoop = null;
        }
        return;
      }
      out.set(st.pos, true);
    });
  }, [damping, mass, out, reduced, restDelta, restSpeed, stiffness]);

  useEffect(() => {
    const st = stateRef.current;
    if (isMotionValue(source)) {
      st.target = source.get();
      startLoop();
      const unsub = source.on('change', next => {
        st.target = next;
        startLoop();
      });
      return () => {
        unsub();
        if (st.stopLoop) {
          st.stopLoop();
          st.stopLoop = null;
        }
      };
    }
    st.target = source;
    startLoop();
    return () => {
      if (st.stopLoop) {
        st.stopLoop();
        st.stopLoop = null;
      }
    };
  }, [source, startLoop]);

  return out;
}

export function useVelocity(source: MotionValue<number>): MotionValue<number> {
  const velocity = useMotionValue(0);
  useEffect(() => {
    let decayStop: (() => void) | null = null;
    const unsub = source.on('change', () => {
      velocity.set(source.getVelocity(), false);
      if (!decayStop) {
        decayStop = scheduler.add((_now, dt) => {
          const v = velocity.get() * Math.exp(-10 * dt);
          if (Math.abs(v) < 0.05) {
            velocity.jump(0);
            if (decayStop) {
              decayStop();
              decayStop = null;
            }
          } else {
            velocity.set(v, false);
          }
        });
      }
    });
    return () => {
      unsub();
      if (decayStop) {
        decayStop();
      }
    };
  }, [source, velocity]);
  return velocity;
}

export type ScrollOffsetEdge =
  | 'start start'
  | 'end start'
  | 'start end'
  | 'end end'
  | 'center center'
  | 'start center'
  | 'end center';

export interface UseScrollOptions {
  target?: RefObject<HTMLElement | null>;
  offset?: readonly [ScrollOffsetEdge, ScrollOffsetEdge];
}

function resolveEdgeRatio(token: string): number {
  if (token === 'start') {
    return 0;
  }
  if (token === 'center') {
    return 0.5;
  }
  return 1;
}

export function useScroll(options: UseScrollOptions = {}): {
  scrollY: MotionValue<number>;
  scrollYProgress: MotionValue<number>;
} {
  const scrollY = useMotionValue(0);
  const scrollYProgress = useMotionValue(0);
  const offsetStart = options.offset?.[0] ?? 'start start';
  const offsetEnd = options.offset?.[1] ?? 'end end';
  const targetRef = options.target;

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const compute = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      scrollY.set(y);
      const vh = window.innerHeight || 1;
      const el = targetRef?.current;

      if (!el) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - vh,
        );
        scrollYProgress.set(Math.min(1, Math.max(0, y / maxScroll)));
        return;
      }

      const rect = el.getBoundingClientRect();
      const elTop = rect.top + y;
      const elHeight = Math.max(1, rect.height);

      const [t0, v0] = offsetStart.split(' ');
      const [t1, v1] = offsetEnd.split(' ');
      const startScroll =
        elTop + elHeight * resolveEdgeRatio(t0) - vh * resolveEdgeRatio(v0);
      const endScroll =
        elTop + elHeight * resolveEdgeRatio(t1) - vh * resolveEdgeRatio(v1);
      const span = endScroll - startScroll;
      if (Math.abs(span) < 1) {
        scrollYProgress.set(0);
        return;
      }
      const raw = (y - startScroll) / span;
      scrollYProgress.set(Math.min(1, Math.max(0, raw)));
    };

    compute();
    window.addEventListener('scroll', compute, {passive: true});
    window.addEventListener('resize', compute, {passive: true});
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && targetRef?.current) {
      ro = new ResizeObserver(compute);
      ro.observe(targetRef.current);
    }
    return () => {
      window.removeEventListener('scroll', compute);
      window.removeEventListener('resize', compute);
      ro?.disconnect();
    };
  }, [offsetEnd, offsetStart, scrollY, scrollYProgress, targetRef]);

  return {scrollY, scrollYProgress};
}

function interpolateValue<O>(a: O, b: O, t: number): O {
  const clamped = Math.min(1, Math.max(0, t));
  if (typeof a === 'number' && typeof b === 'number') {
    return (a + (b - a) * clamped) as unknown as O;
  }
  if (typeof a === 'string' && typeof b === 'string') {
    const numsA = a.match(/-?\d+(?:\.\d+)?/g);
    const numsB = b.match(/-?\d+(?:\.\d+)?/g);
    if (numsA && numsB && numsA.length === numsB.length) {
      let idx = 0;
      const interpolated = a.replace(/-?\d+(?:\.\d+)?/g, () => {
        const va = parseFloat(numsA[idx]);
        const vb = parseFloat(numsB[idx]);
        idx++;
        const v = va + (vb - va) * clamped;
        return Number(v.toFixed(3)).toString();
      });
      return interpolated as unknown as O;
    }
    return (clamped < 0.5 ? a : b) as unknown as O;
  }
  return (clamped < 0.5 ? a : b) as unknown as O;
}

export function useTransform<I, O>(
  source: MotionValue<I>,
  inputOrMap: readonly number[] | ((value: I) => O),
  outputRange?: readonly O[],
): MotionValue<O> {
  const mapper = useCallback(
    (val: I): O => {
      if (typeof inputOrMap === 'function') {
        return inputOrMap(val);
      }
      const num = Number(val);
      const inputs = inputOrMap;
      const outputs = outputRange ?? [];
      if (outputs.length === 0) {
        return val as unknown as O;
      }
      if (num <= inputs[0]) {
        return outputs[0];
      }
      const last = inputs.length - 1;
      if (num >= inputs[last]) {
        return outputs[last];
      }
      for (let i = 0; i < last; i++) {
        if (num >= inputs[i] && num <= inputs[i + 1]) {
          const span = inputs[i + 1] - inputs[i];
          const localT = span === 0 ? 0 : (num - inputs[i]) / span;
          return interpolateValue(outputs[i], outputs[i + 1], localT);
        }
      }
      return outputs[last];
    },
    [inputOrMap, outputRange],
  );

  const out = useMotionValue<O>(mapper(source.get()));
  useEffect(() => {
    out.jump(mapper(source.get()));
    return source.on('change', next => {
      out.set(mapper(next), false);
    });
  }, [mapper, out, source]);

  return out;
}

// Shared layoutId FLIP bounding-box registry for buttery pill & tab glides.
const layoutRects = new Map<string, DOMRect>();

export type TargetValues = Record<
  string,
  number | string | readonly (number | string)[] | undefined
>;

export interface DragInfo {
  offset: {x: number; y: number};
  velocity: {x: number; y: number};
}

export interface MotionStyle extends Omit<
  CSSProperties,
  'scale' | 'rotate' | 'x' | 'y' | 'opacity' | 'filter'
> {
  x?: number | string | MotionValue<number> | MotionValue<string>;
  y?: number | string | MotionValue<number> | MotionValue<string>;
  scale?: number | MotionValue<number>;
  rotate?: number | MotionValue<number>;
  opacity?: number | MotionValue<number>;
  filter?: string | MotionValue<string>;
}

export interface MotionProps {
  initial?: TargetValues | false;
  animate?: TargetValues;
  exit?: TargetValues;
  whileInView?: TargetValues;
  whileHover?: TargetValues;
  whileTap?: TargetValues;
  viewport?: {once?: boolean; amount?: number; margin?: string};
  transition?: TransitionConfig;
  layoutId?: string;
  drag?: boolean | 'x' | 'y';
  dragConstraints?: {
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
  };
  dragElastic?: number;
  onDragStart?: (event: PointerEvent) => void;
  onDragEnd?: (event: PointerEvent, info: DragInfo) => void;
  style?: MotionStyle;
  children?: ReactNode;
  className?: string;
  [key: string]: unknown;
}

const SVG_TAGS = new Set([
  'svg',
  'g',
  'path',
  'ellipse',
  'circle',
  'rect',
  'line',
]);

const SVG_ATTR_PROPS = new Set(['cx', 'cy', 'rx', 'ry', 'r', 'fill', 'stroke']);

function buildTransformString(state: {
  x: number | string;
  y: number | string;
  scale: number;
  rotate: number;
  scaleY?: number;
}): string {
  const parts: string[] = [];
  const xStr =
    typeof state.x === 'number' ? `${state.x.toFixed(2)}px` : state.x;
  const yStr =
    typeof state.y === 'number' ? `${state.y.toFixed(2)}px` : state.y;
  if (xStr !== '0.00px' && xStr !== '0px' && xStr !== '0') {
    parts.push(`translateX(${xStr})`);
  }
  if (yStr !== '0.00px' && yStr !== '0px' && yStr !== '0') {
    parts.push(`translateY(${yStr})`);
  }
  if (Math.abs(state.scale - 1) > 0.0005) {
    parts.push(`scale(${state.scale.toFixed(4)})`);
  }
  if (state.scaleY !== undefined && Math.abs(state.scaleY - 1) > 0.0005) {
    parts.push(`scaleY(${state.scaleY.toFixed(4)})`);
  }
  if (Math.abs(state.rotate) > 0.005) {
    parts.push(`rotate(${state.rotate.toFixed(2)}deg)`);
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

function normalizeFilter(filterVal: string | undefined): string {
  if (!filterVal) {
    return 'none';
  }
  const blurMatch = /^blur\((-?\d+(?:\.\d+)?)px\)$/.exec(filterVal.trim());
  if (blurMatch && parseFloat(blurMatch[1]) < 0.14) {
    return 'none';
  }
  return filterVal;
}

function firstKeyframe(
  v: number | string | readonly (number | string)[] | undefined,
): number | string | undefined {
  if (Array.isArray(v)) {
    return v[0];
  }
  return v as number | string | undefined;
}

function createMotionComponent(tag: string) {
  const isSvg = SVG_TAGS.has(tag);

  const Component = function MotionElement(allProps: MotionProps) {
    const {
      initial,
      animate,
      exit: _exit,
      whileInView,
      whileHover,
      whileTap,
      viewport,
      transition,
      layoutId,
      drag,
      dragConstraints,
      dragElastic = 0.24,
      onDragStart,
      onDragEnd,
      style,
      children,
      ref: externalRef,
      ...domProps
    } = allProps;

    const reduced = useReducedMotion();
    const internalRef = useRef<HTMLElement | SVGElement | null>(null);
    const [inView, setInView] = useState(!whileInView);
    const [hovered, setHovered] = useState(false);
    const [tapped, setTapped] = useState(false);

    const setRefs = useCallback(
      (node: HTMLElement | SVGElement | null) => {
        internalRef.current = node;
        if (typeof externalRef === 'function') {
          externalRef(node);
        } else if (externalRef && typeof externalRef === 'object') {
          (externalRef as {current: unknown}).current = node;
        }
      },
      [externalRef],
    );

    // Viewport observer for whileInView reveals.
    useEffect(() => {
      if (!whileInView) {
        return;
      }
      if (reduced || typeof IntersectionObserver === 'undefined') {
        setInView(true);
        return;
      }
      const el = internalRef.current;
      if (!el) {
        return;
      }
      const io = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setInView(true);
              if (viewport?.once !== false) {
                io.disconnect();
              }
            } else if (viewport?.once === false) {
              setInView(false);
            }
          }
        },
        {
          threshold: viewport?.amount ?? 0.16,
          rootMargin: viewport?.margin ?? '0px 0px -40px 0px',
        },
      );
      io.observe(el);
      return () => io.disconnect();
    }, [
      reduced,
      viewport?.amount,
      viewport?.margin,
      viewport?.once,
      whileInView,
    ]);

    // Shared layoutId FLIP spring glide.
    useLayoutEffect(() => {
      if (!layoutId || reduced || typeof window === 'undefined') {
        return;
      }
      const el = internalRef.current as HTMLElement | null;
      if (!el) {
        return;
      }
      const nextRect = el.getBoundingClientRect();
      const prevRect = layoutRects.get(layoutId);
      layoutRects.set(layoutId, nextRect);

      if (
        prevRect &&
        (Math.abs(prevRect.left - nextRect.left) > 0.5 ||
          Math.abs(prevRect.top - nextRect.top) > 0.5 ||
          Math.abs(prevRect.width - nextRect.width) > 0.5)
      ) {
        const dx = prevRect.left - nextRect.left;
        const dy = prevRect.top - nextRect.top;
        const sx = nextRect.width > 0 ? prevRect.width / nextRect.width : 1;
        el.animate(
          [
            {
              transform: `translate(${dx}px, ${dy}px) scaleX(${sx})`,
            },
            {transform: 'translate(0px, 0px) scaleX(1)'},
          ],
          {
            duration: 340,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          },
        );
      }
      return () => {
        if (internalRef.current) {
          layoutRects.set(
            layoutId,
            internalRef.current.getBoundingClientRect(),
          );
        }
      };
    }, [layoutId, reduced]);

    // Bind reactive MotionValues inside `style` directly to DOM without React re-render.
    useEffect(() => {
      const el = internalRef.current as HTMLElement | null;
      if (!el || !style) {
        return;
      }
      const mvTransform = {
        x: 0 as number | string,
        y: 0 as number | string,
        scale: 1,
        rotate: 0,
      };
      let hasTransformMv = false;
      const unsubs: Array<() => void> = [];

      const syncTransform = () => {
        el.style.transform = buildTransformString(mvTransform);
      };

      if (style.x instanceof MotionValue) {
        const xMv = style.x as MotionValue<number | string>;
        hasTransformMv = true;
        mvTransform.x = xMv.get();
        unsubs.push(
          xMv.on('change', v => {
            mvTransform.x = v;
            syncTransform();
          }),
        );
      }
      if (style.y instanceof MotionValue) {
        const yMv = style.y as MotionValue<number | string>;
        hasTransformMv = true;
        mvTransform.y = yMv.get();
        unsubs.push(
          yMv.on('change', v => {
            mvTransform.y = v;
            syncTransform();
          }),
        );
      }
      if (isMotionValue(style.scale)) {
        hasTransformMv = true;
        mvTransform.scale = style.scale.get();
        unsubs.push(
          style.scale.on('change', v => {
            mvTransform.scale = v;
            syncTransform();
          }),
        );
      }
      if (isMotionValue(style.rotate)) {
        hasTransformMv = true;
        mvTransform.rotate = style.rotate.get();
        unsubs.push(
          style.rotate.on('change', v => {
            mvTransform.rotate = v;
            syncTransform();
          }),
        );
      }
      if (hasTransformMv) {
        syncTransform();
      }

      if (isMotionValue(style.opacity)) {
        el.style.opacity = String(style.opacity.get());
        unsubs.push(
          style.opacity.on('change', v => {
            el.style.opacity = String(v);
          }),
        );
      }

      if (isMotionValue(style.filter)) {
        el.style.filter = reduced
          ? 'none'
          : normalizeFilter(style.filter.get());
        unsubs.push(
          style.filter.on('change', v => {
            el.style.filter = reduced ? 'none' : normalizeFilter(v);
          }),
        );
      }

      return () => {
        for (const u of unsubs) {
          u();
        }
      };
    }, [reduced, style]);

    // Active target resolution (`initial` -> `animate` / `whileInView` + `whileHover` / `whileTap`).
    const activeTarget = useMemo<TargetValues | undefined>(() => {
      const base: TargetValues = {};
      if (whileInView) {
        const src = inView
          ? whileInView
          : initial !== false && initial
            ? initial
            : {};
        Object.assign(base, src);
      } else if (animate) {
        Object.assign(base, animate);
      }
      if (hovered && whileHover && !reduced) {
        Object.assign(base, whileHover);
      }
      if (tapped && whileTap && !reduced) {
        Object.assign(base, whileTap);
      }
      return Object.keys(base).length > 0 ? base : undefined;
    }, [
      animate,
      hovered,
      inView,
      initial,
      reduced,
      tapped,
      whileHover,
      whileTap,
      whileInView,
    ]);

    const hasMountedRef = useRef(false);

    // Apply declarative target transitions (spring physics / WAAPI loop keyframes / SVG pathLength).
    useEffect(() => {
      const el = internalRef.current;
      if (!el || !activeTarget) {
        hasMountedRef.current = true;
        return;
      }

      const isZeroDuration =
        reduced ||
        (transition?.duration === 0 && transition?.type !== 'spring');
      const delayMs = isZeroDuration ? 0 : (transition?.delay ?? 0) * 1000;
      const stiffness = transition?.stiffness ?? 240;
      const damping = transition?.damping ?? 26;
      const mass = transition?.mass ?? 0.95;
      const approxDurationMs = isZeroDuration
        ? 0
        : transition?.duration !== undefined
          ? transition.duration * 1000
          : Math.round(
              Math.min(
                720,
                Math.max(
                  240,
                  2 * Math.PI * Math.sqrt(mass / stiffness) * 1000 * 1.65 +
                    (300 / Math.max(10, damping)) * 8,
                ),
              ),
            );

      const easing =
        Array.isArray(transition?.ease) && transition.ease.length === 4
          ? `cubic-bezier(${transition.ease.join(',')})`
          : 'cubic-bezier(0.22, 1, 0.36, 1)';

      // Handle SVG attributes & pathLength stroke-draw directly.
      if (isSvg) {
        for (const [k, rawVal] of Object.entries(activeTarget)) {
          const val = firstKeyframe(rawVal);
          if (val === undefined) {
            continue;
          }
          if (SVG_ATTR_PROPS.has(k)) {
            el.setAttribute(k, String(val));
          }
          if (
            k === 'pathLength' &&
            typeof (el as SVGGeometryElement).getTotalLength === 'function'
          ) {
            try {
              const total = (el as SVGGeometryElement).getTotalLength();
              const htmlSvg = el as SVGElement;
              htmlSvg.style.strokeDasharray = `${total}`;
              const targetOffset = total * (1 - Number(val));
              if (
                !hasMountedRef.current &&
                initial &&
                typeof initial === 'object' &&
                initial.pathLength !== undefined &&
                !isZeroDuration
              ) {
                const initOffset = total * (1 - Number(initial.pathLength));
                htmlSvg.style.strokeDashoffset = `${initOffset}`;
                htmlSvg.style.transition = `stroke-dashoffset ${approxDurationMs}ms ${easing} ${delayMs}ms, opacity ${approxDurationMs}ms ${easing} ${delayMs}ms`;
                requestAnimationFrame(() => {
                  htmlSvg.style.strokeDashoffset = `${targetOffset}`;
                });
              } else {
                htmlSvg.style.strokeDashoffset = `${targetOffset}`;
              }
            } catch {
              // Non-geometry SVG fallback in JSDOM tests.
            }
          }
        }
      }

      const htmlEl = el as HTMLElement;
      const x = firstKeyframe(activeTarget.x) ?? 0;
      const y = firstKeyframe(activeTarget.y) ?? 0;
      const scale = Number(firstKeyframe(activeTarget.scale) ?? 1);
      const rotate = Number(firstKeyframe(activeTarget.rotate) ?? 0);

      // Apply initial frame on first mount when `initial` is provided.
      if (
        !hasMountedRef.current &&
        initial &&
        typeof initial === 'object' &&
        !whileInView &&
        !isZeroDuration
      ) {
        const ix = firstKeyframe(initial.x) ?? 0;
        const iy = firstKeyframe(initial.y) ?? 0;
        const iscale = Number(firstKeyframe(initial.scale) ?? 1);
        const irot = Number(firstKeyframe(initial.rotate) ?? 0);
        htmlEl.style.transform = buildTransformString({
          x: ix,
          y: iy,
          scale: iscale,
          rotate: irot,
        });
        if (initial.opacity !== undefined) {
          htmlEl.style.opacity = String(firstKeyframe(initial.opacity));
        }
        if (initial.filter !== undefined) {
          htmlEl.style.filter = String(firstKeyframe(initial.filter));
        }
        // Force style commit before scheduling spring transition target.
        void htmlEl.getBoundingClientRect();
      }

      hasMountedRef.current = true;

      const transitionProps = [
        `transform ${approxDurationMs}ms ${easing} ${delayMs}ms`,
        `opacity ${approxDurationMs}ms ${easing} ${delayMs}ms`,
        `filter ${approxDurationMs}ms ${easing} ${delayMs}ms`,
        `fill ${approxDurationMs}ms ease`,
      ];
      htmlEl.style.transition = isZeroDuration
        ? 'none'
        : transitionProps.join(', ');

      const hasMvTransform =
        style &&
        (isMotionValue(style.x) ||
          isMotionValue(style.y) ||
          isMotionValue(style.scale) ||
          isMotionValue(style.rotate));

      if (!hasMvTransform) {
        htmlEl.style.transform = buildTransformString({x, y, scale, rotate});
      }
      if (
        activeTarget.opacity !== undefined &&
        !(style && isMotionValue(style.opacity))
      ) {
        htmlEl.style.opacity = String(firstKeyframe(activeTarget.opacity));
      }
      if (
        activeTarget.filter !== undefined &&
        !(style && isMotionValue(style.filter))
      ) {
        const targetFilter = reduced
          ? 'none'
          : normalizeFilter(String(firstKeyframe(activeTarget.filter)));
        htmlEl.style.filter = targetFilter;
      }
      if (activeTarget.fill !== undefined && !isSvg) {
        htmlEl.style.backgroundColor = String(firstKeyframe(activeTarget.fill));
      }

      // Optional ambient keyframe arrays (e.g. thinking/speaking gentle pulse when explicitly enabled).
      const animations: Animation[] = [];
      if (!isZeroDuration && typeof el.animate === 'function') {
        if (Array.isArray(activeTarget.y) && activeTarget.y.length > 1) {
          const yCfg =
            (transition?.y as SpringOptions | undefined) ?? transition;
          const dur = (yCfg?.duration ?? 2.0) * 1000;
          animations.push(
            el.animate(
              activeTarget.y.map(yv => ({
                transform: buildTransformString({
                  x,
                  y: Number(yv),
                  scale,
                  rotate,
                }),
              })),
              {
                duration: dur,
                iterations: Infinity,
                easing: 'ease-in-out',
              },
            ),
          );
        }
        if (
          Array.isArray(activeTarget.opacity) &&
          activeTarget.opacity.length > 1
        ) {
          const dur = (transition?.duration ?? 1.8) * 1000;
          const delayLoop = (transition?.delay ?? 0) * 1000;
          animations.push(
            el.animate(
              activeTarget.opacity.map(ov => ({opacity: Number(ov)})),
              {
                duration: dur,
                delay: delayLoop,
                iterations: Infinity,
                easing: 'ease-in-out',
              },
            ),
          );
        }
      }

      let filterCleanupTimer: ReturnType<typeof setTimeout> | null = null;
      if (
        !isZeroDuration &&
        activeTarget.filter &&
        normalizeFilter(String(firstKeyframe(activeTarget.filter))) === 'none'
      ) {
        filterCleanupTimer = setTimeout(
          () => {
            if (internalRef.current) {
              (internalRef.current as HTMLElement).style.filter = 'none';
            }
          },
          approxDurationMs + delayMs + 40,
        );
      }

      return () => {
        for (const anim of animations) {
          anim.cancel();
        }
        if (filterCleanupTimer) {
          clearTimeout(filterCleanupTimer);
        }
      };
    }, [activeTarget, initial, isSvg, reduced, style, transition, whileInView]);

    // Momentum pointer drag (`drag="x"` / `drag={true}`) with rubber-band constraints & spring snapback.
    useEffect(() => {
      if (!drag) {
        return;
      }
      const el = internalRef.current as HTMLElement | null;
      if (!el) {
        return;
      }

      let activePointer: number | null = null;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastY = 0;
      let lastT = 0;
      let vx = 0;
      let vy = 0;
      let offsetX = 0;
      let offsetY = 0;
      let lockedAxis: 'x' | 'y' | null = null;

      const applyRubberBand = (raw: number, min?: number, max?: number) => {
        if (min !== undefined && raw < min) {
          return min + (raw - min) * dragElastic;
        }
        if (max !== undefined && raw > max) {
          return max + (raw - max) * dragElastic;
        }
        return raw;
      };

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === 'mouse') {
          return;
        }
        activePointer = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = performance.now();
        vx = 0;
        vy = 0;
        offsetX = 0;
        offsetY = 0;
        lockedAxis = null;
        el.style.transition = 'none';
        onDragStart?.(e);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerId !== activePointer) {
          return;
        }
        const rawDx = e.clientX - startX;
        const rawDy = e.clientY - startY;

        if (lockedAxis === null) {
          if (Math.abs(rawDx) < 5 && Math.abs(rawDy) < 5) {
            return;
          }
          if (drag === 'x' && Math.abs(rawDy) > Math.abs(rawDx) * 1.15) {
            // Yield cleanly to native vertical page touch scroll!
            activePointer = null;
            return;
          }
          lockedAxis = Math.abs(rawDx) >= Math.abs(rawDy) ? 'x' : 'y';
          try {
            el.setPointerCapture(e.pointerId);
          } catch {
            // Ignore synthetic test events without pointer capture.
          }
        }

        const now = performance.now();
        const dt = Math.max(0.001, (now - lastT) / 1000);
        vx = vx * 0.35 + ((e.clientX - lastX) / dt) * 0.65;
        vy = vy * 0.35 + ((e.clientY - lastY) / dt) * 0.65;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;

        offsetX =
          drag === 'y'
            ? 0
            : applyRubberBand(
                rawDx,
                dragConstraints?.left,
                dragConstraints?.right,
              );
        offsetY =
          drag === 'x'
            ? 0
            : applyRubberBand(
                rawDy,
                dragConstraints?.top,
                dragConstraints?.bottom,
              );

        el.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
      };

      const finishPointer = (e: PointerEvent) => {
        if (e.pointerId !== activePointer) {
          return;
        }
        activePointer = null;
        try {
          if (el.hasPointerCapture(e.pointerId)) {
            el.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore.
        }
        el.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = 'translate3d(0px, 0px, 0)';
        if (lockedAxis !== null) {
          onDragEnd?.(e, {
            offset: {x: e.clientX - startX, y: e.clientY - startY},
            velocity: {x: vx, y: vy},
          });
        }
      };

      el.addEventListener('pointerdown', onPointerDown);
      el.addEventListener('pointermove', onPointerMove);
      el.addEventListener('pointerup', finishPointer);
      el.addEventListener('pointercancel', finishPointer);

      return () => {
        el.removeEventListener('pointerdown', onPointerDown);
        el.removeEventListener('pointermove', onPointerMove);
        el.removeEventListener('pointerup', finishPointer);
        el.removeEventListener('pointercancel', finishPointer);
      };
    }, [drag, dragConstraints, dragElastic, onDragEnd, onDragStart]);

    // Extract static CSS properties for SSR first paint (zero flash).
    const plainStyle: CSSProperties = {};
    if (style) {
      for (const [k, v] of Object.entries(style)) {
        if (k === 'x' || k === 'y' || k === 'scale' || k === 'rotate') {
          continue;
        }
        if (!isMotionValue(v)) {
          (plainStyle as Record<string, unknown>)[k] = v;
        }
      }
      const sx =
        style.x !== undefined && !(style.x instanceof MotionValue)
          ? style.x
          : 0;
      const sy =
        style.y !== undefined && !(style.y instanceof MotionValue)
          ? style.y
          : 0;
      const sc = typeof style.scale === 'number' ? style.scale : 1;
      const sr = typeof style.rotate === 'number' ? style.rotate : 0;
      if (sx !== 0 || sy !== 0 || sc !== 1 || sr !== 0) {
        plainStyle.transform = buildTransformString({
          x: sx,
          y: sy,
          scale: sc,
          rotate: sr,
        });
      }
    }
    if (drag === 'x') {
      plainStyle.touchAction = 'pan-y';
      plainStyle.userSelect = 'none';
    } else if (drag) {
      plainStyle.touchAction = 'none';
      plainStyle.userSelect = 'none';
    }

    // Seed initial SVG attributes on SSR so server HTML matches first hydration frame.
    const extraSvgAttrs: Record<string, unknown> = {};
    if (isSvg && animate) {
      for (const [k, v] of Object.entries(animate)) {
        const fv = firstKeyframe(v);
        if (
          fv !== undefined &&
          SVG_ATTR_PROPS.has(k) &&
          domProps[k] === undefined
        ) {
          extraSvgAttrs[k] = fv;
        }
      }
    }

    const hoverHandlers =
      whileHover || whileTap
        ? {
            onPointerEnter: (e: React.PointerEvent) => {
              setHovered(true);
              if (typeof domProps.onPointerEnter === 'function') {
                (domProps.onPointerEnter as (ev: React.PointerEvent) => void)(
                  e,
                );
              }
            },
            onPointerLeave: (e: React.PointerEvent) => {
              setHovered(false);
              setTapped(false);
              if (typeof domProps.onPointerLeave === 'function') {
                (domProps.onPointerLeave as (ev: React.PointerEvent) => void)(
                  e,
                );
              }
            },
            onPointerDown: (e: React.PointerEvent) => {
              if (whileTap) {
                setTapped(true);
              }
              if (typeof domProps.onPointerDown === 'function') {
                (domProps.onPointerDown as (ev: React.PointerEvent) => void)(e);
              }
            },
            onPointerUp: (e: React.PointerEvent) => {
              if (whileTap) {
                setTapped(false);
              }
              if (typeof domProps.onPointerUp === 'function') {
                (domProps.onPointerUp as (ev: React.PointerEvent) => void)(e);
              }
            },
          }
        : {};

    return createElement(
      tag,
      {
        ...domProps,
        ...extraSvgAttrs,
        ...hoverHandlers,
        ref: setRefs,
        style: Object.keys(plainStyle).length > 0 ? plainStyle : undefined,
      },
      children,
    );
  };

  Component.displayName = `motion.${tag}`;
  return Component;
}

export const motion = {
  div: createMotionComponent('div'),
  section: createMotionComponent('section'),
  article: createMotionComponent('article'),
  header: createMotionComponent('header'),
  nav: createMotionComponent('nav'),
  span: createMotionComponent('span'),
  p: createMotionComponent('p'),
  h1: createMotionComponent('h1'),
  h2: createMotionComponent('h2'),
  h3: createMotionComponent('h3'),
  button: createMotionComponent('button'),
  a: createMotionComponent('a'),
  ul: createMotionComponent('ul'),
  li: createMotionComponent('li'),
  svg: createMotionComponent('svg'),
  g: createMotionComponent('g'),
  path: createMotionComponent('path'),
  ellipse: createMotionComponent('ellipse'),
  circle: createMotionComponent('circle'),
  rect: createMotionComponent('rect'),
  line: createMotionComponent('line'),
};

export function AnimatePresence({
  children,
}: {
  children: ReactNode;
  mode?: 'sync' | 'wait' | 'popLayout';
  initial?: boolean;
}) {
  return <>{children}</>;
}

/**
 * Signature Softfocus two-tone word-by-word / phrase-by-phrase blur-to-sharp reveal.
 * Splits CJK cleanly by semantic segments and Latin by words, lifting from
 * `blur(11px) + translateY(14px)` to crisp focus (`filter: none`).
 */
export function BlurRevealText({
  lead,
  emphasis,
  className,
  emphasisClassName,
  delay = 0.04,
}: {
  lead: string;
  emphasis?: string;
  className?: string;
  emphasisClassName?: string;
  delay?: number;
}) {
  const segment = (text: string): string[] => {
    const trimmed = text.trim();
    if (!trimmed) {
      return [];
    }
    if (trimmed.includes(' ')) {
      return trimmed
        .split(/\s+/)
        .map((w, idx, arr) => (idx < arr.length - 1 ? `${w}\u00A0` : w));
    }
    // Segment CJK smoothly into 2-character natural cadence units.
    const out: string[] = [];
    const chars = Array.from(trimmed);
    for (let i = 0; i < chars.length; i += 2) {
      out.push(chars.slice(i, i + 2).join(''));
    }
    return out;
  };

  const leadTokens = useMemo(() => segment(lead), [lead]);
  const emphasisTokens = useMemo(
    () => (emphasis ? segment(emphasis) : []),
    [emphasis],
  );

  return (
    <span className={className}>
      {leadTokens.map((token, idx) => (
        <motion.span
          key={`l-${idx}-${token}`}
          initial={{opacity: 0, y: 14, filter: 'blur(11px)'}}
          whileInView={{opacity: 1, y: 0, filter: 'blur(0px)'}}
          viewport={{once: true, amount: 0.2}}
          transition={{
            duration: 0.62,
            delay: delay + idx * 0.045,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            display: 'inline-block',
            willChange: 'transform, opacity, filter',
          }}>
          {token}
        </motion.span>
      ))}
      {leadTokens.length > 0 && emphasisTokens.length > 0 && lead.includes(' ')
        ? '\u00A0'
        : null}
      {emphasisTokens.map((token, idx) => (
        <motion.span
          key={`e-${idx}-${token}`}
          className={emphasisClassName}
          initial={{opacity: 0, y: 14, filter: 'blur(11px)'}}
          whileInView={{opacity: 1, y: 0, filter: 'blur(0px)'}}
          viewport={{once: true, amount: 0.2}}
          transition={{
            duration: 0.66,
            delay: delay + (leadTokens.length + idx) * 0.045,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            display: 'inline-block',
            willChange: 'transform, opacity, filter',
          }}>
          {token}
        </motion.span>
      ))}
    </span>
  );
}
