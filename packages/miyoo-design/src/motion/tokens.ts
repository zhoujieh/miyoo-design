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

/** Standard overlay entrance transition (180ms ease-out). */
export const OVERLAY_ENTER_TRANSITION = {
  duration: 0.18,
  ease: 'easeOut',
} as const satisfies Transition;

/** Standard overlay exit transition (120ms ease-in). */
export const OVERLAY_EXIT_TRANSITION = {
  duration: 0.12,
  ease: 'easeIn',
} as const satisfies Transition;

/**
 * Standard overlay open/close motion presets.
 * Every preset starts entering at `opacity: 1` (180ms ease-out) and fades out
 * synchronously on exit (120ms ease-in).
 */
export const OVERLAY_MOTION_PRESETS = {
  /** Trigger-anchored popovers and menus (±6px + scale 0.96 -> 1). */
  anchored: {
    initial: {opacity: 1, x: 0, y: 6, scale: 0.96},
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: OVERLAY_ENTER_TRANSITION,
    },
    exit: {
      opacity: 0,
      x: 0,
      y: 6,
      scale: 0.96,
      transition: OVERLAY_EXIT_TRANSITION,
    },
  },
  /** Side-docked floating inspector panels (x: 8px + scale 0.98 -> 1). */
  dockedPanel: {
    initial: {opacity: 1, x: 8, y: 0, scale: 0.98},
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: OVERLAY_ENTER_TRANSITION,
    },
    exit: {
      opacity: 0,
      x: 8,
      y: 0,
      scale: 0.98,
      transition: OVERLAY_EXIT_TRANSITION,
    },
  },
  /** Centered modal dialogs (y: 12px + scale 0.97 -> 1). */
  modalDialog: {
    initial: {opacity: 1, x: 0, y: 12, scale: 0.97},
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: OVERLAY_ENTER_TRANSITION,
    },
    exit: {
      opacity: 0,
      x: 0,
      y: 12,
      scale: 0.97,
      transition: OVERLAY_EXIT_TRANSITION,
    },
  },
  /** Full-height edge-docked drawers (slides from edge with first-frame opacity: 1). */
  edgeDrawer: {
    initial: {opacity: 1, x: '100%'},
    animate: {
      opacity: 1,
      x: 0,
      transition: OVERLAY_ENTER_TRANSITION,
    },
    exit: {
      opacity: 0,
      x: '100%',
      transition: OVERLAY_EXIT_TRANSITION,
    },
  },
} as const;

export type OverlayMotionPresetName = keyof typeof OVERLAY_MOTION_PRESETS;

/** Resolve the effective transition respecting the user's reduced-motion preference. */
export function resolveMiYooTransition(
  transition: Transition,
  prefersReducedMotion: boolean | null | undefined,
): Transition {
  return prefersReducedMotion ? reducedMotionTransition : transition;
}
