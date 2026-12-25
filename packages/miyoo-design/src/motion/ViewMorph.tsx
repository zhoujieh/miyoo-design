// Copyright (c) MiYoo.

import type {CSSProperties, HTMLAttributes, ReactNode} from 'react';

export interface ViewMorphResult {
  /** Whether the native View Transitions API executed the update. */
  usedNativeTransition: boolean;
  /** Resolves when the transition finishes (or immediately on fallback). */
  finished: Promise<void>;
}

export interface StartViewMorphOptions {
  /** Skip native transition and apply the DOM update synchronously. */
  reducedMotion?: boolean;
  /** Optional callback fired when falling back to an instant update. */
  onFallback?: () => void;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => {
    finished: Promise<void>;
  };
};

/** Returns true when the current environment supports `document.startViewTransition`. */
export function supportsViewTransition(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return (
    typeof (document as DocumentWithViewTransition).startViewTransition ===
    'function'
  );
}

function prefersSystemReducedMotion(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Trigger a cross-view morph using `document.startViewTransition`, gracefully
 * falling back to a direct synchronous update when unsupported or when reduced
 * motion is enabled.
 */
export function startViewMorph(
  update: () => void | Promise<void>,
  options: StartViewMorphOptions = {},
): ViewMorphResult {
  const shouldSkip = options.reducedMotion ?? prefersSystemReducedMotion();

  if (shouldSkip || !supportsViewTransition()) {
    const result = update();
    options.onFallback?.();
    return {
      usedNativeTransition: false,
      finished: Promise.resolve(result),
    };
  }

  try {
    const doc = document as DocumentWithViewTransition;
    const transition = doc.startViewTransition!(update);
    return {
      usedNativeTransition: true,
      finished: Promise.resolve(transition?.finished).catch(() => {}),
    };
  } catch {
    const result = update();
    options.onFallback?.();
    return {
      usedNativeTransition: false,
      finished: Promise.resolve(result),
    };
  }
}

export interface ViewMorphProps extends HTMLAttributes<HTMLDivElement> {
  /** Unique `view-transition-name` binding source and destination views. */
  name: string;
  /** When false, omits `viewTransitionName` to avoid duplicate-name collisions. */
  active?: boolean;
  /** Optional class name. */
  className?: string;
  /** Additional inline styles. */
  style?: CSSProperties;
  children?: ReactNode;
}

/**
 * Declarative container binding `view-transition-name` so cards, thumbnails,
 * and detail views morph seamlessly across `startViewMorph` transitions.
 */
export function ViewMorph({
  name,
  active = true,
  style,
  children,
  ...props
}: ViewMorphProps) {
  const morphStyle: CSSProperties = {
    ...(active ? {viewTransitionName: name} : {}),
    ...style,
  };

  return (
    <div
      data-view-morph={name}
      data-view-morph-active={active ? 'true' : 'false'}
      style={morphStyle}
      {...props}>
      {children}
    </div>
  );
}
