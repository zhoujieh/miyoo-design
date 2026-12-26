// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * Adapted from Motion Primitives — ProgressiveBlur
 * Source: https://github.com/ibelick/motion-primitives
 * License: MIT
 *
 * MiYoo adaptations:
 * - Pure CSS positioning & backdrop-filter masks without Tailwind dependency.
 */

import {motion, type HTMLMotionProps} from 'motion/react';
import type {CSSProperties} from 'react';

export const GRADIENT_ANGLES = {
  top: 0,
  right: 90,
  bottom: 180,
  left: 270,
} as const;

export type ProgressiveBlurProps = {
  direction?: keyof typeof GRADIENT_ANGLES;
  blurLayers?: number;
  className?: string;
  blurIntensity?: number;
  style?: CSSProperties;
} & Omit<HTMLMotionProps<'div'>, 'style'>;

export function ProgressiveBlur({
  direction = 'bottom',
  blurLayers = 6,
  className = '',
  blurIntensity = 0.28,
  style,
  ...props
}: ProgressiveBlurProps) {
  const layers = Math.max(blurLayers, 2);
  const segmentSize = 1 / (layers + 1);

  return (
    <div
      className={`progressive-blur${className ? ` ${className}` : ''}`}
      style={{position: 'relative', pointerEvents: 'none', ...style}}
      aria-hidden="true">
      {Array.from({length: layers}).map((_, index) => {
        const angle = GRADIENT_ANGLES[direction];
        const gradientStops = [
          index * segmentSize,
          (index + 1) * segmentSize,
          (index + 2) * segmentSize,
          (index + 3) * segmentSize,
        ].map(
          (pos, posIndex) =>
            `rgba(255, 255, 255, ${posIndex === 1 || posIndex === 2 ? 1 : 0}) ${Math.min(100, pos * 100)}%`,
        );

        const gradient = `linear-gradient(${angle}deg, ${gradientStops.join(', ')})`;

        return (
          <motion.div
            key={index}
            style={{
              pointerEvents: 'none',
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              maskImage: gradient,
              WebkitMaskImage: gradient,
              backdropFilter: `blur(${index * blurIntensity}px)`,
              WebkitBackdropFilter: `blur(${index * blurIntensity}px)`,
            }}
            {...props}
          />
        );
      })}
    </div>
  );
}
