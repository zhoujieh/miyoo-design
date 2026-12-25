// Copyright (c) MiYoo.

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from 'motion/react';
import {useMemo, useRef, type CSSProperties, type ReactNode} from 'react';
import {
  reducedMotionTransition,
  resolveMiYooTransition,
  springMorph,
} from './tokens.js';
import {useElementSize} from './useElementSize.js';

export interface FluidContentProps {
  /** Key identifying the current content view; changing it triggers the transition. */
  contentKey: string | number;
  /** Content rendered inside the height-adaptive container. */
  children: ReactNode;
  /** Slide direction for incoming/outgoing content. Defaults to `'y'`. */
  direction?: 'none' | 'x' | 'y';
  /** Signed travel direction multiplier (e.g. `1` forward, `-1` backward). Defaults to `1`. */
  directionSign?: 1 | -1;
  /** Subtle slide distance in px. Defaults to `6`. */
  offset?: number;
  /** Optional subtle exit/enter blur in px (clamped to 0–4px). Defaults to `0`. */
  blur?: number | boolean;
  /** Animate outer container height smoothly as content resizes. Defaults to `true`. */
  animateHeight?: boolean;
  /** Lock first-frame height without animating from 0. Defaults to `true`. */
  lockInitialHeight?: boolean;
  /** AnimatePresence mode. Defaults to `'popLayout'`. */
  mode?: 'popLayout' | 'wait' | 'sync';
  /** Spring transition for outer height and content motion. Defaults to `springMorph`. */
  transition?: Transition;
  /** Additional class name on the outer wrapper. */
  className?: string;
  /** Additional inline styles on the outer wrapper. */
  style?: CSSProperties;
  /** Optional test/data attribute hook. */
  'data-testid'?: string;
}

/**
 * Adaptive-height content switcher for tabs, panels, inline hints, and
 * conversational states. Old content fades out while new content settles in
 * with a gentle directional offset and zero height jumps.
 */
export function FluidContent({
  contentKey,
  children,
  direction = 'y',
  directionSign = 1,
  offset = 6,
  blur = false,
  animateHeight = true,
  lockInitialHeight = true,
  mode = 'popLayout',
  transition = springMorph,
  className,
  style,
  'data-testid': dataTestId,
}: FluidContentProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const {height} = useElementSize(innerRef);
  const prefersReducedMotion = useReducedMotion();

  const blurPx =
    blur === true
      ? 3
      : typeof blur === 'number'
        ? Math.max(0, Math.min(4, blur))
        : 0;

  const effectiveTransition = useMemo(
    () => resolveMiYooTransition(transition, prefersReducedMotion),
    [transition, prefersReducedMotion],
  );

  const axisOffset = prefersReducedMotion ? 0 : offset * directionSign;
  const enterShift =
    direction === 'x'
      ? {x: axisOffset}
      : direction === 'y'
        ? {y: axisOffset}
        : {};
  const exitShift =
    direction === 'x'
      ? {x: -axisOffset}
      : direction === 'y'
        ? {y: -axisOffset}
        : {};

  const filterEnter =
    !prefersReducedMotion && blurPx > 0 ? `blur(${blurPx}px)` : undefined;
  const filterStable =
    !prefersReducedMotion && blurPx > 0 ? 'blur(0px)' : undefined;

  const containerStyle: CSSProperties = {
    overflow: animateHeight ? 'hidden' : undefined,
    position: 'relative',
    ...style,
  };

  const targetHeight = animateHeight && height > 0 ? height : 'auto';

  return (
    <motion.div
      data-testid={dataTestId}
      data-fluid-content=""
      className={className}
      initial={lockInitialHeight ? false : {height: 0}}
      animate={animateHeight ? {height: targetHeight} : undefined}
      transition={effectiveTransition}
      style={containerStyle}>
      <div ref={innerRef} style={{position: 'relative', width: '100%'}}>
        <AnimatePresence mode={mode} initial={false}>
          <motion.div
            key={contentKey}
            initial={{
              opacity: 0,
              ...enterShift,
              ...(filterEnter ? {filter: filterEnter} : {}),
            }}
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              ...(filterStable ? {filter: filterStable} : {}),
            }}
            exit={{
              opacity: 0,
              ...exitShift,
              ...(filterEnter ? {filter: filterEnter} : {}),
            }}
            transition={
              prefersReducedMotion
                ? reducedMotionTransition
                : {duration: 0.16, ease: [0.22, 1, 0.36, 1]}
            }>
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
