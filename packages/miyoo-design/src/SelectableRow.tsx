// Copyright (c) MiYoo.

import type {ButtonHTMLAttributes, ReactNode} from 'react';

export interface SelectableRowProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'role'
> {
  /** Selection ARIA role. Defaults to `'radio'`. */
  role?: 'radio' | 'option';
  /** Marks the row as selected with the unified neutral surface and check mark. */
  selected?: boolean;
  /** Primary row label. */
  label: ReactNode;
  /** Optional secondary description beneath the label. */
  description?: ReactNode;
  /** Optional leading icon, swatch, or preview slot. */
  leading?: ReactNode;
  /** Optional trailing metadata slot placed before the check indicator. */
  meta?: ReactNode;
  /** Compact density variant. */
  compact?: boolean;
  /** Hides the reserved trailing check indicator slot. */
  hideIndicator?: boolean;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/**
 * Minimalist selectable row sharing the single neutral MiYoo selection state
 * (`--surface-selected-bg`, bold primary text, reserved `currentColor` check).
 */
export function SelectableRow({
  role = 'radio',
  selected = false,
  label,
  description,
  leading,
  meta,
  compact = false,
  disabled = false,
  hideIndicator = false,
  onClick,
  className,
  ...props
}: SelectableRowProps) {
  const ariaSelectionProps =
    role === 'option'
      ? {'aria-selected': selected}
      : {'aria-checked': selected};

  return (
    <button
      type="button"
      role={role}
      {...ariaSelectionProps}
      data-selected={selected ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={joinClasses('ui-selectable-row', className)}
      {...props}>
      {leading ? (
        <span className="ui-selectable-row-leading" aria-hidden="true">
          {leading}
        </span>
      ) : null}
      <span className="ui-selectable-row-content">
        <span className="ui-selectable-row-label">{label}</span>
        {description ? (
          <span className="ui-selectable-row-description">{description}</span>
        ) : null}
      </span>
      {meta !== undefined ? (
        <span className="ui-selectable-row-meta">{meta}</span>
      ) : null}
      {!hideIndicator ? (
        <span className="ui-selection-check" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2.75 7.25L5.75 10.25L11.25 3.75"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : null}
    </button>
  );
}
