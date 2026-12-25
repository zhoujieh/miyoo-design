// Copyright (c) MiYoo.

import type {Transition} from 'motion/react';

/** Snappy spring for small controls, tabs, and shared indicators (140–180ms settle). */
export const springSnappy = {
  type: 'spring',
  stiffness: 500,
  damping: 34,
  mass: 0.7,
} as const satisfies Transition;

/** Balanced morph spring for single-container shape transitions (180–240ms settle). */
export const springMorph = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.8,
} as const satisfies Transition;

/** Calm sheet spring for larger panels, drawers, and expanded surfaces (240–300ms settle). */
export const springSheet = {
  type: 'spring',
  stiffness: 320,
  damping: 32,
  mass: 0.9,
} as const satisfies Transition;

/** Pure opacity fade fallback used when reduced motion is preferred (<= 0.08s). */
export const reducedMotionTransition = {
  duration: 0.08,
  ease: 'easeOut',
} as const satisfies Transition;

/** Named collection of MiYoo spring presets. */
export const MIYOO_SPRINGS = {
  snappy: springSnappy,
  morph: springMorph,
  sheet: springSheet,
} as const;

export type MiYooSpringName = keyof typeof MIYOO_SPRINGS;

/** Resolve the effective transition respecting the user's reduced-motion preference. */
export function resolveMiYooTransition(
  transition: Transition,
  prefersReducedMotion: boolean | null | undefined,
): Transition {
  return prefersReducedMotion ? reducedMotionTransition : transition;
}
