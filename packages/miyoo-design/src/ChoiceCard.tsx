// Copyright (c) MiYoo.

import type {ButtonHTMLAttributes, ReactNode} from 'react';

export interface ChoiceCardProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'role'
> {
  /** Selection ARIA role. Defaults to `'radio'`. */
  role?: 'radio' | 'checkbox';
  /** Marks the card as selected with the unified neutral surface and check mark. */
  selected?: boolean;
  /** Primary card label. */
  label: ReactNode;
  /** Optional secondary description text below the label. */
  description?: ReactNode;
  /** Optional visual preview/media slot rendered above or beside content. */
  media?: ReactNode;
  /** Compact density variant. */
  compact?: boolean;
  /** Hides the reserved trailing check indicator slot. */
  hideIndicator?: boolean;
  /** Optional extra content rendered beneath the description. */
  children?: ReactNode;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/**
 * Minimalist selectable card implementing the single neutral MiYoo selection
 * state (`--surface-selected-bg`, bold primary text, thin `currentColor` check).
 */
export function ChoiceCard({
  role = 'radio',
  selected = false,
  label,
  description,
  media,
  compact = false,
  disabled = false,
  hideIndicator = false,
  onClick,
  className,
  children,
  ...props
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      data-selected={selected ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={joinClasses('ui-choice-card', className)}
      {...props}>
      {media ? (
        <span className="ui-choice-card-media" aria-hidden="true">
          {media}
        </span>
      ) : null}
      <span className="ui-choice-card-body">
        <span className="ui-choice-card-header">
          <span className="ui-choice-card-label">{label}</span>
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
        </span>
        {description ? (
          <span className="ui-choice-card-description">{description}</span>
        ) : null}
        {children}
      </span>
    </button>
  );
}
