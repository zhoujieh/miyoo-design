// Copyright (c) MiYoo.

'use client';

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEventHandler,
  type PointerEventHandler,
  type RefObject,
} from 'react';
import {useReducedMotionConfig, type Transition} from 'motion/react';
import {resolveMiYooTransition} from './tokens.js';

/** Default spring physics for omnidirectional hover highlight pill tracking. */
export const SLIDING_HIGHLIGHT_SPRING = {
  type: 'spring',
  stiffness: 580,
  damping: 42,
  mass: 0.45,
} as const satisfies Transition;

const DEFAULT_ITEM_SELECTOR =
  'button, a, [role="option"], [role="radio"], [role="menuitem"], [role="tab"]';

export interface SlidingHighlightRect {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
}

export interface UseSlidingHighlightOptions {
  /** Selector for interactive hover targets inside the container. */
  itemSelector?: string;
  /** Custom predicate returning true when an item is selected (hides hover pill). */
  isSelected?: (element: HTMLElement) => boolean;
  /** Spring transition override. Defaults to `SLIDING_HIGHLIGHT_SPRING`. */
  transition?: Transition;
  /** Whether sliding hover tracking is active. Defaults to `true`. */
  enabled?: boolean;
}

export interface UseSlidingHighlightResult<
  T extends HTMLElement = HTMLElement,
> {
  /** Ref attached to the relatively positioned container element. */
  containerRef: RefObject<T | null>;
  /** Props spread onto the container to wire tracking and set `data-has-pill="true"`. */
  containerProps: {
    'data-has-pill': 'true' | undefined;
    onPointerMove: PointerEventHandler<T>;
    onPointerLeave: PointerEventHandler<T>;
    onFocusCapture: FocusEventHandler<T>;
    onBlurCapture: FocusEventHandler<T>;
  };
  /** Animated highlight pill geometry and opacity (`x`, `y`, `width`, `height`, `opacity`). */
  rect: SlidingHighlightRect;
  /** Effective transition respecting `prefers-reduced-motion`. */
  transition: Transition;
  /** True while the pill is visible over an unselected item. */
  isVisible: boolean;
  /** True when reduced motion is active in the current context. */
  prefersReducedMotion: boolean;
  /** Imperatively move the highlight pill to an item element (or `null` to hide). */
  highlightElement: (element: HTMLElement | null) => void;
  /** Imperatively hide the highlight pill. */
  hide: () => void;
  /** Convenience props spread onto a `<motion.span>` or `<motion.div>` pill layer. */
  pillProps: {
    'aria-hidden': true;
    'data-sliding-highlight': '';
    initial: false;
    animate: SlidingHighlightRect;
    transition: Transition;
    style: CSSProperties;
  };
}

function defaultIsSelected(element: HTMLElement): boolean {
  const dataSelected = element.getAttribute('data-selected');
  if (dataSelected !== null && dataSelected !== 'false') {
    return true;
  }
  return (
    element.getAttribute('aria-selected') === 'true' ||
    element.getAttribute('aria-pressed') === 'true' ||
    element.getAttribute('aria-checked') === 'true' ||
    element.getAttribute('aria-current') === 'true' ||
    element.getAttribute('aria-current') === 'page' ||
    element.getAttribute('data-active') === 'true'
  );
}

function isDisabledItem(element: HTMLElement): boolean {
  return (
    element.getAttribute('aria-disabled') === 'true' ||
    element.hasAttribute('disabled')
  );
}

const INITIAL_RECT: SlidingHighlightRect = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  opacity: 0,
};

const BASE_PILL_STYLE: CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  pointerEvents: 'none',
  zIndex: 0,
  borderRadius: 'inherit',
  willChange: 'transform, width, height, opacity',
};

/**
 * Omnidirectional sliding hover highlight hook for vertical lists, horizontal
 * bars, and 2D grids. Tracks `x`, `y`, `width`, `height`, and `opacity` with
 * spring physics (`stiffness: 580, damping: 42, mass: 0.45`), respects
 * `prefers-reduced-motion`, and fades to `opacity: 0` on selected items to
 * avoid double-layered hover backgrounds.
 */
