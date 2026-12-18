// Copyright (c) MiYoo.

import type {ButtonHTMLAttributes, ReactNode} from 'react';

export interface SectionHeaderProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'title'
> {
  title: ReactNode;
  count?: ReactNode;
  expanded?: boolean;
  controls?: string;
  onToggle?: () => void;
  trailingChevron?: boolean;
  chevron?: ReactNode;
  renderChevron?: (expanded: boolean) => ReactNode;
  className?: string;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/** Collapsible or static section heading for inspector groups and navigation lists. */
export function SectionHeader({
  title,
  count,
  expanded,
  controls,
  onToggle,
  trailingChevron,
  chevron,
  renderChevron,
  className,
  ...props
}: SectionHeaderProps) {
  const label = (
    <>
      <span className="ui-section-title">{title}</span>
      {count !== undefined && <span className="ui-section-count">{count}</span>}
    </>
  );
  const headerClass = joinClasses('ui-section-header', className);
  if (!onToggle) {
    return <h3 className={headerClass}>{label}</h3>;
  }
  const chevronNode = renderChevron
    ? renderChevron(Boolean(expanded))
    : (chevron ?? (
        <span className="ui-section-chevron" aria-hidden="true">
          {expanded ? '▾' : '▸'}
        </span>
      ));
  return (
    <button
      className={headerClass}
      type="button"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
      {...props}>
      {trailingChevron ? (
        <>
          {label}
          {chevronNode}
        </>
      ) : (
        <>
          {chevronNode}
          {label}
        </>
      )}
    </button>
  );
}
