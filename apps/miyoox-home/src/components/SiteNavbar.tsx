// Copyright (c) Meta Platforms, Inc. and affiliates.

import {IconButton} from '@astryxdesign/core/IconButton';
import {Theme} from '@astryxdesign/core/theme';
import {MoonIcon, SunIcon} from '@heroicons/react/20/solid';
import {springSheet, springSnappy} from '@zhoujieh/miyoo-design/motion';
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
import {BRAND_SECTION_LINKS} from '../brand/brandAssets';
import {useLocale} from '../i18n/LocaleContext';
import {useRouter} from '../router/RouterContext';
import {portalTheme} from '../themes/portal';
import {ProductLauncher} from './ProductLauncher';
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

const NAVBAR_LOCKUPS = {
  zh: {
    light: '/brand/kit/logos/lockup-zh-compact-plum.svg',
    dark: '/brand/kit/logos/lockup-zh-compact-reverse.svg',
  },
  en: {
    light: '/brand/kit/logos/lockup-en-horizontal-accented-plum.svg',
    dark: '/brand/kit/logos/lockup-en-horizontal-accented-reverse.svg',
  },
} as const;

export function SiteNavbar({isDark, onToggleTheme}: SiteNavbarProps) {
  const {scrollY} = useScroll();
  const prefersReduced = useReducedMotion();
  const {scrollToTop, scrollToTarget} = useScrollNavigator();
  const {route, navigate} = useRouter();
  const {isZh, toggleLocale} = useLocale();
  const isBrandRoute = route === '/brand';

  const [visible, setVisible] = useState(true);
  const [frosted, setFrosted] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('story');
  const [navFade, setNavFade] = useState({left: false, right: false});

  const prevYRef = useRef(0);
  const anchorYRef = useRef(0);
  const brandNavRef = useRef<HTMLDivElement | null>(null);

  const syncOverDark = useCallback(() => {
    if (isDark || isBrandRoute || typeof document === 'undefined') {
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
  }, [isDark, isBrandRoute]);

  useEffect(() => {
    prevYRef.current = window.scrollY;
    anchorYRef.current = window.scrollY;
    setVisible(true);
    setFrosted(window.scrollY >= (isBrandRoute ? 16 : 48));
    syncOverDark();
    window.addEventListener('resize', syncOverDark, {passive: true});
    return () => window.removeEventListener('resize', syncOverDark);
  }, [syncOverDark, route, isBrandRoute]);

  // Unified Scroll-Spy for /brand chapters directly inside the single top navbar.
  useEffect(() => {
    if (!isBrandRoute || typeof window === 'undefined') {
      return;
    }
    const ids = BRAND_SECTION_LINKS.map(item => item.id);
    const updateActive = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 96) {
        setActiveSectionId(ids[ids.length - 1]);
        return;
      }

      const probeY = window.innerWidth < 1080 ? 156 : 136;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) {
          continue;
        }
        if (el.getBoundingClientRect().top <= probeY) {
          current = id;
        }
      }
      setActiveSectionId(prev => (prev === current ? prev : current));
    };

    updateActive();
    window.addEventListener('scroll', updateActive, {passive: true});
    window.addEventListener('resize', updateActive, {passive: true});
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [isBrandRoute]);

  // Auto-center active chapter tab on narrow scrollable viewports.
  useEffect(() => {
    if (!isBrandRoute) {
      return;
    }
    const track = brandNavRef.current;
    if (!track || track.scrollWidth <= track.clientWidth + 4) {
      return;
    }
    const activeLink = track.querySelector<HTMLElement>(
      `[data-toc-id="${activeSectionId}"]`,
    );
    if (!activeLink) {
      return;
    }
    const left =
      activeLink.offsetLeft -
      track.clientWidth / 2 +
      activeLink.offsetWidth / 2;
    track.scrollTo({left: Math.max(0, left), behavior: 'smooth'});
  }, [activeSectionId, isBrandRoute]);

  // Track horizontal overflow fade hints on the /brand chapter rail.
  useEffect(() => {
    if (!isBrandRoute || typeof window === 'undefined') {
      setNavFade({left: false, right: false});
      return;
    }
    const track = brandNavRef.current;
    if (!track) {
      return;
    }
    const updateFade = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 2) {
        setNavFade(prev =>
          prev.left || prev.right ? {left: false, right: false} : prev,
        );
        return;
      }
      const nextLeft = track.scrollLeft > 4;
      const nextRight = track.scrollLeft < maxScroll - 4;
      setNavFade(prev =>
        prev.left === nextLeft && prev.right === nextRight
          ? prev
          : {left: nextLeft, right: nextRight},
      );
    };
    updateFade();
    track.addEventListener('scroll', updateFade, {passive: true});
    window.addEventListener('resize', updateFade, {passive: true});
    return () => {
      track.removeEventListener('scroll', updateFade);
      window.removeEventListener('resize', updateFade);
    };
  }, [isBrandRoute, isZh]);

  useMotionValueEvent(scrollY, 'change', latest => {
    const prev = prevYRef.current;
    const step = latest - prev;
    prevYRef.current = latest;

    // On /brand, keep the unified single header steadily pinned (no hide/show jitter).
    if (isBrandRoute) {
      const shouldFrost = latest >= 16;
      setFrosted(prevFrosted =>
        prevFrosted === shouldFrost ? prevFrosted : shouldFrost,
      );
      setVisible(prevVisible => (prevVisible ? prevVisible : true));
      return;
    }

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

    if (launcherOpen) {
      anchorYRef.current = latest;
      setVisible(prevVisible => (prevVisible ? prevVisible : true));
      return;
    }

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

  const handleBrandClick = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    if (isBrandRoute) {
      navigate('/');
    } else {
      scrollToTop();
    }
  };

  const handleChapterClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    id: string,
    href: string,
  ) => {
    event.preventDefault();
    setActiveSectionId(id);
    const offset = window.innerWidth < 1080 ? -112 : -84;
    scrollToTarget(href, offset);
  };

  const langLabel = isZh ? 'Switch to English' : '切换为中文';
  const themeLabel = isZh
    ? isDark
      ? '切换为浅色主题'
      : '切换为深色主题'
    : isDark
      ? 'Switch to light theme'
      : 'Switch to dark theme';

  const navControlsMode = isDark || overDark ? 'dark' : 'light';
  const navbarLockupSrc = NAVBAR_LOCKUPS[isZh ? 'zh' : 'en'][navControlsMode];

  return (
    <header
      className="site-header-outer"
      data-frosted={frosted}
      data-hidden={!visible}
      data-over-dark={overDark}
      data-brand-route={isBrandRoute}
      data-launcher-open={launcherOpen}>
      <motion.div
        className={`site-header-bar${isBrandRoute ? ' site-header-bar-brand' : ''}`}
        initial={false}
        animate={
          visible || isBrandRoute || launcherOpen
            ? {y: '0%', opacity: 1}
            : {y: prefersReduced ? '0%' : '-100%', opacity: 0}
        }
        transition={prefersReduced ? {duration: 0} : springSheet}>
        <div className="navbar-brand-group">
          <a
            href={isBrandRoute ? '/' : '#top'}
            className="brand-anchor"
            aria-label={isZh ? '米由首页' : 'MiYoo Home'}
            onClick={handleBrandClick}>
            <img
              src={navbarLockupSrc}
              alt=""
              aria-hidden="true"
              className="navbar-brand-lockup"
              draggable={false}
            />
          </a>
        </div>

        {isBrandRoute ? (
          <nav
            className="brand-header-nav"
            data-fade-left={navFade.left}
            data-fade-right={navFade.right}
            aria-label={isZh ? '品牌章节目录' : 'Brand sections'}>
            <div ref={brandNavRef} className="brand-header-nav-track">
              {BRAND_SECTION_LINKS.map(link => {
                const active = activeSectionId === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    data-toc-id={link.id}
                    data-active={active}
                    aria-current={active ? 'location' : undefined}
                    className="brand-header-nav-link"
                    onClick={event =>
                      handleChapterClick(event, link.id, link.href)
                    }>
                    {active ? (
                      <motion.span
                        layoutId="brand-header-active-pill"
                        className="brand-header-active-pill"
                        transition={
                          prefersReduced ? {duration: 0} : springSnappy
                        }
                      />
                    ) : null}
                    <span className="brand-header-nav-label">
                      {isZh ? link.zh : link.en}
                    </span>
                  </a>
                );
              })}
            </div>
          </nav>
        ) : null}

        <Theme theme={portalTheme} mode={navControlsMode}>
          <div className="header-actions">
            <IconButton
              variant="ghost"
              size="sm"
              label={langLabel}
              tooltip={langLabel}
              data-language-switcher=""
              onClick={toggleLocale}
              icon={<LanguagesIcon />}
            />

            <IconButton
              variant="ghost"
              size="sm"
              label={themeLabel}
              tooltip={themeLabel}
              onClick={onToggleTheme}
              icon={
                isDark ? (
                  <SunIcon width={16} height={16} aria-hidden="true" />
                ) : (
                  <MoonIcon width={15} height={15} aria-hidden="true" />
                )
              }
            />

            <ProductLauncher
              surfaceDark={navControlsMode === 'dark'}
              onOpenChange={setLauncherOpen}
            />
          </div>
        </Theme>
      </motion.div>
    </header>
  );
}