export function useSlidingHighlight<T extends HTMLElement = HTMLElement>({
  itemSelector = DEFAULT_ITEM_SELECTOR,
  isSelected = defaultIsSelected,
  transition = SLIDING_HIGHLIGHT_SPRING,
  enabled = true,
}: UseSlidingHighlightOptions = {}): UseSlidingHighlightResult<T> {
  const containerRef = useRef<T | null>(null);
  const [rect, setRect] = useState<SlidingHighlightRect>(INITIAL_RECT);
  const prefersReducedMotion = Boolean(useReducedMotionConfig());

  const effectiveTransition = useMemo(
    () => resolveMiYooTransition(transition, prefersReducedMotion),
    [transition, prefersReducedMotion],
  );

  const hide = useCallback(() => {
    setRect(prev => (prev.opacity === 0 ? prev : {...prev, opacity: 0}));
  }, []);

  const highlightElement = useCallback(
    (element: HTMLElement | null) => {
      const container = containerRef.current;
      if (!enabled || !container || !element || !container.contains(element)) {
        hide();
        return;
      }
      if (isDisabledItem(element) || isSelected(element)) {
        hide();
        return;
      }
      const containerRect = container.getBoundingClientRect();
      const itemRect = element.getBoundingClientRect();
      const next: SlidingHighlightRect = {
        x:
          itemRect.left -
          containerRect.left +
          container.scrollLeft -
          container.clientLeft,
        y:
          itemRect.top -
          containerRect.top +
          container.scrollTop -
          container.clientTop,
        width: itemRect.width,
        height: itemRect.height,
        opacity: itemRect.width > 0 && itemRect.height > 0 ? 1 : 0,
      };
      setRect(prev =>
        prev.x === next.x &&
        prev.y === next.y &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.opacity === next.opacity
          ? prev
          : next,
      );
    },
    [enabled, hide, isSelected],
  );

  const resolveTarget = useCallback(
    (eventTarget: EventTarget | null): HTMLElement | null => {
      const container = containerRef.current;
      if (!container || !(eventTarget instanceof Element)) {
        return null;
      }
      const match = eventTarget.closest<HTMLElement>(itemSelector);
      if (!match || !container.contains(match) || match === container) {
        return null;
      }
      return match;
    },
    [itemSelector],
  );

  const onPointerMove = useCallback<PointerEventHandler<T>>(
    event => {
      if (!enabled) {
        return;
      }
      highlightElement(resolveTarget(event.target));
    },
    [enabled, highlightElement, resolveTarget],
  );

  const onPointerLeave = useCallback<PointerEventHandler<T>>(() => {
    hide();
  }, [hide]);

  const onFocusCapture = useCallback<FocusEventHandler<T>>(
    event => {
      if (!enabled) {
        return;
      }
      const target = resolveTarget(event.target);
      if (target && target.matches(':focus-visible')) {
        highlightElement(target);
      }
    },
    [enabled, highlightElement, resolveTarget],
  );

  const onBlurCapture = useCallback<FocusEventHandler<T>>(
    event => {
      const container = containerRef.current;
      const next = event.relatedTarget;
      if (!container || !(next instanceof Node) || !container.contains(next)) {
        hide();
      }
    },
    [hide],
  );

  const containerProps = useMemo(
    () => ({
      'data-has-pill': enabled ? ('true' as const) : undefined,
      onPointerMove,
      onPointerLeave,
      onFocusCapture,
      onBlurCapture,
    }),
    [enabled, onPointerMove, onPointerLeave, onFocusCapture, onBlurCapture],
  );

  const pillProps = useMemo(
    () => ({
      'aria-hidden': true as const,
      'data-sliding-highlight': '' as const,
      initial: false as const,
      animate: rect,
      transition: effectiveTransition,
      style: BASE_PILL_STYLE,
    }),
    [rect, effectiveTransition],
  );

  return {
    containerRef,
    containerProps,
    rect,
    transition: effectiveTransition,
    isVisible: rect.opacity > 0,
    prefersReducedMotion,
    highlightElement,
    hide,
    pillProps,
  };
}
