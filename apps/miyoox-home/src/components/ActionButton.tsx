// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {ArrowRightIcon} from '@heroicons/react/20/solid';
import {motion, useReducedMotion} from 'motion/react';
import {
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {springSnappy} from '@zhoujieh/miyoo-design/motion';

export interface DualArrowIconProps {
  active?: boolean;
  size?: number;
}

/**
 * Dual-Arrow Clip Slide micro-interaction:
 * Fixed 16x16 clip window where the primary vector right arrow glides out
 * and a fresh arrow slides in from the left with MiYoo's springSnappy physics.
 */
export function DualArrowIcon({active = false, size = 14}: DualArrowIconProps) {
  const prefersReduced = useReducedMotion();
  const slotSize = Math.max(16, size + 2);

  if (prefersReduced) {
    return (
      <span
        className="dual-arrow-slot"
        style={{width: slotSize, height: slotSize}}
        aria-hidden="true">
        <ArrowRightIcon width={size} height={size} />
      </span>
    );
  }

  return (
    <span
      className="dual-arrow-slot"
      style={{width: slotSize, height: slotSize}}
      aria-hidden="true">
      <motion.span
        className="dual-arrow-layer"
        initial={false}
        animate={{
          x: active ? slotSize : 0,
          opacity: active ? 0 : 1,
        }}
        transition={springSnappy}>
        <ArrowRightIcon width={size} height={size} />
      </motion.span>
      <motion.span
        className="dual-arrow-layer"
        initial={false}
        animate={{
          x: active ? 0 : -slotSize,
          opacity: active ? 1 : 0,
        }}
        transition={springSnappy}>
        <ArrowRightIcon width={size} height={size} />
      </motion.span>
    </span>
  );
}

export type ActionButtonVariant = 'primary' | 'underline' | 'inline';

interface SharedActionProps {
  children: ReactNode;
  variant?: ActionButtonVariant;
  magnetic?: boolean;
  maxPull?: number;
  cursorHint?: string;
  className?: string;
  arrowSize?: number;
}

export type ActionLinkProps = SharedActionProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ActionControlProps = SharedActionProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ActionButtonProps = ActionLinkProps | ActionControlProps;

function getVariantClass(variant: ActionButtonVariant): string {
  switch (variant) {
    case 'primary':
      return 'action-btn action-btn-primary';
    case 'underline':
      return 'action-btn action-btn-underline';
    case 'inline':
      return 'action-btn action-btn-inline';
  }
}

export function ActionButton(props: ActionButtonProps) {
  const {
    children,
    variant = 'primary',
    magnetic = false,
    maxPull = 5,
    cursorHint,
    className = '',
    arrowSize,
  } = props;

  const [active, setActive] = useState(false);
  const elRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const clampedPull = Math.min(6, Math.max(0, maxPull));
  const resolvedArrowSize = arrowSize ?? (variant === 'inline' ? 13 : 15);

  const applyMagnetic = (event: PointerEvent<HTMLElement>) => {
    const el = elRef.current;
    if (!magnetic || !el || prefersReduced || event.pointerType !== 'mouse') {
      return;
    }
    const rect = el.getBoundingClientRect();
    const relX =
      (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY =
      (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const dx = Math.max(-1, Math.min(1, relX)) * clampedPull;
    const dy = Math.max(-1, Math.min(1, relY)) * clampedPull;
    el.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
  };

  const resetMagnetic = () => {
    const el = elRef.current;
    if (!magnetic || !el) {
      return;
    }
    el.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  const mergedClassName = `${getVariantClass(variant)}${className ? ` ${className}` : ''}`;

  if ('href' in props && props.href !== undefined) {
    const {
      children: _c,
      variant: _v,
      magnetic: _m,
      maxPull: _mp,
      cursorHint: _ch,
      className: _cn,
      arrowSize: _as,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      onPointerMove,
      onPointerLeave,
      ...anchorRest
    } = props;

    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        className={mergedClassName}
        data-cursor={cursorHint}
        onMouseEnter={event => {
          setActive(true);
          onMouseEnter?.(event);
        }}
        onMouseLeave={event => {
          setActive(false);
          onMouseLeave?.(event);
        }}
        onFocus={event => {
          setActive(true);
          onFocus?.(event);
        }}
        onBlur={event => {
          setActive(false);
          onBlur?.(event);
        }}
        onPointerMove={event => {
          applyMagnetic(event);
          onPointerMove?.(event);
        }}
        onPointerLeave={event => {
          resetMagnetic();
          onPointerLeave?.(event);
        }}
        {...anchorRest}>
        <span>{children}</span>
        <DualArrowIcon active={active} size={resolvedArrowSize} />
      </a>
    );
  }

  const {
    children: _c,
    variant: _v,
    magnetic: _m,
    maxPull: _mp,
    cursorHint: _ch,
    className: _cn,
    arrowSize: _as,
    type = 'button',
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onPointerMove,
    onPointerLeave,
    ...buttonRest
  } = props;

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type={type}
      className={mergedClassName}
      data-cursor={cursorHint}
      onMouseEnter={event => {
        setActive(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={event => {
        setActive(false);
        onMouseLeave?.(event);
      }}
      onFocus={event => {
        setActive(true);
        onFocus?.(event);
      }}
      onBlur={event => {
        setActive(false);
        onBlur?.(event);
      }}
      onPointerMove={event => {
        applyMagnetic(event);
        onPointerMove?.(event);
      }}
      onPointerLeave={event => {
        resetMagnetic();
        onPointerLeave?.(event);
      }}
      {...buttonRest}>
      <span>{children}</span>
      <DualArrowIcon active={active} size={resolvedArrowSize} />
    </button>
  );
}
