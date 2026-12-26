// Copyright (c) MiYoo.

'use client';

import {
  AnimatePresence,
  motion,
  useReducedMotionConfig,
  type Transition,
} from 'motion/react';
import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {FloatingPortal} from '../FloatingPortal.js';
import {
  reducedMotionTransition,
  resolveMiYooTransition,
  springMorph,
} from './tokens.js';
import {useIsomorphicLayoutEffect} from './useIsomorphicLayoutEffect.js';

export type MorphAnchor =
  'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';

export type MorphExpandDirection =
  'auto' | 'right-down' | 'right-up' | 'left-down' | 'left-up';

export interface MorphStateConfig {
  /** Target outer border-radius in px or CSS length (e.g. 9999, 16, '12px'). */
  borderRadius?: number | string;
  /** Target surface width (optional when content dictates width). */
  width?: number | string;
  /** Target surface height (optional when content dictates height). */
  height?: number | string;
  /** Target elevation shadow string (optional). */
  boxShadow?: string;
  /** Extra CSS properties for this state. Do not animate backdrop-filter blur radius. */
  style?: CSSProperties;
  /** Extra class name applied in this state. */
  className?: string;
}

export interface MorphSurfaceProps<S extends string = string> {
  /** Active state key. Changing it smoothly morphs the single outer shell. */
  state: S;
  /** Optional per-state visual configuration (radius, shadow, dimensions). */
  states?: Partial<Record<S, MorphStateConfig>>;
  /** Pinned anchor corner of the shell. Defaults to `'bottom-left'`. */
  anchor?: MorphAnchor;
  /** Expansion direction relative to the anchor. `'auto'` flips when viewport space is tight. */
  expandDirection?: MorphExpandDirection;
  /** Spring transition for the outer shell. Defaults to `springMorph`. */
  transition?: Transition;
  /** Optional constant CSS backdrop-filter kept fixed throughout morphing. */
  backdropFilter?: string;
  /** Fallback viewport padding (px) used for auto-flip collision checks. */
  viewportPadding?: number;
  /**
   * Optional portal mount target (e.g. `document.body` or a stable overlay
   * root) so the morphing surface escapes ancestor `overflow: hidden` or
   * `transform` clipping contexts.
   */
  portalContainer?: Element | DocumentFragment | null;
  /** Rendered surface content for the active state. */
  children: ReactNode | ((state: S) => ReactNode);
  /** Unique layout group key for nested layout projection isolation. */
  layoutId?: string;
  /** Additional CSS class name on the outer morphing shell. */
  className?: string;
  /** Additional inline styles on the outer morphing shell. */
  style?: CSSProperties;
  /** Accessible role for the outer container. */
  role?: string;
  /** Accessible label for the outer container. */
  'aria-label'?: string;
  /** Optional test/data attribute hook. */
  'data-testid'?: string;
}

const ORIGIN_MAP: Record<MorphExpandDirection, string> = {
  auto: '0% 100%',
  'right-down': '0% 0%',
  'right-up': '0% 100%',
  'left-down': '100% 0%',
  'left-up': '100% 100%',
};

const ANCHOR_DIRECTION: Record<
  MorphAnchor,
  Exclude<MorphExpandDirection, 'auto'>
> = {
  'top-left': 'right-down',
  'top-right': 'left-down',
  'bottom-left': 'right-up',
  'bottom-right': 'left-up',
  center: 'right-down',
};

function toPx(value: number | string | undefined): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/**
 * Clamp oversized pill radii (e.g. 9999) to half of the numeric target height
 * so border-radius interpolates smoothly without mid-morph ballooning.
 */
function resolveBorderRadius(
  radius: number | string | undefined,
  height: number | string | undefined,
): number | string | undefined {
  if (radius === undefined) {
    return undefined;
  }
  const radiusPx = toPx(radius);
  const heightPx = toPx(height);
  if (
    radiusPx !== null &&
    radiusPx >= 999 &&
    heightPx !== null &&
    heightPx > 0
  ) {
    return Math.round(heightPx / 2);
  }
  return radius;
}

function getPinnedPositionStyle(
  anchor: MorphAnchor,
  resolvedDirection: Exclude<MorphExpandDirection, 'auto'>,
): CSSProperties {
  if (anchor === 'center') {
    return {transformOrigin: '50% 50%'};
  }
  return {
    transformOrigin: ORIGIN_MAP[resolvedDirection],
  };
}

/**
 * Single-container polymorphic surface that smoothly morphs size, corner
 * radius, and elevation across 2–3+ states while keeping concentric
 * `overflow: hidden` clipping and unstretched inner content.
 */
