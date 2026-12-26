// Copyright (c) Meta Platforms, Inc. and affiliates.

import {StrictMode, useEffect, useState, type MouseEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './themes/portalTheme.css';
import './brand-mask.css';
import './styles/portal.css';
import {Theme} from '@astryxdesign/core/theme';
import {MotionConfig} from '@zhoujieh/miyoo-design/motion';
import App, {type ColorMode} from './App';
import {SmoothScrollProvider} from './components/SmoothScrollProvider';
import {LocaleProvider} from './i18n/LocaleContext';
import {RouterProvider} from './router/RouterContext';
import {portalTheme} from './themes/portal';

const THEME_STORAGE_KEY = 'miyoo-home-theme';

function readInitialMode(): ColorMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Storage may be unavailable
  }
  return 'system';
}

function Root() {
  const [mode, setMode] = useState<ColorMode>(readInitialMode);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) =>
      setSystemDark(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  }, [isDark]);

  const handleToggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme: 'light' | 'dark' = isDark ? 'light' : 'dark';

    const applyTheme = () => {
      document.documentElement.dataset.theme = nextTheme;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage write errors
      }
      setMode(nextTheme);
    };

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (typeof document.startViewTransition !== 'function' || reducedMotion) {
      applyTheme();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x =
      event.clientX === 0 && event.clientY === 0
        ? rect.left + rect.width / 2
        : event.clientX;
    const y =
      event.clientX === 0 && event.clientY === 0
        ? rect.top + rect.height / 2
        : event.clientY;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--vt-x', `${x}px`);
    rootStyle.setProperty('--vt-y', `${y}px`);
    rootStyle.setProperty('--vt-r', `${maxRadius}px`);

    document.startViewTransition(() => {
      flushSync(applyTheme);
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <Theme theme={portalTheme} mode={isDark ? 'dark' : 'light'}>
        <LocaleProvider>
          <SmoothScrollProvider>
            <RouterProvider>
              <App isDark={isDark} onToggleTheme={handleToggleTheme} />
            </RouterProvider>
          </SmoothScrollProvider>
        </LocaleProvider>
      </Theme>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
