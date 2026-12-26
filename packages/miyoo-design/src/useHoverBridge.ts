// Copyright (c) MiYoo.

'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEventHandler,
  type MouseEventHandler,
} from 'react';

export interface UseHoverBridgeOptions {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. Defaults to `false`. */
  defaultOpen?: boolean;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Delay (ms) before opening on pointer enter. Defaults to `0`. */
  openDelay?: number;
  /**
   * Safety window (ms) before closing on pointer leave so the user can move
   * smoothly from the trigger into the floating surface without accidental
   * dismissal. Defaults to `150`.
   */
  closeDelay?: number;
  /** Disable hover open/close transitions. Defaults to `false`. */
  disabled?: boolean;
}

export interface HoverBridgeTriggerProps {
  onMouseEnter: MouseEventHandler<HTMLElement>;
  onMouseLeave: MouseEventHandler<HTMLElement>;
  onFocus: FocusEventHandler<HTMLElement>;
  onBlur: FocusEventHandler<HTMLElement>;
  'aria-expanded': boolean;
}

export interface HoverBridgePanelProps {
  onMouseEnter: MouseEventHandler<HTMLElement>;
  onMouseLeave: MouseEventHandler<HTMLElement>;
  onFocus: FocusEventHandler<HTMLElement>;
  onBlur: FocusEventHandler<HTMLElement>;
}

export interface UseHoverBridgeResult {
  open: boolean;
  setOpen: (next: boolean) => void;
  cancelClose: () => void;
  scheduleClose: () => void;
  triggerProps: HoverBridgeTriggerProps;
  panelProps: HoverBridgePanelProps;
}

/**
 * Coordinates hover and focus state between a trigger and its floating panel
 * with a delayed close window so moving the pointer across the gap never
 * dismisses the popover prematurely.
 */
export function useHoverBridge({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openDelay = 0,
  closeDelay = 150,
  disabled = false,
}: UseHoverBridgeOptions = {}): UseHoverBridgeResult {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const scheduleOpen = useCallback(() => {
    if (disabled) {
      return;
    }
    cancelClose();
    if (openDelay <= 0) {
      setOpen(true);
      return;
    }
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current);
    }
    openTimerRef.current = setTimeout(() => {
      openTimerRef.current = null;
      setOpen(true);
    }, openDelay);
  }, [cancelClose, disabled, openDelay, setOpen]);

  const scheduleClose = useCallback(() => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    cancelClose();
    if (closeDelay <= 0) {
      setOpen(false);
      return;
    }
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setOpen(false);
    }, closeDelay);
  }, [cancelClose, closeDelay, setOpen]);

  useEffect(() => clearTimers, [clearTimers]);

  const triggerProps = useMemo<HoverBridgeTriggerProps>(
    () => ({
      onMouseEnter: scheduleOpen,
      onMouseLeave: scheduleClose,
      onFocus: scheduleOpen,
      onBlur: scheduleClose,
      'aria-expanded': open,
    }),
    [open, scheduleClose, scheduleOpen],
  );

  const panelProps = useMemo<HoverBridgePanelProps>(
    () => ({
      onMouseEnter: cancelClose,
      onMouseLeave: scheduleClose,
      onFocus: cancelClose,
      onBlur: scheduleClose,
    }),
    [cancelClose, scheduleClose],
  );

  return {
    open,
    setOpen,
    cancelClose,
    scheduleClose,
    triggerProps,
    panelProps,
  };
}
