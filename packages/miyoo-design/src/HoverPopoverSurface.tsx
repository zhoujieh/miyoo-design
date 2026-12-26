// Copyright (c) MiYoo.

'use client';

import type {CSSProperties, ReactNode} from 'react';
import {FloatingPortal} from './FloatingPortal.js';
import {useHoverBridge, type UseHoverBridgeOptions} from './useHoverBridge.js';

export interface HoverPopoverSurfaceProps extends UseHoverBridgeOptions {
  /** Trigger element that opens the floating surface on hover or focus. */
  trigger: ReactNode;
  /** Floating surface content rendered while open. */
  children: ReactNode;
  /**
   * Transparent hit-area bridge height (px) above the panel so moving the
   * pointer across a small visual gap keeps hover intact. Defaults to `8`.
   */
  bridgeGap?: number;
  /**
   * Optional portal mount target. When omitted, the panel renders inline
   * inside the relative wrapper; pass `document.body` or a stable container to
   * escape ancestor `overflow: hidden` clipping.
   */
  portalContainer?: Element | DocumentFragment | null;
  /** Additional CSS class name on the outer wrapper. */
  className?: string;
  /** Additional CSS class name on the floating panel. */
  panelClassName?: string;
  /** Additional inline styles on the floating panel. */
  panelStyle?: CSSProperties;
  /** Optional test identifier forwarded to the floating panel. */
  'data-testid'?: string;
}

/**
 * Hover-triggered floating surface with a built-in delayed-close safety window
 * and transparent pointer bridge so users can move into the panel reliably.
 */
export function HoverPopoverSurface({
  trigger,
  children,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  openDelay,
  closeDelay = 150,
  disabled,
  bridgeGap = 8,
  portalContainer,
  className,
  panelClassName,
  panelStyle,
  'data-testid': dataTestId,
}: HoverPopoverSurfaceProps) {
  const {open, triggerProps, panelProps} = useHoverBridge({
    open: controlledOpen,
    defaultOpen,
    onOpenChange,
    openDelay,
    closeDelay,
    disabled,
  });

  const panelNode = open ? (
    <div
      className={panelClassName}
      data-hover-popover-panel=""
      data-testid={dataTestId}
      style={{
        position: 'relative',
        marginTop: bridgeGap,
        ...panelStyle,
      }}
      {...panelProps}>
      {bridgeGap > 0 ? (
        <span
          aria-hidden="true"
          data-hover-bridge=""
          style={{
            position: 'absolute',
            top: -bridgeGap,
            left: 0,
            right: 0,
            height: bridgeGap,
            background: 'transparent',
          }}
        />
      ) : null}
      {children}
    </div>
  ) : null;

  return (
    <div
      className={className}
      data-hover-popover-root=""
      style={{position: 'relative', display: 'inline-block'}}>
      <div data-hover-popover-trigger="" {...triggerProps}>
        {trigger}
      </div>
      {panelNode ? (
        portalContainer ? (
          <FloatingPortal container={portalContainer}>
            {panelNode}
          </FloatingPortal>
        ) : (
          panelNode
        )
      ) : null}
    </div>
  );
}
