// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * Adapted from Motion Primitives — TransitionPanel
 * Source: https://github.com/ibelick/motion-primitives
 * License: MIT
 *
 * MiYoo adaptations:
 * - Zero Tailwind dependency, strict TypeScript types with directional custom support.
 */

import {
  AnimatePresence,
  motion,
  type MotionProps,
  type Transition,
  type Variant,
} from 'motion/react';
import type {ReactNode} from 'react';

export interface TransitionPanelProps extends MotionProps {
  children: ReactNode[];
  className?: string;
  transition?: Transition;
  activeIndex: number;
  variants?: {
    enter: Variant;
    center: Variant;
    exit: Variant;
  };
}

export function TransitionPanel({
  children,
  className = '',
  transition,
  variants,
  activeIndex,
  custom,
  ...motionProps
}: TransitionPanelProps) {
  return (
    <div className={`transition-panel${className ? ` ${className}` : ''}`}>
      <AnimatePresence initial={false} mode="popLayout" custom={custom}>
        <motion.div
          key={activeIndex}
          custom={custom}
          variants={variants}
          transition={transition}
          initial="enter"
          animate="center"
          exit="exit"
          style={{width: '100%'}}
          {...motionProps}>
          {children[activeIndex]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
