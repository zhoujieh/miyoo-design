// Copyright (c) MiYoo.

'use client';

import {useEffect, useState, type ReactNode} from 'react';
import {createPortal} from 'react-dom';

export interface FloatingPortalProps {
  /** Content rendered inside the portal target. */
  children: ReactNode;
  /**
   * Optional mount target element. Defaults to `document.body` on the client
   * so floating overlays escape ancestor `overflow: hidden` and `transform`
   * clipping contexts.
   */
  container?: Element | DocumentFragment | null;
  /** When `true`, renders children inline without creating a portal. */
  disabled?: boolean;
}

/**
 * SSR-safe portal mount for floating overlays, popovers, and capsules so they
 * escape ancestor `overflow: hidden` or `transform` clipping contexts.
 */
export function FloatingPortal({
  children,
  container,
  disabled = false,
}: FloatingPortalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (disabled) {
    return <>{children}</>;
  }

  if (!mounted || typeof document === 'undefined') {
    return null;
  }

  const target = container ?? document.body;
  return createPortal(children, target);
}
