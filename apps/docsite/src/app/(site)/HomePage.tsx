// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useEffect, useRef, type ReactNode, type Ref} from 'react';
import * as stylex from '@stylexjs/stylex';
import {VStack} from '@astryxdesign/core/Layout';
import {spacingVars} from '@astryxdesign/core/theme/tokens.stylex';
import {
  MiyooHeroContentBody,
  MiyooHeroFloatingDock,
  MiyooHeroFluidCanvas,
  MiyooHeroPointerSurface,
  MiyooHeroProvider,
} from './_landing/miyoo/MiyooHeroStage';
import {MiyooHomeSections} from './_landing/miyoo/MiyooHomeSections';

const HERO_BAND_HEIGHT = 820;

const styles = stylex.create({
  // Wraps hero + showcase so the pin-and-cover stays bounded to this container
  // (never pinned through the footer, preserving native macOS/mobile overscroll).
  heroScope: {
    position: 'relative',
    zIndex: 0,
    isolation: 'isolate',
    backgroundColor: 'var(--color-background-body)',
    '--hero-gap': 'calc(var(--spacing-12) * 2)',
  },
  // Bounded full-height rail for the fluid canvas backdrop layer.
  backdropRail: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
  },
  backdropStickyBox: {
    position: {
      default: 'relative',
      '@media (min-width: 1024px)': 'sticky',
    },
    top: {
      default: 0,
      '@media (min-width: 1024px)': 'var(--appshell-header-height, 0px)',
    },
    height: {
      default: 'var(--hero-content-height, 700px)',
      '@media (min-width: 1024px)': `calc(${HERO_BAND_HEIGHT}px - var(--appshell-header-height, 0px))`,
    },
    width: '100%',
  },
  // Bounded full-height rail for the desktop floating dual-theme stack card.
  cardsRail: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
  },
  cardsStickyBox: {
    position: {
      default: 'relative',
      '@media (min-width: 1024px)': 'sticky',
    },
    top: {
      default: 0,
      '@media (min-width: 1024px)': 'var(--appshell-header-height, 0px)',
    },
    height: {
      default: 0,
      '@media (min-width: 1024px)': `calc(${HERO_BAND_HEIGHT}px - var(--appshell-header-height, 0px))`,
    },
    width: '100%',
    maxWidth: 1440,
    marginInline: 'auto',
  },
  // Desktop: absolute rail spanning heroScope so sticky heroContent pins for
  // the full pin-and-cover handoff. Narrow: static in-flow container.
  heroContentRail: {
    position: {
      default: 'static',
      '@media (min-width: 1024px)': 'absolute',
    },
    inset: {
      default: 'auto',
      '@media (min-width: 1024px)': 0,
    },
  },
  // Sticky hero text container (never position: fixed).
  heroContent: {
    position: {
      default: 'relative',
      '@media (min-width: 1024px)': 'sticky',
    },
    top: {
      default: 0,
      '@media (min-width: 1024px)': 'var(--appshell-header-height, 0px)',
    },
    height: {
      default: 'auto',
      '@media (min-width: 1024px)': `calc(${HERO_BAND_HEIGHT}px - var(--appshell-header-height, 0px))`,
    },
    justifyContent: 'flex-start',
    paddingBlockStart: {
      default: 'calc(var(--spacing-8) + var(--spacing-4))',
      '@media (min-width: 768px)': 'calc(var(--spacing-10) + var(--spacing-4))',
      '@media (min-width: 1024px)': 'clamp(56px, 7.5vh, 96px)',
    },
    paddingBlockEnd: {
      default: 'clamp(150px, 28vw, 250px)',
      '@media (min-width: 1024px)': spacingVars['--spacing-10'],
    },
    width: '100%',
    marginInline: 'auto',
    paddingInline: spacingVars['--spacing-4'],
    boxSizing: 'border-box',
    zIndex: 0,
  },
  heroSpacer: {
    height: {
      default: 0,
      '@media (min-width: 1024px)': HERO_BAND_HEIGHT,
    },
  },
  // Tonal Softfocus surface that glides smoothly over the pinned hero stage.
  // Uses overflow: 'clip' (never 'hidden') so inner sticky stages pin cleanly.
  showcaseOverlay: {
    position: 'relative',
    zIndex: 0,
    isolation: 'isolate',
    overflow: 'clip',
    borderTopLeftRadius: '36px',
    borderTopRightRadius: '36px',
    backgroundColor: 'var(--color-background-body)',
    boxShadow: 'light-dark(none, 0 -20px 52px -16px rgba(0, 0, 0, 0.45))',
    paddingBlockStart: 'calc(var(--spacing-12) * 1.4)',
    paddingBlockEnd: spacingVars['--spacing-12'],
    paddingInline: spacingVars['--spacing-5'],
    gap: 'var(--astryx-marketing-section-gap)',
  },
});

