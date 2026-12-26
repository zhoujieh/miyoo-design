// Copyright (c) Meta Platforms, Inc. and affiliates.

import {motion, useReducedMotion, useScroll, useSpring} from 'motion/react';

/**
 * 1.5px Iris hairline scroll progress bar fixed to viewport top edge.
 * Synchronized with Motion + Lenis scroll loop on GPU scaleX only.
 */
export function ScrollProgressRule() {
  const {scrollYProgress} = useScroll();
  const prefersReduced = useReducedMotion();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 36,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="scroll-progress-rule"
      style={{scaleX: prefersReduced ? scrollYProgress : smoothScaleX}}
      aria-hidden="true"
    />
  );
}
