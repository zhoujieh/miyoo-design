// Copyright (c) MiYoo.

import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useEffect, useState, type ReactNode} from 'react';
import {MenuMorphIcon} from '../icons/Icons.js';
import {reducedMotionTransition, springSheet} from '../motion/tokens.js';

export interface SiteHeaderNavItem {
  label: string;
  href: string;
  active?: boolean;
  external?: boolean;
}

export interface SiteGlassHeaderProps {
  /** Left brand slot (e.g. SiteBrandLockup). */
  brand: ReactNode;
  /** Desktop & mobile drawer navigation links. */
  navItems?: SiteHeaderNavItem[];
  /** Custom desktop nav slot overriding `navItems`. */
  desktopNav?: ReactNode;
  /** Right utility controls slot (e.g. SiteUtilityControls). */
  actions?: ReactNode;
  /** Scroll threshold in px before enabling the feathered frosted veil. */
  frostThreshold?: number;
  /** Force frosted state regardless of scroll position. */
  frosted?: boolean;
  /** Hide bar visually while keeping DOM mounted. */
  hidden?: boolean;
  /** Switch controls/veil palette for dark hero bands underneath. */
  overDark?: boolean;
  /** Accessible label for navigation landmark. */
  navLabel?: string;
  /** Accessible label for mobile menu toggle button. */
  menuLabel?: string;
  className?: string;
}

/**
 * Floating feathered frosted glass top bar aligned with `miyoox.com`.
 * Outer header never sets `isolation: isolate` or `will-change` so `::before`
 * backdrop-filter samples scrolled content behind accurately.
 */
export function SiteGlassHeader({
  brand,
  navItems = [],
  desktopNav,
  actions,
  frostThreshold = 32,
  frosted: frostedProp,
  hidden = false,
  overDark = false,
  navLabel = '主导航',
  menuLabel = '切换菜单',
  className,
}: SiteGlassHeaderProps) {
  const reduced = Boolean(useReducedMotion());
  const [scrolledFrosted, setScrolledFrosted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (frostedProp !== undefined || typeof window === 'undefined') {
      return;
    }
    const sync = () => setScrolledFrosted(window.scrollY >= frostThreshold);
    sync();
    window.addEventListener('scroll', sync, {passive: true});
    return () => window.removeEventListener('scroll', sync);
  }, [frostThreshold, frostedProp]);

  const isFrosted = frostedProp ?? scrolledFrosted;
  const hasMobileNav = navItems.length > 0;

  return (
    <header
      className={`miyoo-site-header-outer${className ? ` ${className}` : ''}`}
      data-frosted={isFrosted}
      data-hidden={hidden}
      data-over-dark={overDark}
      data-drawer-open={drawerOpen}>
      <motion.div
        className="miyoo-site-header-bar"
        initial={false}
        animate={
          hidden
            ? {y: reduced ? '0%' : '-100%', opacity: 0}
            : {y: '0%', opacity: 1}
        }
        transition={reduced ? reducedMotionTransition : springSheet}>
        <div className="miyoo-site-header-brand">{brand}</div>

        {desktopNav ? (
          <nav className="miyoo-site-header-nav" aria-label={navLabel}>
            {desktopNav}
          </nav>
        ) : navItems.length > 0 ? (
          <nav className="miyoo-site-header-nav" aria-label={navLabel}>
            {navItems.map(item => (
              <a
                key={`${item.href}-${item.label}`}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-current={item.active ? 'page' : undefined}
                data-active={item.active ? 'true' : undefined}
                className="miyoo-site-header-nav-link">
                {item.label}
              </a>
            ))}
          </nav>
        ) : null}

        <div className="miyoo-site-header-actions">
          {actions}
          {hasMobileNav ? (
            <button
              type="button"
              className="miyoo-site-menu-trigger"
              aria-label={menuLabel}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(prev => !prev)}>
              <MenuMorphIcon open={drawerOpen} size={18} />
            </button>
          ) : null}
        </div>
      </motion.div>

      <AnimatePresence initial={false}>
        {drawerOpen && hasMobileNav ? (
          <motion.nav
            key="mobile-drawer"
            className="miyoo-site-mobile-drawer"
            aria-label={navLabel}
            initial={reduced ? {opacity: 0} : {opacity: 0, y: -8, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={reduced ? {opacity: 0} : {opacity: 0, y: -8, scale: 0.98}}
            transition={reduced ? reducedMotionTransition : springSheet}>
            {navItems.map(item => (
              <a
                key={`drawer-${item.href}-${item.label}`}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-current={item.active ? 'page' : undefined}
                onClick={() => setDrawerOpen(false)}>
                {item.label}
              </a>
            ))}
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
