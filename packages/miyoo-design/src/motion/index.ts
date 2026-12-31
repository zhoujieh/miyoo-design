// Copyright (c) MiYoo.

export {
  MIYOO_SPRINGS,
  OVERLAY_ENTER_TRANSITION,
  OVERLAY_EXIT_TRANSITION,
  OVERLAY_MOTION_PRESETS,
  reducedMotionTransition,
  resolveMiYooTransition,
  springMorph,
  springSheet,
  springSnappy,
} from './tokens.js';
export type {MiYooSpringName, OverlayMotionPresetName} from './tokens.js';

export {motion, MotionConfig} from 'motion/react';

export {useElementSize} from './useElementSize.js';
export type {ElementSize} from './useElementSize.js';

export {
  SLIDING_HIGHLIGHT_SPRING,
  useSlidingHighlight,
} from './useSlidingHighlight.js';
export type {
  SlidingHighlightRect,
  UseSlidingHighlightOptions,
  UseSlidingHighlightResult,
} from './useSlidingHighlight.js';

export {MorphSurface} from './MorphSurface.js';
export type {
  MorphAnchor,
  MorphExpandDirection,
  MorphStateConfig,
  MorphSurfaceProps,
} from './MorphSurface.js';

export {FluidContent} from './FluidContent.js';
export type {FluidContentProps} from './FluidContent.js';

export {SharedIndicator} from './SharedIndicator.js';
export type {SharedIndicatorProps} from './SharedIndicator.js';

export {AnimatedNumber, MorphStatusLabel} from './AnimatedNumber.js';
export type {
  AnimatedNumberProps,
  MorphStatusLabelProps,
} from './AnimatedNumber.js';

export {
  ViewMorph,
  startViewMorph,
  supportsViewTransition,
} from './ViewMorph.js';
export type {
  StartViewMorphOptions,
  ViewMorphProps,
  ViewMorphResult,
} from './ViewMorph.js';
