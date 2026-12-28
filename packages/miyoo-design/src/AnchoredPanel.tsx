// Copyright (c) MiYoo.

'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {OverlayPortal} from './OverlayPortal.js';
import type {MiYooProviderProps} from './MiYooProvider.js';
import {resolveMiYooTransition, springSnappy} from './motion/tokens.js';
import {useIsomorphicLayoutEffect} from './motion/useIsomorphicLayoutEffect.js';

export type AnchoredPanelPlacement =
  | 'right-start'
  | 'right-end'
  | 'top-start'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-end';

export interface AnchorRectLike {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}

export interface AnchoredPanelProps {
  /** Controls panel visibility. */
  open: boolean;
  /** Called when the user presses Escape or clicks the backdrop. */
  onClose?: () => void;
  /** Called after the exit transition finishes. */
  onExited?: () => void;
  /** Optional ref to the trigger element used for anchor positioning. */
  anchorRef?: RefObject<HTMLElement | null>;
  /** Explicit anchor bounding rect (takes precedence over `anchorRef`). */
  anchorRect?: DOMRect | AnchorRectLike | null;
  /** Preferred side/alignment relative to the anchor. Defaults to `'right-end'`. */
  placement?: AnchoredPanelPlacement;
  /** Gap (px) between the anchor and the panel. Defaults to `8`. */
  offset?: number;
  /** Minimum margin (px) kept from viewport edges when clamping. Defaults to `12`. */
  viewportPadding?: number;
  /** Panel width (number interpreted as px). */
  width?: number | string;
  /** Maximum height before internal scrolling. Defaults to `'min(680px, calc(100dvh - 24px))'`. */
  maxHeight?: number | string;
  /** Renders a subtle dismissible scrim behind the panel. Defaults to `true`. */
  backdrop?: boolean;
  /** Accessible dialog label. */
  label?: string;
  /** DOM id forwarded to the dialog panel. */
  id?: string;
  /** Extra CSS class name on the dialog panel. */
  className?: string;
  /** Extra inline styles on the dialog panel. */
  style?: CSSProperties;
  /** Optional test identifier forwarded to the dialog panel. */
  'data-testid'?: string;
  /** Optional theme forwarded to `OverlayPortal`. */
  theme?: MiYooProviderProps['theme'];
  /** Optional color mode forwarded to `OverlayPortal`. */
  mode?: MiYooProviderProps['mode'];
  /** Optional portal container target forwarded to `OverlayPortal`. */
  portalContainer?: Element | DocumentFragment | null;
  /** Panel contents. */
  children: ReactNode;
}

interface ComputedCoords {
  top: number;
  left: number;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

function toCssDimension(
  value: number | string | undefined,
): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  return typeof value === 'number' ? `${value}px` : value;
}

function getInitialOrigin(placement: AnchoredPanelPlacement): {
  x: number;
  y: number;
} {
  switch (placement) {
    case 'right-start':
    case 'right-end':
      return {x: -6, y: 0};
    case 'top-start':
    case 'top-end':
      return {x: 0, y: 6};
    case 'bottom-start':
    case 'bottom-end':
      return {x: 0, y: -6};
  }
}

function computeAnchoredPosition({
  rect,
  panelWidth,
  panelHeight,
  viewportWidth,
  viewportHeight,
  placement,
  offset,
  viewportPadding,
}: {
  rect: AnchorRectLike | null;
  panelWidth: number;
  panelHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  placement: AnchoredPanelPlacement;
  offset: number;
  viewportPadding: number;
}): ComputedCoords {
  let rawLeft: number;
  let rawTop: number;

  if (!rect) {
    rawLeft = viewportPadding;
    rawTop = viewportHeight - panelHeight - viewportPadding;
  } else {
    switch (placement) {
      case 'right-start':
        rawLeft = rect.right + offset;
        rawTop = rect.top;
        break;
      case 'right-end':
        rawLeft = rect.right + offset;
        rawTop = rect.bottom - panelHeight;
        break;
      case 'top-start':
        rawLeft = rect.left;
        rawTop = rect.top - offset - panelHeight;
        break;
      case 'top-end':
        rawLeft = rect.right - panelWidth;
        rawTop = rect.top - offset - panelHeight;
        break;
      case 'bottom-start':
        rawLeft = rect.left;
        rawTop = rect.bottom + offset;
        break;
      case 'bottom-end':
        rawLeft = rect.right - panelWidth;
        rawTop = rect.bottom + offset;
        break;
    }
  }

  const maxLeft = Math.max(
    viewportPadding,
    viewportWidth - panelWidth - viewportPadding,
  );
  const maxTop = Math.max(
    viewportPadding,
    viewportHeight - panelHeight - viewportPadding,
  );

  return {
    left: Math.round(Math.min(Math.max(rawLeft, viewportPadding), maxLeft)),
    top: Math.round(Math.min(Math.max(rawTop, viewportPadding), maxTop)),
  };
}

