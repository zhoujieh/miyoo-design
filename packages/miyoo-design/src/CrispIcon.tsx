// Copyright (c) MiYoo.

import type {CSSProperties, HTMLAttributes, ReactNode} from 'react';

export interface CrispIconProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Explicit pixel size applied to both width and height instead of CSS
   * `transform: scale(...)`, keeping vector strokes sharp at every size.
   * Defaults to `16`.
   */
  size?: number;
  /** When `true` (default), hides the icon wrapper from assistive technology. */
  decorative?: boolean;
  /** Icon SVG or element rendered inside the fixed pixel slot. */
  children: ReactNode;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/**
 * Fixed-pixel icon slot that sizes icons with explicit `width` / `height`
 * rather than CSS `transform: scale()`, preventing thickened or blurred strokes.
 */
export function CrispIcon({
  size = 16,
  decorative = true,
  className,
  style,
  children,
  'aria-label': ariaLabel,
  ...props
}: CrispIconProps) {
  const px = Number.isFinite(size) && size > 0 ? Math.round(size) : 16;
  const resolvedAriaHidden =
    ariaLabel !== undefined
      ? undefined
      : decorative
        ? true
        : props['aria-hidden'];

  const slotStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: px,
    height: px,
    minWidth: px,
    minHeight: px,
    flexShrink: 0,
    lineHeight: 0,
    ...style,
    transform: 'none',
    ['--miyoo-icon-size' as string]: `${px}px`,
  };

  return (
    <span
      className={joinClasses('ui-crisp-icon', className)}
      data-crisp-icon=""
      data-icon-size={px}
      role={ariaLabel !== undefined ? 'img' : props.role}
      aria-label={ariaLabel}
      aria-hidden={resolvedAriaHidden}
      style={slotStyle}
      {...props}>
      {children}
    </span>
  );
}
