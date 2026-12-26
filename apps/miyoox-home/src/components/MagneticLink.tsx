// Copyright (c) Meta Platforms, Inc. and affiliates.

import {
  useRef,
  type AnchorHTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';

export interface MagneticLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  /** Maximum magnetic displacement in px (clamped <= 6px). */
  maxPull?: number;
  /** Optional cursor reticle hint (e.g. "↗"). */
  cursorHint?: string;
}

/**
 * Anchor link with restrained magnetic pull (<= 6px) updated directly on the
 * DOM transform to avoid React re-renders during pointer movement.
 */
export function MagneticLink({
  children,
  maxPull = 5,
  cursorHint,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...rest
}: MagneticLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const clampedPull = Math.min(6, Math.max(0, maxPull));

  const handleMove = (event: PointerEvent<HTMLAnchorElement>) => {
    onPointerMove?.(event);
    const el = ref.current;
    if (!el || event.pointerType !== 'mouse') {
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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

  const handleLeave = (event: PointerEvent<HTMLAnchorElement>) => {
    onPointerLeave?.(event);
    const el = ref.current;
    if (!el) {
      return;
    }
    el.style.transition = 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <a
      ref={ref}
      className={className}
      style={style}
      data-cursor={cursorHint}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}>
      {children}
    </a>
  );
}
