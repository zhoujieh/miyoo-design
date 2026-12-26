// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * Adapted from Motion Primitives — Spotlight
 * Source: https://github.com/ibelick/motion-primitives
 * License: MIT
 *
 * MiYoo adaptations:
 * - Monochromatic specular sheen controlled via CSS variables (--spotlight-color).
 * - Zero Tailwind dependency, reduced-motion safe, strict TypeScript.
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type SpringOptions,
} from 'motion/react';

export interface SpotlightProps {
  className?: string;
  size?: number;
  springOptions?: SpringOptions;
}

export function Spotlight({
  className = '',
  size = 280,
  springOptions = {stiffness: 220, damping: 28, bounce: 0},
}: SpotlightProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [parentElement, setParentElement] = useState<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const mouseX = useSpring(0, springOptions);
  const mouseY = useSpring(0, springOptions);

  const spotlightLeft = useTransform(mouseX, x => `${x - size / 2}px`);
  const spotlightTop = useTransform(mouseY, y => `${y - size / 2}px`);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    const parent = el.parentElement;
    if (parent) {
      setParentElement(parent);
    }
  }, []);

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!parentElement || prefersReduced) {
        return;
      }
      const {left, top} = parentElement.getBoundingClientRect();
      mouseX.set(event.clientX - left);
      mouseY.set(event.clientY - top);
    },
    [mouseX, mouseY, parentElement, prefersReduced],
  );

  useEffect(() => {
    if (!parentElement || prefersReduced) {
      return;
    }

    const abortController = new AbortController();

    parentElement.addEventListener('mousemove', handleMouseMove, {
      signal: abortController.signal,
      passive: true,
    });
    parentElement.addEventListener('mouseenter', () => setIsHovered(true), {
      signal: abortController.signal,
    });
    parentElement.addEventListener('mouseleave', () => setIsHovered(false), {
      signal: abortController.signal,
    });

    return () => {
      abortController.abort();
    };
  }, [parentElement, handleMouseMove, prefersReduced]);

  if (prefersReduced) {
    return null;
  }

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      className={`oss-spotlight${className ? ` ${className}` : ''}`}
      data-hovered={isHovered}
      style={{
        width: size,
        height: size,
        left: spotlightLeft,
        top: spotlightTop,
      }}
    />
  );
}
