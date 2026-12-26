// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {BrandMark} from './BrandMark';

import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import * as stylex from '@stylexjs/stylex';
import {
  TopNav,
  TopNavHeading,
  TopNavItem,
  TopNavRenderContext,
  useTopNavRenderMode,
} from '@astryxdesign/core/TopNav';
import {useAppShellMobile} from '@astryxdesign/core/AppShell';
import {MobileNav} from '@astryxdesign/core/MobileNav';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack} from '@astryxdesign/core/Layout';
import {spacingVars} from '@astryxdesign/core/theme/tokens.stylex';
import {Search, Sun, Moon, Menu} from 'lucide-react';
import {Text} from '@astryxdesign/core/Text';
import {useThemeMode} from '../app/providers';
import {trackSearch, trackClickCta} from '../lib/analytics';
import {useAppShellHeaderHeight} from '../lib/useAppShellHeaderHeight';
import {warmSearch, whenIdle} from '../lib/searchWarmup';
import {useLocale} from './LocaleProvider';
import {LanguageSwitcher} from './LanguageSwitcher';
import {getBrandCopy} from '../lib/miyooBrand';

type SearchPaletteModule = typeof import('./SearchPalette');
let searchPaletteModule: Promise<SearchPaletteModule> | undefined;

/** The palette's code, requested once; a failed load is tried again. */
function loadSearchPalette(): Promise<SearchPaletteModule> {
  searchPaletteModule ??= import('./SearchPalette').catch(error => {
    searchPaletteModule = undefined;
    throw error;
  });
  return searchPaletteModule;
}

const LazySearchPalette = lazy(() =>
  loadSearchPalette().then(module => ({default: module.SearchPalette})),
);

/**
 * Get search ready before the reader types: start the search server (throttled
 * per tab) and load the palette's code, so the first query waits for neither.
 */
function prepareSearch() {
  warmSearch();
  loadSearchPalette().catch(() => {});
}

// Responsive helpers. Keep a CSS-controlled hamburger in the server HTML;
// when AppShell switches to mobile-bar mode, its automatic toggle takes over.
// Match AppShell's default md breakpoint: equality belongs to desktop.
// Negate min-width so StyleX does not lower '<' to a rounded 767.99px bound.
const MOBILE_BREAKPOINT = '@media not (min-width: 768px)';

const styles = stylex.create({
  desktopNav: {
    display: {
      default: 'flex',
      [MOBILE_BREAKPOINT]: 'none',
    },
    alignItems: 'center',
    gap: spacingVars['--spacing-1'],
  },
  desktopOnly: {
    display: {
      default: 'inline-flex',
      [MOBILE_BREAKPOINT]: 'none',
    },
    alignItems: 'center',
    gap: spacingVars['--spacing-0-5'],
  },
  mobileToggle: {
    display: {
      default: 'none',
      [MOBILE_BREAKPOINT]: 'flex',
    },
    alignItems: 'center',
  },
  drawerItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacingVars['--spacing-0-5'],
  },
  // Theme-toggle icons. Both Moon and Sun are always in the DOM; while the mode
  // is still unresolved ('system'), a pure CSS prefers-color-scheme query decides
  // which one shows so the first paint matches the OS — otherwise the icon starts
  // as Moon (resolvedMode's 'light' default) and visibly swaps to Sun on a
  // dark-OS machine after hydration. Once the mode resolves to a concrete value
  // (OS-detected or a manual toggle) React forces the icon explicitly; for the
  // OS-following case that matches what the media query already showed, so
  // nothing visibly changes.
  moonWhenSystem: {
    display: {
      default: 'inline-flex',
      '@media (prefers-color-scheme: dark)': 'none',
    },
  },
  sunWhenSystem: {
    display: {
      default: 'none',
      '@media (prefers-color-scheme: dark)': 'inline-flex',
    },
  },
  iconShown: {display: 'inline-flex'},
  iconHidden: {display: 'none'},
});

