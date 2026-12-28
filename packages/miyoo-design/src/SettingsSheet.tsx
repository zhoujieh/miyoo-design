// Copyright (c) MiYoo.

'use client';

import {
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {AnchoredPanel, type AnchoredPanelProps} from './AnchoredPanel.js';

export interface SettingsSheetCategory {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  content?: ReactNode;
  disabled?: boolean;
}

export interface SettingsSheetProps extends Omit<
  AnchoredPanelProps,
  'children' | 'label'
> {
  /** Sheet heading displayed in the header row. */
  title: ReactNode;
  /** Optional subtitle displayed beside or beneath the title. */
  subtitle?: ReactNode;
  /** Optional action controls rendered next to the close button. */
  headerActions?: ReactNode;
  /** Accessible label for the close button. Defaults to `'Close'`. */
  closeLabel?: string;
  /** Structured left-hand navigation categories with optional panel content. */
  categories?: SettingsSheetCategory[];
  /** Controlled active category id. */
  activeCategory?: string;
  /** Uncontrolled initial category id. Defaults to the first category. */
  defaultCategory?: string;
  /** Called when the active category changes. */
  onCategoryChange?: (categoryId: string) => void;
  /** Accessible label for the category navigation list. */
  navLabel?: string;
  /** Custom left navigation slot overriding `categories` buttons. */
  nav?: ReactNode;
  /** Optional footer slot at the bottom of the sheet. */
  footer?: ReactNode;
  /** Optional stage content when not driven by `categories[i].content`. */
  children?: ReactNode;
}

export interface SettingsGroupProps {
  /** Group heading rendered with `--typography-section-title`. */
  title?: ReactNode;
  /** Optional supporting caption beneath the group heading. */
  description?: ReactNode;
  /** Optional trailing controls aligned with the group heading. */
  actions?: ReactNode;
  /** Extra CSS class name on the outer group section. */
  className?: string;
  /** Extra inline styles on the outer group section. */
  style?: CSSProperties;
  /** Settings rows/controls rendered inside the flat solid card surface. */
  children: ReactNode;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/**
 * Grouped settings block featuring a semantic section title and a solid,
 * borderless stepped card surface separated strictly by whitespace.
 */
export function SettingsGroup({
  title,
  description,
  actions,
  className,
  style,
  children,
}: SettingsGroupProps) {
  const headingId = useId();

  return (
    <section
      className={joinClasses('ui-settings-group', className)}
      data-settings-group=""
      aria-labelledby={title ? headingId : undefined}
      style={style}>
      {(title || description || actions) && (
        <div className="ui-settings-group-header">
          <div className="ui-settings-group-heading">
            {title ? (
              <h3 id={headingId} className="ui-settings-group-title">
                {title}
              </h3>
            ) : null}
            {description ? (
              <p className="ui-settings-group-description">{description}</p>
            ) : null}
          </div>
          {actions ? (
            <div className="ui-settings-group-actions">{actions}</div>
          ) : null}
        </div>
      )}
      <div className="ui-settings-group-card">{children}</div>
    </section>
  );
}

/**
 * Anchored settings sheet with a standard title header, left category rail,
 * and right content stage built on `AnchoredPanel`.
 */
export function SettingsSheet({
  title,
  subtitle,
  headerActions,
  closeLabel = 'Close',
  categories,
  activeCategory,
  defaultCategory,
  onCategoryChange,
  navLabel,
  nav,
  footer,
  width = 560,
  className,
  onClose,
  children,
  ...panelProps
}: SettingsSheetProps) {
  const titleText = typeof title === 'string' ? title : undefined;
  const firstEnabledId =
    categories?.find(category => !category.disabled)?.id ?? categories?.[0]?.id;
  const [uncontrolledId, setUncontrolledId] = useState<string | undefined>(
    defaultCategory ?? firstEnabledId,
  );
  const currentId = activeCategory ?? uncontrolledId ?? firstEnabledId;

  const selectCategory = (id: string) => {
    if (activeCategory === undefined) {
      setUncontrolledId(id);
    }
    onCategoryChange?.(id);
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (!categories || categories.length === 0) {
      return;
    }
    const enabledIndices = categories
      .map((cat, i) => (cat.disabled ? -1 : i))
      .filter(i => i !== -1);
    if (enabledIndices.length === 0) {
      return;
    }

    const currentPos = enabledIndices.indexOf(index);
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown') {
      nextIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (event.key === 'ArrowUp') {
      nextIndex =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (event.key === 'Home') {
      nextIndex = enabledIndices[0];
    } else if (event.key === 'End') {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = categories[nextIndex];
      selectCategory(target.id);
      const tablist = event.currentTarget.closest('[role="tablist"]');
      const buttons =
        tablist?.querySelectorAll<HTMLButtonElement>('button[role="tab"]');
      buttons?.[nextIndex]?.focus();
    }
  };

  const activeItem = categories?.find(category => category.id === currentId);
  const hasSidebar =
    Boolean(nav) || Boolean(categories && categories.length > 0);
  const stageContent = activeItem?.content ?? children;

  return (
    <AnchoredPanel
      {...panelProps}
      width={width}
      onClose={onClose}
      label={titleText}
      className={joinClasses('ui-settings-sheet', className)}>
      <header className="ui-settings-sheet-header">
        <div className="ui-settings-sheet-heading">
          <h2 className="ui-settings-sheet-title">{title}</h2>
          {subtitle ? (
            <span className="ui-settings-sheet-subtitle">{subtitle}</span>
          ) : null}
        </div>
        {(headerActions || onClose) && (
          <div className="ui-settings-sheet-actions">
            {headerActions}
            {onClose ? (
              <button
                type="button"
                className="ui-settings-sheet-close"
                aria-label={closeLabel}
                onClick={onClose}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true">
                  <path
                    d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            ) : null}
          </div>
        )}
      </header>

      <div
        className="ui-settings-sheet-body"
        data-has-nav={hasSidebar ? 'true' : undefined}>
        {hasSidebar ? (
          <nav
            className="ui-settings-sheet-nav"
            aria-label={navLabel ?? titleText}>
            {nav ?? (
              <div
                className="ui-settings-sheet-tablist"
                role="tablist"
                aria-orientation="vertical">
                {categories?.map((category, index) => {
                  const selected = category.id === currentId;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      data-active={selected ? 'true' : undefined}
                      disabled={category.disabled}
                      className="ui-settings-sheet-tab"
                      onClick={() => selectCategory(category.id)}
                      onKeyDown={event => handleTabKeyDown(event, index)}>
                      {category.icon ? (
                        <span
                          className="ui-settings-sheet-tab-icon"
                          aria-hidden="true">
                          {category.icon}
                        </span>
                      ) : null}
                      <span className="ui-settings-sheet-tab-label">
                        {category.label}
                      </span>
                      {category.badge !== undefined ? (
                        <span className="ui-settings-sheet-tab-badge">
                          {category.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </nav>
        ) : null}

        <div
          className="ui-settings-sheet-stage"
          role={categories && categories.length > 0 ? 'tabpanel' : undefined}>
          {stageContent}
        </div>
      </div>

      {footer ? (
        <footer className="ui-settings-sheet-footer">{footer}</footer>
      ) : null}
    </AnchoredPanel>
  );
}
