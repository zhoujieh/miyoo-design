// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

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
import {DualArrowIcon} from './ActionButton';
import {AnimatedBackground} from './oss/AnimatedBackground';
import {useScrollNavigator} from './SmoothScrollProvider';

interface SiteNavbarProps {
  isDark: boolean;
  onToggleTheme: (event: ReactMouseEvent<HTMLButtonElement>) => void;
}

export function SiteNavbar({isDark, onToggleTheme}: SiteNavbarProps) {
  const {scrollY} = useScroll();
  const prefersReduced = useReducedMotion();
  const {scrollToTop, scrollToTarget, scrollToWorkIndex} = useScrollNavigator();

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
            aria-label="MiYoo 首页"
            onClick={handleBrandClick}>
            <span
              className="miyoo-brand-lockup miyoo-brand-lockup-en navbar-brand-lockup"
              aria-hidden="true"
            />
          </a>

          <nav className="header-nav-desktop" aria-label="主导航">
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
                <span>产品</span>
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
                架构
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
                <span>设计系统</span>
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
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label={isDark ? '切换为浅色宣纸主题' : '切换为深色暗梅主题'}
              title={isDark ? '切换为浅色主题' : '切换为深色主题'}>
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
              aria-label={mobileOpen ? '关闭导航菜单' : '打开导航菜单'}
              onClick={() => setMobileOpen(prev => !prev)}>
              {mobileOpen ? (
                <XMarkIcon width={18} height={18} aria-hidden="true" />
              ) : (
                <Bars3Icon width={18} height={18} aria-hidden="true" />
              )}
            </button>
          </div>
        </motion.div>

        {/* Desktop Spring-Expanding Products Popover */}
        <AnimatePresence>
          {productsOpen ? (
            <motion.div
              role="menu"
              aria-label="MiYoo 产品速览"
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
                        <span className="nav-product-name">{work.name}</span>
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
                    <span className="mobile-nav-work-name">{work.name}</span>
                    <DualArrowIcon size={13} />
                  </button>
                ))}
              </div>

              <div className="mobile-nav-links">
                <a
                  href="#architecture"
                  className="mobile-nav-link"
                  onClick={handleJumpArch}>
                  <span>站点架构</span>
                  <DualArrowIcon size={13} />
                </a>
                <a
                  href="https://design.miyoox.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-nav-link"
                  onClick={() => setMobileOpen(false)}>
                  <span>设计系统</span>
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
