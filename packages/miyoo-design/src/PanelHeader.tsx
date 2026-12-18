// Copyright (c) MiYoo.

import {useContext, type ElementType, type ReactNode} from 'react';
import {PanelClose} from './PanelClose.js';

export interface PanelHeaderProps {
  as?: ElementType;
  title?: string;
  badge?: ReactNode;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
  titleClassName?: string;
  titleId?: string;
  onClose?: (() => void) | null;
  closeLabel?: string;
  renderCloseButton?: (onClose: () => void) => ReactNode;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/** Standard workbench panel header with title, optional badge or subtitle, action slot, and close control. */
export function PanelHeader({
  as: Element = 'h2',
  title,
  badge,
  subtitle,
  actions,
  className,
  titleClassName,
  titleId,
  onClose,
  closeLabel = 'Close',
  renderCloseButton,
}: PanelHeaderProps) {
  const close = useContext(PanelClose);
  const closeButton =
    onClose === undefined ? (
      close
    ) : onClose ? (
      renderCloseButton ? (
        renderCloseButton(onClose)
      ) : (
        <button
          type="button"
          className="ui-tool-button"
          aria-label={closeLabel}
          onClick={onClose}>
          ×
        </button>
      )
    ) : null;

  return (
    <header
      className={joinClasses('ui-panel-header', className)}
      data-design-panel-header="">
      <div className="ui-panel-heading">
        <Element
          id={titleId}
          className={joinClasses('ui-panel-title', titleClassName)}
          title={title}
          tabIndex={onClose ? -1 : undefined}
          data-autofocus={onClose ? 'dialog-title' : undefined}>
          {title}
        </Element>
        {badge}
        {subtitle && (
          <code className="ui-panel-subtitle" title={subtitle}>
            {subtitle}
          </code>
        )}
      </div>
      {(actions || closeButton) && (
        <div className="ui-panel-actions">
          {actions}
          {closeButton}
        </div>
      )}
    </header>
  );
}
