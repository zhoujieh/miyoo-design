// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {useScrollNavigator} from '../components/SmoothScrollProvider';

export type PortalRoute = '/' | '/brand';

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
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({children}: {children: ReactNode}) {
  const {scrollToTopImmediate} = useScrollNavigator();
  const [route, setRoute] = useState<PortalRoute>(() =>
    typeof window !== 'undefined'
      ? normalizeRoute(window.location.pathname)
      : '/',
  );

  const navigate = useCallback(
    (to: PortalRoute) => {
      if (typeof window === 'undefined') {
        return;
      }
      const next = normalizeRoute(to);
      if (normalizeRoute(window.location.pathname) !== next) {
        window.history.pushState(null, '', next);
      }
      setRoute(next);
      scrollToTopImmediate();
    },
    [scrollToTopImmediate],
  );

  useEffect(() => {
    const onPopState = () => {
      const next = normalizeRoute(window.location.pathname);
      setRoute(next);
      scrollToTopImmediate();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [scrollToTopImmediate]);

  const value = useMemo<RouterContextValue>(
    () => ({route, navigate}),
    [route, navigate],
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
