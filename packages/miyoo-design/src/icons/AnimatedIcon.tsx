// Copyright (c) MiYoo.

import {motion, useReducedMotion, type HTMLMotionProps} from 'motion/react';
import {type ReactNode} from 'react';
import {reducedMotionTransition, springSnappy} from '../motion/tokens.js';

export type AnimatedIconPreset =
  'none' | 'pulse' | 'spin' | 'float' | 'tilt' | 'pop' | 'nudge-ne' | 'nudge-e';

export interface AnimatedIconProps extends Omit<
  HTMLMotionProps<'span'>,
  'children'
> {
  /** Micro-motion preset applied to the icon container. */
  animation?: AnimatedIconPreset;
  /** Icon size in pixels (optional convenience for inline alignment). */
  size?: number;
  /** Force reduced-motion static fallback regardless of system preference. */
  reducedMotion?: boolean;
  /** Accessible label; when omitted the wrapper is marked decorative. */
  label?: string;
  children: ReactNode;
}

/**
 * Crisp motion wrapper for MiYoo icons.
 * Uses opacity/translate/rotate micro-motions (no blur-inducing CSS scale)
 * and automatically degrades under `prefers-reduced-motion`.
 */
export function AnimatedIcon({
  animation = 'pop',
  size,
  reducedMotion,
  label,
  className,
  style,
  children,
  ...rest
}: AnimatedIconProps) {
  const systemReduced = useReducedMotion();
  const isReduced = reducedMotion ?? Boolean(systemReduced);

  const animateProps = (() => {
    if (isReduced || animation === 'none') {
      return {};
    }
    switch (animation) {
      case 'pulse':
        return {
          animate: {opacity: [0.65, 1, 0.65]},
          transition: {
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut' as const,
          },
        };
      case 'spin':
        return {
          animate: {rotate: 360},
          transition: {
            duration: 1.4,
            repeat: Infinity,
            ease: 'linear' as const,
          },
        };
      case 'float':
        return {
          animate: {y: [0, -2, 0]},
          transition: {
            duration: 2.6,
            repeat: Infinity,
            ease: 'easeInOut' as const,
          },
        };
      case 'tilt':
        return {
          whileHover: {rotate: -12},
          whileTap: {rotate: 6},
          transition: springSnappy,
        };
      case 'nudge-ne':
        return {
          whileHover: {x: 1.5, y: -1.5},
          whileTap: {x: 0.5, y: -0.5},
          transition: springSnappy,
        };
      case 'nudge-e':
        return {
          whileHover: {x: 2},
          whileTap: {x: 0.5},
          transition: springSnappy,
        };
      case 'pop':
      default:
        return {
          whileHover: {y: -1, opacity: 0.92},
          whileTap: {y: 0.5, opacity: 0.8},
          transition: springSnappy,
        };
    }
  })();

  return (
    <motion.span
      data-miyoo-animated-icon=""
      data-animation={isReduced ? 'reduced' : animation}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 0,
        width: size,
        height: size,
        flexShrink: 0,
        ...style,
      }}
      transition={isReduced ? reducedMotionTransition : undefined}
      {...animateProps}
      {...rest}>
      {children}
    </motion.span>
  );
}
