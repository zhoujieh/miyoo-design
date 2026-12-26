// Copyright (c) Meta Platforms, Inc. and affiliates.

import {MoonIcon, SunIcon} from '@heroicons/react/20/solid';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {springSheet} from '@zhoujieh/miyoo-design/motion';
import {useLocale} from '../i18n/LocaleContext';
import {useScrollNavigator} from './SmoothScrollProvider';

interface SiteNavbarProps {
  isDark: boolean;
  onToggleTheme: (event: ReactMouseEvent<HTMLButtonElement>) => void;
}

/** Exact Lucide Languages vector glyph matching docsite LanguageSwitcher. */
function LanguagesIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  );
}

const DARK_BAND_SELECTOR = '#works, .closing-band';
const DARK_PROBE_Y = 36;

export function SiteNavbar({isDark, onToggleTheme}: SiteNavbarProps) {
  const {scrollY} = useScroll();
  const prefersReduced = useReducedMotion();
  const {scrollToTop} = useScrollNavigator();
  const {isZh, toggleLocale} = useLocale();

  const [visible, setVisible] = useState(true);
  const [frosted, setFrosted] = useState(false);
  const [overDark, setOverDark] = useState(false);

  const prevYRef = useRef(0);
  const anchorYRef = useRef(0);

  const syncOverDark = useCallback(() => {
    if (isDark || typeof document === 'undefined') {
      setOverDark(false);
      return;
    }
    const darkBands = document.querySelectorAll(DARK_BAND_SELECTOR);
    let insideDark = false;
    for (let i = 0; i < darkBands.length; i += 1) {
      const rect = darkBands[i].getBoundingClientRect();
      if (rect.top <= DARK_PROBE_Y && rect.bottom >= DARK_PROBE_Y) {
        insideDark = true;
        break;
      }
    }
    setOverDark(prev => (prev === insideDark ? prev : insideDark));
  }, [isDark]);

  useEffect(() => {
    syncOverDark();
    window.addEventListener('resize', syncOverDark, {passive: true});
    return () => window.removeEventListener('resize', syncOverDark);
  }, [syncOverDark]);

  useMotionValueEvent(scrollY, 'change', latest => {
    const prev = prevYRef.current;
    const step = latest - prev;
    prevYRef.current = latest;

    // Reset anchor when scroll direction flips so a 4px reversal responds immediately.
    if (
      (step > 0 && latest < anchorYRef.current) ||
      (step < 0 && latest > anchorYRef.current)
    ) {
      anchorYRef.current = prev;
    }

    syncOverDark();

    if (latest < 48) {
      anchorYRef.current = latest;
      setFrosted(prevFrosted => (prevFrosted ? false : prevFrosted));
      setVisible(prevVisible => (prevVisible ? prevVisible : true));
      return;
    }

    setFrosted(prevFrosted => (prevFrosted ? prevFrosted : true));

    const delta = latest - anchorYRef.current;
    if (delta > 4) {
      anchorYRef.current = latest;
      if (latest > 72) {
        setVisible(prevVisible => (prevVisible ? false : prevVisible));
      }
    } else if (delta < -4) {
      anchorYRef.current = latest;
      setVisible(prevVisible => (prevVisible ? prevVisible : true));
    }
  });

  const handleBrandClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToTop();
  };

  const langLabel = isZh ? 'Switch to English' : '切换为中文';
  const themeLabel = isZh
    ? isDark
      ? '切换为浅色宣纸主题'
      : '切换为深色暗梅主题'
    : isDark
      ? 'Switch to light theme'
      : 'Switch to dark theme';

  return (
    <motion.header
      className="site-header-outer"
      data-frosted={frosted}
      data-hidden={!visible}
      data-over-dark={overDark}
      initial={false}
      animate={
        visible
          ? {y: '0%', opacity: 1}
          : {y: prefersReduced ? '0%' : '-100%', opacity: 0}
      }
      transition={prefersReduced ? {duration: 0} : springSheet}>
      <div className="site-header-bar">
        <a
          href="#top"
          className="brand-anchor"
          aria-label={isZh ? 'MiYoo 首页' : 'MiYoo Home'}
          onClick={handleBrandClick}>
          <span className="miyoo-brand-mark" aria-hidden="true" />
        </a>

        <div className="header-actions">
          <button
            type="button"
            className="nav-icon-toggle"
            data-language-switcher=""
            onClick={toggleLocale}
            aria-label={langLabel}
            title={langLabel}>
            <LanguagesIcon />
          </button>

          <button
            type="button"
            className="nav-icon-toggle theme-toggle"
            onClick={onToggleTheme}
            aria-label={themeLabel}
            title={themeLabel}>
            {isDark ? (
              <SunIcon width={15} height={15} aria-hidden="true" />
            ) : (
              <MoonIcon width={14} height={14} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </motion.header>
  );
}
