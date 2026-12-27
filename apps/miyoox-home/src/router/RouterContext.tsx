// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {useScrollNavigator} from '../components/SmoothScrollProvider';
import type {WorkId} from '../data/content';

export type PortalRoute = '/' | '/brand';

export interface PendingWorkTarget {
  workId: WorkId;
  seq: number;
}

function normalizeRoute(pathname: string): PortalRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/brand') {
    return '/brand';
  }
  return '/';
}

interface RouterContextValue {
  route: PortalRoute;
  navigate: (to: PortalRoute) => void;
  pendingWorkTarget: PendingWorkTarget | null;
  navigateToWork: (workId: WorkId) => void;
  clearPendingWork: () => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({children}: {children: ReactNode}) {
  const {scrollToTopImmediate} = useScrollNavigator();
  const [route, setRoute] = useState<PortalRoute>(() =>
    typeof window !== 'undefined'
      ? normalizeRoute(window.location.pathname)
      : '/',
  );
  const [pendingWorkTarget, setPendingWorkTarget] =
    useState<PendingWorkTarget | null>(null);
  const seqRef = useRef(0);

  const navigate = useCallback(
    (to: PortalRoute) => {
      if (typeof window === 'undefined') {
        return;
      }
      const next = normalizeRoute(to);
      if (normalizeRoute(window.location.pathname) !== next) {
        window.history.pushState(null, '', next);
      }
      setPendingWorkTarget(null);
      setRoute(next);
      scrollToTopImmediate();
    },
    [scrollToTopImmediate],
  );

  const navigateToWork = useCallback((workId: WorkId) => {
    if (typeof window === 'undefined') {
      return;
    }
    seqRef.current += 1;
    const nextTarget: PendingWorkTarget = {workId, seq: seqRef.current};
    if (normalizeRoute(window.location.pathname) !== '/') {
      window.history.pushState(null, '', '/');
      setRoute('/');
    }
    setPendingWorkTarget(nextTarget);
  }, []);

  const clearPendingWork = useCallback(() => {
    setPendingWorkTarget(null);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = normalizeRoute(window.location.pathname);
      setPendingWorkTarget(null);
      setRoute(next);
      scrollToTopImmediate();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [scrollToTopImmediate]);

  const value = useMemo<RouterContextValue>(
    () => ({
      route,
      navigate,
      pendingWorkTarget,
      navigateToWork,
      clearPendingWork,
    }),
    [route, navigate, pendingWorkTarget, navigateToWork, clearPendingWork],
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within RouterProvider');
  }
  return ctx;
}