function HeroReelBackdrop() {
  return (
    <div {...stylex.props(styles.backdropRail)} aria-hidden="true">
      <div {...stylex.props(styles.backdropStickyBox)}>
        <MiyooHeroFluidCanvas />
      </div>
    </div>
  );
}

function HeroReelCards() {
  return (
    <div {...stylex.props(styles.cardsRail)}>
      <div {...stylex.props(styles.cardsStickyBox)}>
        <MiyooHeroFloatingDock />
      </div>
    </div>
  );
}

function HeroContent({
  contentRef,
  coreComponentCount,
}: {
  contentRef: Ref<HTMLElement>;
  coreComponentCount: number;
}) {
  return (
    <VStack
      ref={contentRef}
      data-home-page="true"
      align="stretch"
      xstyle={styles.heroContent}>
      <MiyooHeroContentBody coreComponentCount={coreComponentCount} />
    </VStack>
  );
}

export function HomePage({
  coreComponentCount,
}: {
  /** Public Core components, rounded down to the nearest 10. */
  coreComponentCount: number;
  templatesPreview?: ReactNode;
  themesStore?: ReactNode;
}) {
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const heroScopeRef = useRef<HTMLDivElement | null>(null);
  const heroContentRef = useRef<HTMLElement | null>(null);

  // Sync narrow-viewport hero height so the rounded fluid backdrop wraps the
  // in-flow hero content + dual-theme card cleanly without clipping.
  useEffect(() => {
    const scope = heroScopeRef.current;
    const content = heroContentRef.current;
    if (!scope || !content) {
      return;
    }
    const setVar = () => {
      const total = content.getBoundingClientRect().height;
      scope.style.setProperty(
        '--hero-content-height',
        `${Math.max(540, Math.ceil(total))}px`,
      );
    };
    setVar();
    const ro = new ResizeObserver(setVar);
    ro.observe(content);
    window.addEventListener('resize', setVar, {passive: true});
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', setVar);
    };
  }, []);

  // Switch SharedTopNav from transparent hero glass to frosted surface bar
  // once showcaseOverlay reaches the header seam. Batched via rAF with cached
  // navHeight and state diffing to eliminate scroll layout thrashing.
  useEffect(() => {
    const el = showcaseRef.current;
    if (!el) {
      return;
    }

    let cachedNavHeight = 64;
    let isSurface = false;
    let rafId: number | null = null;

    function measureNavHeight() {
      const raw = getComputedStyle(document.documentElement).getPropertyValue(
        '--appshell-header-height',
      );
      cachedNavHeight = parseFloat(raw) || 64;
    }

    function applyNavMode() {
      rafId = null;
      if (!el) {
        return;
      }
      const nextSurface =
        window.scrollY > 12 ||
        el.getBoundingClientRect().top <= cachedNavHeight;
      if (nextSurface === isSurface) {
        return;
      }
      isSurface = nextSurface;
      if (isSurface) {
        document.body.setAttribute('data-nav-mode', 'surface');
      } else {
        document.body.removeAttribute('data-nav-mode');
      }
    }

    function scheduleCheck() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyNavMode);
      }
    }

    function handleResize() {
      measureNavHeight();
      scheduleCheck();
    }

    measureNavHeight();
    applyNavMode();
    window.addEventListener('scroll', scheduleCheck, {passive: true});
    window.addEventListener('resize', handleResize, {passive: true});

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', handleResize);
      document.body.removeAttribute('data-nav-mode');
    };
  }, []);

  return (
    <div ref={heroScopeRef} {...stylex.props(styles.heroScope)}>
      <MiyooHeroProvider scopeRef={heroScopeRef}>
        <div {...stylex.props(styles.heroSpacer)} aria-hidden="true" />
        <HeroReelBackdrop />
        <HeroReelCards />
        <div {...stylex.props(styles.heroContentRail)}>
          <MiyooHeroPointerSurface>
            <HeroContent
              contentRef={heroContentRef}
              coreComponentCount={coreComponentCount}
            />
          </MiyooHeroPointerSurface>
        </div>
      </MiyooHeroProvider>
      <VStack ref={showcaseRef} xstyle={styles.showcaseOverlay}>
        <MiyooHomeSections coreComponentCount={coreComponentCount} />
      </VStack>
    </div>
  );
}