export function MorphSurface<S extends string = string>({
  state,
  states,
  anchor = 'bottom-left',
  expandDirection = 'auto',
  transition = springMorph,
  backdropFilter,
  viewportPadding = 16,
  portalContainer,
  children,
  layoutId,
  className,
  style,
  role,
  'aria-label': ariaLabel,
  'data-testid': dataTestId,
}: MorphSurfaceProps<S>) {
  const shellRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotionConfig());
  const [flippedDirection, setFlippedDirection] = useState<
    Exclude<MorphExpandDirection, 'auto'>
  >(expandDirection === 'auto' ? ANCHOR_DIRECTION[anchor] : expandDirection);

  const activeConfig = states?.[state];

  useIsomorphicLayoutEffect(() => {
    if (expandDirection !== 'auto') {
      setFlippedDirection(expandDirection);
      return;
    }

    const base = ANCHOR_DIRECTION[anchor];
    const element = shellRef.current;
    if (!element || typeof window === 'undefined') {
      setFlippedDirection(base);
      return;
    }

    const rect = element.getBoundingClientRect();
    const expectedWidth =
      toPx(activeConfig?.width) ?? Math.max(rect.width, 280);
    const expectedHeight =
      toPx(activeConfig?.height) ?? Math.max(rect.height, 220);

    const spaceRight = window.innerWidth - rect.left - viewportPadding;
    const spaceLeft = rect.right - viewportPadding;
    const spaceBelow = window.innerHeight - rect.top - viewportPadding;
    const spaceAbove = rect.bottom - viewportPadding;

    let horizontal: 'right' | 'left' = base.startsWith('left')
      ? 'left'
      : 'right';
    let vertical: 'up' | 'down' = base.endsWith('up') ? 'up' : 'down';

    if (
      horizontal === 'right' &&
      spaceRight < expectedWidth &&
      spaceLeft > spaceRight
    ) {
      horizontal = 'left';
    } else if (
      horizontal === 'left' &&
      spaceLeft < expectedWidth &&
      spaceRight > spaceLeft
    ) {
      horizontal = 'right';
    }

    if (
      vertical === 'up' &&
      spaceAbove < expectedHeight &&
      spaceBelow > spaceAbove
    ) {
      vertical = 'down';
    } else if (
      vertical === 'down' &&
      spaceBelow < expectedHeight &&
      spaceAbove > spaceBelow
    ) {
      vertical = 'up';
    }

    setFlippedDirection(
      `${horizontal}-${vertical}` as Exclude<MorphExpandDirection, 'auto'>,
    );
  }, [
    anchor,
    expandDirection,
    activeConfig?.width,
    activeConfig?.height,
    viewportPadding,
  ]);

  const effectiveTransition = useMemo(
    () => resolveMiYooTransition(transition, prefersReducedMotion),
    [transition, prefersReducedMotion],
  );

  const contentTransition = useMemo(
    () =>
      prefersReducedMotion
        ? reducedMotionTransition
        : {duration: 0.14, delay: 0.035, ease: [0.22, 1, 0.36, 1] as const},
    [prefersReducedMotion],
  );

  const contentExitTransition = useMemo(
    () =>
      prefersReducedMotion
        ? reducedMotionTransition
        : {duration: 0.07, ease: 'easeOut' as const},
    [prefersReducedMotion],
  );

  const outerStyle: CSSProperties = {
    overflow: 'hidden',
    position: 'relative',
    boxSizing: 'border-box',
    maxWidth: 'min(100%, calc(100vw - 32px))',
    opacity: 1,
    ...(activeConfig?.width !== undefined ? {width: activeConfig.width} : {}),
    ...(activeConfig?.height !== undefined
      ? {height: activeConfig.height}
      : {}),
    ...(backdropFilter
      ? {
          backdropFilter,
          WebkitBackdropFilter: backdropFilter,
        }
      : {}),
    ...getPinnedPositionStyle(anchor, flippedDirection),
    ...activeConfig?.style,
    ...style,
  };

  const mergedClassName =
    [className, activeConfig?.className].filter(Boolean).join(' ') || undefined;

  const animateProps = {
    borderRadius: resolveBorderRadius(
      activeConfig?.borderRadius,
      activeConfig?.height,
    ),
    boxShadow: activeConfig?.boxShadow ?? undefined,
  };

  const content = typeof children === 'function' ? children(state) : children;

  const surface = (
    <motion.div
      ref={shellRef}
      layout={!prefersReducedMotion}
      layoutId={layoutId}
      role={role}
      aria-label={ariaLabel}
      data-testid={dataTestId}
      data-morph-state={state}
      data-morph-anchor={anchor}
      data-morph-direction={flippedDirection}
      className={mergedClassName}
      initial={false}
      animate={animateProps}
      transition={effectiveTransition}
      style={outerStyle}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={state}
          layout={prefersReducedMotion ? false : 'position'}
          initial={
            prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.98}
          }
          animate={{opacity: 1, scale: 1}}
          exit={
            prefersReducedMotion
              ? {opacity: 0, transition: contentExitTransition}
              : {opacity: 0, scale: 0.98, transition: contentExitTransition}
          }
          transition={contentTransition}
          style={{width: '100%', height: '100%'}}>
          {content}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );

  if (portalContainer) {
    return (
      <FloatingPortal container={portalContainer}>{surface}</FloatingPortal>
    );
  }

  return surface;
}