// Primary navigation links, shared by the desktop bar and the mobile drawer.
const NAV_ITEMS: ReadonlyArray<{
  key: string;
  label: string;
  href: string;
  external?: boolean;
}> = [
  {key: 'docs', label: 'Docs', href: '/docs/getting-started'},
  {key: 'components', label: 'Components', href: '/components'},
  {key: 'templates', label: 'Templates', href: '/templates'},
  {key: 'themes', label: 'Themes', href: '/themes'},
  {key: 'playground', label: 'Playground', href: '/playground'},
  {
    key: 'brand',
    label: 'Brand',
    href: 'https://miyoox.com/brand',
    external: true,
  },
];

export function SharedTopNav() {
  const {t, locale} = useLocale();
  const brandName = getBrandCopy(locale).siteName;
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hasLoadedSearch, setHasLoadedSearch] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const {mode, themeMode, toggleMode} = useThemeMode();
  // Enabled describes drawer ownership, not whether its automatic hamburger
  // has rendered yet. During SSR AppShell still renders the desktop top bar.
  const {
    isMobileNavEnabled,
    isMobileNavOpen,
    mobileNavId,
    openMobileNav,
    closeMobileNav,
  } = useAppShellMobile();
  const renderMode = useTopNavRenderMode();
  const navRef = useRef<HTMLElement>(null);
  useAppShellHeaderHeight(navRef);

  // Unified site-wide scroll state for the progressive frosted top nav veil:
  // completely transparent at rest (scrollY <= 8) on every page, smoothly
  // revealing the feathered blur veil as soon as scrolling begins.
  useEffect(() => {
    if (renderMode === 'drawer') {
      return;
    }
    let rafId: number | null = null;
    let isScrolled = false;

    const syncScroll = () => {
      rafId = null;
      const next = window.scrollY > 8;
      if (next === isScrolled) {
        return;
      }
      isScrolled = next;
      if (isScrolled) {
        document.body.setAttribute('data-nav-scrolled', 'true');
      } else {
        document.body.removeAttribute('data-nav-scrolled');
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncScroll);
      }
    };

    syncScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScroll);
      document.body.removeAttribute('data-nav-scrolled');
    };
  }, [pathname, renderMode]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        trackSearch({target: 'open'});
        prepareSearch();
        setHasLoadedSearch(true);
        setIsSearchOpen(true);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Synchronizes with the browser's idle scheduler: most readers open Search
  // seconds after a page loads, so once the page is idle, get search ready and
  // their first query does not wait on a cold start. Cleanup cancels the idle
  // callback. The warm-up request itself belongs to the tab, not this nav
  // (lib/searchWarmup.ts throttles it per tab), so a StrictMode replay or a
  // remount sends no second request.
  useEffect(() => whenIdle(prepareSearch), []);

  // Determine active nav item
  const getActiveItem = () => {
    if (
      pathname === '/docs' ||
      pathname.startsWith('/docs/') ||
      pathname.startsWith('/changelog')
    ) {
      return 'docs';
    }
    if (pathname.startsWith('/templates')) {
      return 'templates';
    }
    if (pathname.startsWith('/themes')) {
      return 'themes';
    }
    if (pathname.startsWith('/motion')) {
      return 'motion';
    }
    if (pathname.startsWith('/components')) {
      return 'components';
    }
    if (pathname.startsWith('/playground')) {
      return 'playground';
    }
    return undefined;
  };

  const navLinks = (onNavigate?: () => void) =>
    NAV_ITEMS.map(item => (
      <TopNavItem
        key={item.key}
        label={t(item.label)}
        href={item.href}
        as={item.external ? 'a' : undefined}
        target={item.external ? '_blank' : undefined}
        rel={item.external ? 'noopener noreferrer' : undefined}
        isSelected={getActiveItem() === item.key}
        onClick={onNavigate}
      />
    ));

  // Secondary actions remain accessible in the full-screen mobile drawer.
  const drawerNavLinks = (onNavigate?: () => void) => navLinks(onNavigate);

  return (
    <>
      <TopNav
        ref={navRef}
        label={t('MiYoo Design navigation')}
        heading={
          <TopNavHeading
            logo={<BrandMark height={28} />}
            logoLabel={brandName}
            headingHref="/"
          />
        }
        centerContent={
          renderMode === 'drawer' ? (
            // Bare items — AppShell's drawer supplies its own vertical list;
            // the desktopNav wrapper would hide them (display:none) here.
            <>{drawerNavLinks(closeMobileNav)}</>
          ) : (
            <div {...stylex.props(styles.desktopNav)}>{navLinks()}</div>
          )
        }
        endContent={
          <HStack gap={1}>
            <HStack gap={0.5}>
              <Button
                label={t('Search')}
                tooltip={t('Search')}
                variant="ghost"
                isIconOnly
                icon={<Search size={20} />}
                onPointerEnter={prepareSearch}
                onFocus={prepareSearch}
                onClick={() => {
                  trackSearch({target: 'open'});
                  prepareSearch();
                  setHasLoadedSearch(true);
                  setIsSearchOpen(true);
                }}
              />
              <Button
                label={
                  mode === 'light'
                    ? t('Switch to dark mode')
                    : t('Switch to light mode')
                }
                tooltip={
                  mode === 'light'
                    ? t('Switch to dark mode')
                    : t('Switch to light mode')
                }
                variant="ghost"
                isIconOnly
                icon={
                  <>
                    <Moon
                      size={20}
                      {...stylex.props(
                        themeMode === 'system'
                          ? styles.moonWhenSystem
                          : mode === 'light'
                            ? styles.iconShown
                            : styles.iconHidden,
                      )}
                    />
                    <Sun
                      size={20}
                      {...stylex.props(
                        themeMode === 'system'
                          ? styles.sunWhenSystem
                          : mode === 'dark'
                            ? styles.iconShown
                            : styles.iconHidden,
                      )}
                    />
                  </>
                }
                onClick={toggleMode}
              />
              <LanguageSwitcher compact />
            </HStack>
            <span {...stylex.props(styles.desktopOnly)}>
              <Button
                label={t('Get started')}
                variant="primary"
                href="/docs/getting-started"
                onClick={() =>
                  trackClickCta({page: 'landing', target: 'get_started'})
                }
              />
            </span>
            {(!isMobileNavEnabled || renderMode === 'default') && (
              <div {...stylex.props(styles.mobileToggle)}>
                <Button
                  label={t(
                    isMobileNavEnabled ? 'Open navigation' : 'Open menu',
                  )}
                  tooltip={t('Menu')}
                  variant="ghost"
                  isIconOnly
                  icon={
                    isMobileNavEnabled ? (
                      // Match AppShell's glyph and Button-owned icon size.
                      <Icon icon="menu" color="inherit" />
                    ) : (
                      <Menu size={20} />
                    )
                  }
                  aria-expanded={
                    isMobileNavEnabled ? isMobileNavOpen : undefined
                  }
                  aria-controls={isMobileNavEnabled ? mobileNavId : undefined}
                  onClick={
                    isMobileNavEnabled
                      ? openMobileNav
                      : () => setIsMenuOpen(true)
                  }
                />
              </div>
            )}
          </HStack>
        }
      />
      {hasLoadedSearch && (
        <Suspense fallback={null}>
          <LazySearchPalette
            isOpen={isSearchOpen}
            onOpenChange={setIsSearchOpen}
          />
        </Suspense>
      )}
      {!isMobileNavEnabled && (
        <MobileNav
          isOpen={isMenuOpen}
          onOpenChange={setIsMenuOpen}
          side="end"
          label={t('MiYoo Design navigation')}
          header={
            <Text weight="bold">
              <BrandMark height={28} />
            </Text>
          }>
          <TopNavRenderContext value="drawer">
            <div {...stylex.props(styles.drawerItems)}>
              {drawerNavLinks(() => setIsMenuOpen(false))}
            </div>
          </TopNavRenderContext>
        </MobileNav>
      )}
    </>
  );
}
