// Copyright (c) MiYoo.

'use client';

import {motion, useReducedMotionConfig, type Transition} from 'motion/react';
import {useMemo, type CSSProperties} from 'react';
import {resolveMiYooTransition, springSnappy} from './tokens.js';

export interface SharedIndicatorProps {
  /** Shared layout identifier coordinating the sliding highlight across items. */
  layoutId: string;
  /** Render element tag. Defaults to `'span'`. */
  as?: 'span' | 'div';
  /** Transition preset for the mercury slide. Defaults to `springSnappy`. */
  transition?: Transition;
  /** Optional corner radius matching the parent control. */
  borderRadius?: number | string;
  /** Additional class name for surface color/styling. */
  className?: string;
  /** Additional inline styles. */
  style?: CSSProperties;
  /** Optional test/data attribute hook. */
  'data-testid'?: string;
}

/**
 * Shared-element active highlight that glides smoothly between segmented
 * controls, tabs, or menu items via `layoutId` and remains interruptible on
 * rapid clicks.
 */
export function SharedIndicator({
  layoutId,
  as = 'span',
  transition = springSnappy,
  borderRadius,
  className,
  style,
  'data-testid': dataTestId,
}: SharedIndicatorProps) {
  const prefersReducedMotion = Boolean(useReducedMotionConfig());
  const effectiveTransition = useMemo(
    () => resolveMiYooTransition(transition, prefersReducedMotion),
    [transition, prefersReducedMotion],
  );

  const Component = as === 'div' ? motion.div : motion.span;

  return (
    <Component
      layoutId={prefersReducedMotion ? undefined : layoutId}
      aria-hidden="true"
      data-shared-indicator={layoutId}
      data-testid={dataTestId}
      className={className}
      transition={effectiveTransition}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        borderRadius,
        ...style,
      }}
    />
  );
}
