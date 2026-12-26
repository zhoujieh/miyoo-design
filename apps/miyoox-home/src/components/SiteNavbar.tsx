// Copyright (c) Meta Platforms, Inc. and affiliates.

import {
  Bars3Icon,
  ChevronDownIcon,
  MoonIcon,
  SunIcon,
  XMarkIcon,
} from '@heroicons/react/20/solid';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  springMorph,
  springSheet,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
import {WORKS} from '../data/content';
import {useLocale} from '../i18n/LocaleContext';
import {DualArrowIcon} from './ActionButton';
import {AnimatedBackground} from './oss/AnimatedBackground';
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

export function SiteNavbar({isDark, onToggleTheme}: SiteNavbarProps) {
  const {scrollY} = useScroll();
  const prefersReduced = useReducedMotion();
  const {scrollToTop, scrollToTarget, scrollToWorkIndex} = useScrollNavigator();
  const {isZh, toggleLocale} = useLocale();

  const [floating, setFloating] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredWorkId, setHoveredWorkId] = useState<string | null>(null);
  const [hoveredGithub, setHoveredGithub] = useState(false);
  const [hoveredDesign, setHoveredDesign] = useState(false);

  const navShellRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useMotionValueEvent(scrollY, 'change', latest => {
    const next = latest > 48;
    setFloating(prev => (prev === next ? prev : next));
  });

  const cancelCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openProducts = () => {
    cancelCloseTimer();
    setProductsOpen(true);
  };

  const scheduleCloseProducts = () => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setProductsOpen(false);
      closeTimerRef.current = null;
    }, 150);
  };

  useEffect(() => {
    return () => cancelCloseTimer();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProductsOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const shell = navShellRef.current;
      if (shell && !shell.contains(event.target as Node)) {
        setProductsOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const handleSelectWork = (index: number) => {
    setProductsOpen(false);
    setMobileOpen(false);
    scrollToWorkIndex(index);
  };

  const handleJumpArch = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setProductsOpen(false);
    setMobileOpen(false);
    scrollToTarget('#architecture', -82);
  };

  const handleBrandClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setProductsOpen(false);
    setMobileOpen(false);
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
    <header className="site-header-outer" data-floating={floating}>
      <div ref={navShellRef} className="site-header-anchor">
        <motion.div
          className="site-header-bar"
          data-floating={floating}
          layout={!prefersReduced}
          transition={springSheet}>
          <a
            href="#top"
            className="brand-anchor"
            aria-label={isZh ? 'MiYoo 首页' : 'MiYoo Home'}
            onClick={handleBrandClick}>
            <span
              className="miyoo-brand-lockup miyoo-brand-lockup-en navbar-brand-lockup"
              aria-hidden="true"
            />
          </a>

          <nav
            className="header-nav-desktop"
            aria-label={isZh ? '主导航' : 'Primary navigation'}>
            <AnimatedBackground
              enableHover
              className="nav-mercury-pill"
              transition={springSnappy}>
              <button
                type="button"
                data-id="products"
                className="header-nav-btn"
                aria-expanded={productsOpen}
                aria-haspopup="menu"
                onMouseEnter={openProducts}
                onMouseLeave={scheduleCloseProducts}
                onClick={() => {
                  cancelCloseTimer();
                  setProductsOpen(prev => !prev);
                }}>
                <span>{isZh ? '产品' : 'Products'}</span>
                <motion.span
                  className="nav-chevron-wrap"
                  animate={{rotate: productsOpen ? 180 : 0}}
                  transition={springSnappy}
                  aria-hidden="true">
                  <ChevronDownIcon width={14} height={14} />
                </motion.span>
              </button>

              <a
                href="#architecture"
                data-id="architecture"
                className="header-nav-btn"
                onMouseEnter={() => setProductsOpen(false)}
                onClick={handleJumpArch}>
                {isZh ? '架构' : 'Architecture'}
              </a>

              <a
                href="https://design.miyoox.com"
                target="_blank"
                rel="noopener noreferrer"
                data-id="design"
                className="header-nav-btn"
                data-cursor="OPEN"
                onMouseEnter={() => {
                  setProductsOpen(false);
                  setHoveredDesign(true);
                }}
                onMouseLeave={() => setHoveredDesign(false)}>
                <span>{isZh ? '设计系统' : 'Design System'}</span>
                <DualArrowIcon active={hoveredDesign} size={13} />
              </a>
            </AnimatedBackground>
          </nav>

          <div className="header-actions">
            <a
              href="https://github.com/zhoujieh"
              target="_blank"
              rel="noopener noreferrer"
              className="header-github-link"
              data-cursor="OPEN"
              onMouseEnter={() => setHoveredGithub(true)}
              onMouseLeave={() => setHoveredGithub(false)}>
              <span>GitHub</span>
              <DualArrowIcon active={hoveredGithub} size={13} />
            </a>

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

            <button
              type="button"
              className="mobile-menu-toggle"
              aria-expanded={mobileOpen}
              aria-label={
                isZh
                  ? mobileOpen
                    ? '关闭导航菜单'
                    : '打开导航菜单'
                  : mobileOpen
                    ? 'Close navigation menu'
                    : 'Open navigation menu'
              }
              onClick={() => setMobileOpen(prev => !prev)}>
              {mobileOpen ? (
                <XMarkIcon width={18} height={18} aria-hidden="true" />
              ) : (
                <Bars3Icon width={18} height={18} aria-hidden="true" />
              )}
            </button>
          </div>
        </motion.div>

        {/* Desktop Spring-Expanding Products Popover (Standardized English Menu Copy) */}
        <AnimatePresence>
          {productsOpen ? (
            <motion.div
              role="menu"
              aria-label={isZh ? 'MiYoo 产品速览' : 'MiYoo Products'}
              className="nav-products-popover"
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={scheduleCloseProducts}
              initial={
                prefersReduced
                  ? {opacity: 0}
                  : {opacity: 0, y: -10, scale: 0.97, filter: 'blur(6px)'}
              }
              animate={
                prefersReduced
                  ? {opacity: 1}
                  : {opacity: 1, y: 0, scale: 1, filter: 'blur(0px)'}
              }
              exit={
                prefersReduced
                  ? {opacity: 0}
                  : {opacity: 0, y: -8, scale: 0.98, filter: 'blur(6px)'}
              }
              transition={springMorph}>
              <div className="nav-products-grid">
                {WORKS.map((work, index) => {
                  const isHovered = hoveredWorkId === work.id;
                  return (
                    <button
                      key={work.id}
                      type="button"
                      role="menuitem"
                      className="nav-product-item"
                      onMouseEnter={() => setHoveredWorkId(work.id)}
                      onMouseLeave={() => setHoveredWorkId(null)}
                      onFocus={() => setHoveredWorkId(work.id)}
                      onBlur={() => setHoveredWorkId(null)}
                      onClick={() => handleSelectWork(index)}>
                      <div className="nav-product-item-head">
                        <span className="nav-product-name">
                          {work.menuTitle}
                        </span>
                        <DualArrowIcon active={isHovered} size={13} />
                      </div>
                      <p className="nav-product-brief">{work.menuBrief}</p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Mobile Motion Drawer */}
        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              className="mobile-nav-drawer"
              initial={
                prefersReduced
                  ? {opacity: 0}
                  : {opacity: 0, y: -12, scale: 0.98}
              }
              animate={
                prefersReduced ? {opacity: 1} : {opacity: 1, y: 0, scale: 1}
              }
              exit={
                prefersReduced
                  ? {opacity: 0}
                  : {opacity: 0, y: -10, scale: 0.98}
              }
              transition={springSheet}>
              <div className="mobile-nav-group">
                {WORKS.map((work, index) => (
                  <button
                    key={work.id}
                    type="button"
                    className="mobile-nav-work-row"
                    onClick={() => handleSelectWork(index)}>
                    <span className="mobile-nav-work-name">
                      {work.menuTitle}
                    </span>
                    <DualArrowIcon size={13} />
                  </button>
                ))}
              </div>

              <div className="mobile-nav-links">
                <a
                  href="#architecture"
                  className="mobile-nav-link"
                  onClick={handleJumpArch}>
                  <span>{isZh ? '站点架构' : 'Architecture'}</span>
                  <DualArrowIcon size={13} />
                </a>
                <a
                  href="https://design.miyoox.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-nav-link"
                  onClick={() => setMobileOpen(false)}>
                  <span>{isZh ? '设计系统' : 'Design System'}</span>
                  <DualArrowIcon size={13} />
                </a>
                <a
                  href="https://github.com/zhoujieh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-nav-link"
                  onClick={() => setMobileOpen(false)}>
                  <span>GitHub</span>
                  <DualArrowIcon size={13} />
                </a>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