/**
 * Floating anchored dialog panel that mounts inside `OverlayPortal`, adapts its
 * height naturally to content (never locked to `100dvh`), and stays clamped
 * inside the viewport safe area.
 */
export function AnchoredPanel({
  open,
  onClose,
  onExited,
  anchorRef,
  anchorRect,
  placement = 'right-end',
  offset = 8,
  viewportPadding = 12,
  width,
  maxHeight = 'min(680px, calc(100dvh - 24px))',
  backdrop = true,
  label,
  id,
  className,
  style,
  'data-testid': dataTestId,
  theme,
  mode,
  portalContainer,
  children,
}: AnchoredPanelProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [coords, setCoords] = useState<ComputedCoords>({
    top: viewportPadding,
    left: viewportPadding,
  });

  const updatePosition = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const panelEl = panelRef.current;
    const rect =
      anchorRect ??
      (anchorRef?.current ? anchorRef.current.getBoundingClientRect() : null);
    const measured = panelEl?.getBoundingClientRect();
    const numericWidth =
      typeof width === 'number' && Number.isFinite(width) ? width : undefined;
    const panelWidth =
      measured && measured.width > 0 ? measured.width : (numericWidth ?? 320);
    const panelHeight = measured && measured.height > 0 ? measured.height : 0;

    const next = computeAnchoredPosition({
      rect,
      panelWidth,
      panelHeight,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      placement,
      offset,
      viewportPadding,
    });

    setCoords(prev =>
      prev.top === next.top && prev.left === next.left ? prev : next,
    );
  }, [anchorRect, anchorRef, offset, placement, viewportPadding, width]);

  useIsomorphicLayoutEffect(() => {
    if (!open) {
      return;
    }
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open || typeof window === 'undefined') {
      return;
    }
    const handleViewportChange = () => updatePosition();
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleViewportChange);
      if (panelRef.current) {
        observer.observe(panelRef.current);
      }
      if (anchorRef?.current) {
        observer.observe(anchorRef.current);
      }
    }

    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
      observer?.disconnect();
    };
  }, [open, anchorRef, updatePosition]);

  useEffect(() => {
    if (!open || !onClose || typeof document === 'undefined') {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const origin = getInitialOrigin(placement);
  const transition = resolveMiYooTransition(springSnappy, prefersReducedMotion);
  const backdropTransition = {duration: prefersReducedMotion ? 0.08 : 0.16};

  return (
    <OverlayPortal container={portalContainer} theme={theme} mode={mode}>
      <AnimatePresence onExitComplete={onExited}>
        {open ? (
          <div className="ui-anchored-panel-layer" data-anchored-panel-layer="">
            {backdrop ? (
              <motion.div
                key="anchored-backdrop"
                className="ui-anchored-panel-backdrop"
                data-anchored-panel-backdrop=""
                aria-hidden="true"
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
                transition={backdropTransition}
                onClick={onClose}
              />
            ) : null}
            <motion.div
              key="anchored-surface"
              ref={panelRef}
              id={id}
              role="dialog"
              aria-modal={backdrop ? true : undefined}
              aria-label={label}
              data-anchored-panel=""
              data-placement={placement}
              data-testid={dataTestId}
              className={joinClasses('ui-anchored-panel', className)}
              initial={
                prefersReducedMotion
                  ? {opacity: 0}
                  : {opacity: 0, x: origin.x, y: origin.y}
              }
              animate={
                prefersReducedMotion ? {opacity: 1} : {opacity: 1, x: 0, y: 0}
              }
              exit={
                prefersReducedMotion
                  ? {opacity: 0}
                  : {opacity: 0, x: origin.x, y: origin.y}
              }
              transition={transition}
              style={{
                top: coords.top,
                left: coords.left,
                width: toCssDimension(width),
                maxHeight: toCssDimension(maxHeight),
                ...style,
              }}>
              {children}
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </OverlayPortal>
  );
}
