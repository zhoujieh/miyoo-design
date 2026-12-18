// Copyright (c) MiYoo.

import type {ButtonHTMLAttributes, HTMLAttributes, ReactNode} from 'react';
import {Tooltip} from '@astryxdesign/core/Tooltip';

export interface ListRowProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  text: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  stacked?: boolean;
  actions?: ReactNode;
  selected?: boolean;
  compact?: boolean;
  className?: string;
  tooltip?: string;
  containerProps?: HTMLAttributes<HTMLDivElement>;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/** Selectable workbench list row with optional icon, metadata, tooltip, and trailing actions. */
export function ListRow({
  text,
  icon,
  meta,
  stacked,
  actions,
  selected,
  compact,
  className,
  tooltip,
  containerProps,
  ...props
}: ListRowProps) {
  const row = (
    <button
      className={joinClasses('ui-list-row', className)}
      type="button"
      aria-current={selected || undefined}
      data-selected={selected || undefined}
      data-compact={compact || undefined}
      {...props}>
      {icon && (
        <span className="ui-list-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {stacked ? (
        <span className="ui-list-stack">
          <span className="ui-list-text">{text}</span>
          <span className="ui-list-meta">{meta}</span>
        </span>
      ) : (
        <>
          <span className="ui-list-text">{text}</span>
          {meta !== undefined && <span className="ui-list-meta">{meta}</span>}
        </>
      )}
    </button>
  );
  const trigger = tooltip ? (
    <Tooltip
      content={tooltip}
      placement="end"
      focusTrigger="always"
      hasHoverIndication={false}>
      {row}
    </Tooltip>
  ) : (
    row
  );
  return actions ? (
    <div className="ui-list-with-actions" {...containerProps}>
      {trigger}
      <div className="ui-list-actions">{actions}</div>
    </div>
  ) : (
    trigger
  );
}
