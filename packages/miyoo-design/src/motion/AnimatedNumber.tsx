// Copyright (c) MiYoo.

'use client';

import {
  AnimatePresence,
  motion,
  useReducedMotionConfig,
  type Transition,
} from 'motion/react';
import {useMemo, useState, type CSSProperties, type ReactNode} from 'react';
import {
  reducedMotionTransition,
  resolveMiYooTransition,
  springSnappy,
} from './tokens.js';

export interface AnimatedNumberProps {
  /** Numeric value to display with smooth per-digit rolling transitions. */
  value: number;
  /** Optional custom formatter (defaults to `String(value)`). */
  format?: (value: number) => string;
  /** Optional prefix rendered before the digits (e.g. `'+'`). */
  prefix?: string;
  /** Optional suffix rendered after the digits (e.g. `'%'`). */
  suffix?: string;
  /** Spring transition for digit wheels. Defaults to `springSnappy`. */
  transition?: Transition;
  /** Additional CSS class name. */
  className?: string;
  /** Additional inline styles. */
  style?: CSSProperties;
  /** Optional accessible label override. */
  'aria-label'?: string;
  /** Optional test/data attribute hook. */
  'data-testid'?: string;
}

const DIGIT_RE = /^[0-9]$/;

/**
 * Lightweight zero-reflow rolling number primitive using `tabular-nums` and
 * compositor-only vertical digit transitions. Ideal for unread badges, zoom
 * ratios, counters, and KPI readouts.
 */
export function AnimatedNumber({
  value,
  format,
  prefix,
  suffix,
  transition = springSnappy,
  className,
  style,
  'aria-label': ariaLabel,
  'data-testid': dataTestId,
}: AnimatedNumberProps) {
  const prefersReducedMotion = Boolean(useReducedMotionConfig());
  const [track, setTrack] = useState<{value: number; direction: 1 | -1}>({
    value,
    direction: 1,
  });

  let direction: 1 | -1 = track.direction;
  if (track.value !== value) {
    direction = value >= track.value ? 1 : -1;
    setTrack({value, direction});
  }

  const effectiveTransition = useMemo(
    () => resolveMiYooTransition(transition, prefersReducedMotion),
    [transition, prefersReducedMotion],
  );

  const formatted = format ? format(value) : String(value);
  const characters = formatted.split('');
  const totalDigits = characters.filter(ch => DIGIT_RE.test(ch)).length;
  let seenDigits = 0;

  return (
    <span
      data-animated-number=""
      data-testid={dataTestId}
      className={className}
      aria-label={ariaLabel ?? `${prefix ?? ''}${formatted}${suffix ?? ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}>
      {prefix ? <span aria-hidden="true">{prefix}</span> : null}
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'baseline',
        }}>
        {characters.map((char, index) => {
          if (!DIGIT_RE.test(char)) {
            const isTrailing = seenDigits === totalDigits;
            const staticKey = isTrailing
              ? `suffix-${index - totalDigits}-${char}`
              : `sep-${totalDigits - seenDigits}-${char}`;
            return (
              <span
                key={staticKey}
                data-animated-slot={staticKey}
                style={{display: 'inline-block'}}>
                {char}
              </span>
            );
          }

          const digitFromRight = totalDigits - 1 - seenDigits;
          seenDigits += 1;
          const slotKey = `digit-${digitFromRight}`;

          return (
            <span
              key={slotKey}
              data-animated-slot={slotKey}
              style={{
                position: 'relative',
                display: 'inline-flex',
                overflow: 'hidden',
                height: '1.2em',
                lineHeight: '1.2em',
                verticalAlign: 'bottom',
                justifyContent: 'center',
              }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={char}
                  initial={
                    prefersReducedMotion
                      ? {opacity: 0}
                      : {y: direction > 0 ? '100%' : '-100%', opacity: 0}
                  }
                  animate={{y: '0%', opacity: 1}}
                  exit={
                    prefersReducedMotion
                      ? {opacity: 0}
                      : {y: direction > 0 ? '-100%' : '100%', opacity: 0}
                  }
                  transition={effectiveTransition}
                  style={{display: 'inline-block'}}>
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>
      {suffix ? <span aria-hidden="true">{suffix}</span> : null}
    </span>
  );
}

export interface MorphStatusLabelProps {
  /** Current status label key (e.g. `'idle'`, `'sending'`, `'sent'`). */
  statusKey: string;
  /** Visible text label or node for the current status. */
  label: string;
  /** Optional leading icon rendered alongside the label. */
  icon?: ReactNode;
  /** Spring transition for width morph and label swap. Defaults to `springSnappy`. */
  transition?: Transition;
  /** Additional CSS class name. */
  className?: string;
  /** Additional inline styles. */
  style?: CSSProperties;
  /** Optional test/data attribute hook. */
  'data-testid'?: string;
}

/**
 * Multi-state status label that smoothly morphs its horizontal width and
 * cross-transitions text (e.g. 发送 → 发送中 → 已完成) without jarring shifts.
 */
export function MorphStatusLabel({
  statusKey,
  label,
  icon,
  transition = springSnappy,
  className,
  style,
  'data-testid': dataTestId,
}: MorphStatusLabelProps) {
  const prefersReducedMotion = Boolean(useReducedMotionConfig());
  const effectiveTransition = useMemo(
    () => resolveMiYooTransition(transition, prefersReducedMotion),
    [transition, prefersReducedMotion],
  );

  return (
    <motion.span
      layout={!prefersReducedMotion}
      data-morph-status-label={statusKey}
      data-testid={dataTestId}
      className={className}
      transition={effectiveTransition}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        ...style,
      }}>
      {icon ? (
        <motion.span
          layout={prefersReducedMotion ? false : 'position'}
          style={{display: 'inline-flex', alignItems: 'center'}}>
          {icon}
        </motion.span>
      ) : null}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={statusKey}
          initial={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 6}}
          animate={{opacity: 1, y: 0}}
          exit={prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: -6}}
          transition={
            prefersReducedMotion
              ? reducedMotionTransition
              : {duration: 0.14, ease: [0.22, 1, 0.36, 1]}
          }
          style={{display: 'inline-block'}}>
          {label}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
