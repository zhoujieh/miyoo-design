// Copyright (c) MiYoo.

'use client';

/**
 * Screen 1 — Full-Bleed Softfocus Hero Stage for MiYoo Design.
 *
 * - Clean 36px rounded translucent mist canvas with horizontal softfocus light trails
 * - Center 3D MiYoo buddy (`/brand/stickers/logo-buddy-03-focus.webp`) with pointer parallax
 * - Full-width giant translucent `MiYoó` wordmark anchored to the stage bottom edge
 * - Left two-tone high-contrast display headline + signature `>>>` capsule CTA
 * - Top-right stacked dark dual-theme live switcher (`微柚相册` / `MiYoo Canvas`)
 * - Minimalist downward scroll indicator centered below the stage
 */

import React, {
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import Link from 'next/link';
import {useLocale} from '../../../../components/LocaleProvider';
import {useThemeMode} from '../../../providers';
import {
  BlurRevealText,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from '../../../../lib/motionRuntime';
import {MiyooSilkShaderCanvas} from './MiyooSilkShaderCanvas';
import {MiyooTechWordmark} from './MiyooTechWordmark';
import css from './miyooLanding.module.css';

export type RealProductThemeId = 'miyoo' | 'canvas';

interface HeroThemeSpec {
  id: RealProductThemeId;
  nameZh: string;
  nameEn: string;
  exportName: string;
  subpathShort: string;
  importSubpath: string;
  taglineZh: string;
  taglineEn: string;
  light: {
    body: string;
    surface: string;
    accent: string;
    onAccent: string;
    ink: string;
    muted: string;
    badge: string;
  };
  dark: {
    body: string;
    surface: string;
    accent: string;
    onAccent: string;
    ink: string;
    muted: string;
    badge: string;
  };
}

export const REAL_PRODUCT_THEMES: Record<RealProductThemeId, HeroThemeSpec> = {
  miyoo: {
    id: 'miyoo',
    nameZh: '微柚相册',
    nameEn: 'MiYoo Album',
    exportName: 'miyooTheme',
    subpathShort: './themes/miyoo',
    importSubpath: '@zhoujieh/miyoo-design/themes/miyoo',
    taglineZh: '温润橄榄 · 暖宣纸阶',
    taglineEn: 'Warm Olive · Rice Paper',
    light: {
      body: '#f0f0e0',
      surface: '#ffffff',
      accent: '#3e481d',
      onAccent: '#ffffff',
      ink: '#222614',
      muted: '#5d6447',
      badge: 'rgba(62, 72, 29, 0.12)',
    },
    dark: {
      body: '#12140e',
      surface: '#1a1c14',
      accent: '#c0cba9',
      onAccent: '#181c10',
      ink: '#eef0e4',
      muted: '#9ea68b',
      badge: 'rgba(192, 203, 169, 0.16)',
    },
  },
  canvas: {
    id: 'canvas',
    nameZh: 'MiYoo Canvas',
    nameEn: 'MiYoo Canvas',
    exportName: 'canvasTheme',
    subpathShort: './themes/canvas',
    importSubpath: '@zhoujieh/miyoo-design/themes/canvas',
    taglineZh: '高密度中性锌灰工作台',
    taglineEn: 'Compact Zinc Workbench',
    light: {
      body: '#F2F2F4',
      surface: '#FFFFFF',
      accent: '#18181B',
      onAccent: '#FFFFFF',
      ink: '#18181B',
      muted: '#52525B',
      badge: 'rgba(0, 155, 255, 0.13)',
    },
    dark: {
      body: '#0E0E10',
      surface: '#18181B',
      accent: '#F4F4F5',
      onAccent: '#0E0E10',
      ink: '#F4F4F5',
      muted: '#A8A8B3',
      badge: 'rgba(61, 176, 255, 0.18)',
    },
  },
};

interface HeroStageContextValue {
  activeTheme: RealProductThemeId;
  setActiveTheme: (id: RealProductThemeId) => void;
  previewDark: boolean;
  setPreviewDark: React.Dispatch<React.SetStateAction<boolean>>;
  pointerRef: RefObject<{
    nx: number;
    ny: number;
    tx: number;
    ty: number;
    energy: number;
  }>;
  stageScale: MotionValue<number>;
  stageY: MotionValue<number>;
  stageOpacity: MotionValue<number>;
}

const HeroStageContext = createContext<HeroStageContextValue | null>(null);
HeroStageContext.displayName = 'HeroStageContext';

function useHeroStage() {
  const ctx = use(HeroStageContext);
  if (!ctx) {
    throw new Error('useHeroStage must be used inside MiyooHeroProvider');
  }
  return ctx;
}

export function MiyooHeroProvider({
  scopeRef,
  children,
}: {
  scopeRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const {mode} = useThemeMode();
  const [activeTheme, setActiveTheme] = useState<RealProductThemeId>('canvas');
  const [previewDark, setPreviewDark] = useState(false);

  useEffect(() => {
    setPreviewDark(mode === 'dark');
  }, [mode]);

  const pointerRef = useRef({
    nx: 0.54,
    ny: 0.48,
    tx: 0.54,
    ty: 0.48,
    energy: 0.18,
  });

  const {scrollYProgress} = useScroll({
    target: scopeRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.85,
  });
  const stageScale = useTransform(smoothScroll, [0, 0.3], [1, 0.96]);
  const stageY = useTransform(smoothScroll, [0, 0.3], [0, -22]);
  const stageOpacity = useTransform(smoothScroll, [0, 0.32], [1, 0.36]);

  return (
    <HeroStageContext
      value={{
        activeTheme,
        setActiveTheme,
        previewDark,
        setPreviewDark,
        pointerRef,
        stageScale,
        stageY,
        stageOpacity,
      }}>
      {children}
    </HeroStageContext>
  );
}

/**
 * Full-bleed translucent Softfocus WebGL silk stage with full-width bottom
 * `MiYoó` watermark and centered downward scroll cue.
 */
export function MiyooHeroFluidCanvas() {
  const {mode} = useThemeMode();
  const reduced = useReducedMotion();
  const {activeTheme, pointerRef, stageScale, stageY, stageOpacity} =
    useHeroStage();

  return (
    <div className={css.heroBackdropWrap}>
      <motion.div
        className={css.heroStageSurface}
        style={
          reduced
            ? undefined
            : {scale: stageScale, y: stageY, opacity: stageOpacity}
        }>
        <div className={css.heroSilkClipShell}>
          <MiyooSilkShaderCanvas
            variant="hero"
            mode={mode === 'dark' ? 'dark' : 'light'}
            accentTheme={activeTheme}
            pointerRef={pointerRef}
            className={css.fluidCanvas}
          />
        </div>

        {/* Full-width bottom interactive blueprint Tech Text wordmark */}
        <div className={css.heroWatermarkBand}>
          <MiyooTechWordmark mode={mode === 'dark' ? 'dark' : 'light'} />
        </div>
      </motion.div>

      {/* Centered minimalist scroll-down chevron below the rounded stage */}
      <div className={css.heroScrollCue} aria-hidden="true">
        <svg
          width="20"
          height="12"
          viewBox="0 0 20 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M2.5 2.5L10 9.5L17.5 2.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Desktop floating dock slot inside `cardsStickyBox`.
 * Kept exported as a lightweight no-op so `HomePage.tsx` preserves its
 * `<HeroReelCards />` overscroll containment invariant while keeping the
 * Hero stage minimalist and uncluttered.
 */
export function MiyooHeroFloatingDock() {
  return null;
}

/**
 * Left editorial two-tone H1 + concise subtitle + signature white `>>>` pill CTA.
 */
export function MiyooHeroContentBody({
  coreComponentCount: _coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  const {locale, t} = useLocale();
  const isZh = locale === 'zh-CN';
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const chipRef = useRef<HTMLSpanElement | null>(null);
  const idleLayerRef = useRef<HTMLSpanElement | null>(null);
  const copiedLayerRef = useRef<HTMLSpanElement | null>(null);
  const chipTargetW = useMotionValue(0);
  const chipSpringW = useSpring(chipTargetW, {
    stiffness: 420,
    damping: 32,
    mass: 0.72,
  });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const unsubscribe = chipSpringW.on('change', width => {
      const el = chipRef.current;
      if (el && width > 1) {
        el.style.width = `${width.toFixed(2)}px`;
      }
    });
    return unsubscribe;
  }, [chipSpringW]);

  useLayoutEffect(() => {
    const measureAndSync = (instant: boolean) => {
      const activeEl = copied ? copiedLayerRef.current : idleLayerRef.current;
      const chipEl = chipRef.current;
      if (!activeEl || !chipEl) {
        return;
      }
      const nextW = Math.ceil(activeEl.offsetWidth);
      if (nextW <= 0) {
        return;
      }
      if (instant || reduced || chipTargetW.get() <= 0) {
        chipTargetW.set(nextW);
        chipSpringW.set(nextW);
        chipEl.style.width = `${nextW}px`;
      } else {
        chipTargetW.set(nextW);
      }
    };

    measureAndSync(false);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          measureAndSync(true);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [copied, isZh, reduced, chipTargetW, chipSpringW]);

  const copyCommand = useCallback(() => {
    const cmd = 'pnpm add @zhoujieh/miyoo-design';
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 1800);
  }, []);

  const lead = isZh ? '面向真实产品' : 'One design base';
  const emphasis = isZh ? '让设计持续复用' : 'built for real products';
  const subtitle = isZh
    ? '基于 Astryx 0.7.28 与 React 19 的开源设计系统，统一维护微柚相册与 MiYoo Canvas 的主题、组件与品牌资产。'
    : 'Open-source themes, components, and workbench primitives built on Astryx 0.7.28 and React 19 — shared by MiYoo Album and MiYoo Canvas.';

  return (
    <div className={css.heroInnerLayout}>
      <h1 className={css.heroDisplayTitle}>
        <span className={css.heroHeadlineLine}>
          <BlurRevealText lead={lead} />
        </span>
        <span className={`${css.heroHeadlineLine} ${css.heroDisplayMuted}`}>
          <BlurRevealText lead={emphasis} />
        </span>
      </h1>

      <motion.p
        className={css.heroSubtitle}
        initial={{opacity: 0, y: 12, filter: 'blur(8px)'}}
        animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
        transition={{duration: 0.54, delay: 0.2, ease: [0.22, 1, 0.36, 1]}}>
        {subtitle}
      </motion.p>

      <motion.div
        className={css.heroActionRow}
        initial={{opacity: 0, y: 14}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1]}}>
        <Link href="/docs/getting-started" className={css.softfocusCtaPill}>
          <span className={css.softfocusCtaBadge} aria-hidden="true">
            <span className={css.softfocusChevrons}>
              <svg
                width="18"
                height="10"
                viewBox="0 0 20 10"
                fill="none"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M1.625 1.75L4.875 5L1.625 8.25M6.125 1.75L9.375 5L6.125 8.25M10.625 1.75L13.875 5L10.625 8.25M15.125 1.75L18.375 5L15.125 8.25"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </span>
          <span className={css.softfocusCtaText}>
            {isZh ? '开始使用' : t('Get started')}
          </span>
        </Link>

        <motion.button
          type="button"
          onClick={copyCommand}
          whileTap={reduced ? undefined : {scale: 0.985}}
          transition={{type: 'spring', stiffness: 520, damping: 30}}
          className={css.heroQuietCopyBtn}
          data-copied={copied ? 'true' : 'false'}
          aria-label={
            isZh
              ? '复制安装命令 pnpm add @zhoujieh/miyoo-design'
              : 'Copy install command pnpm add @zhoujieh/miyoo-design'
          }>
          <span className={css.heroQuietCopyPrompt} aria-hidden="true">
            $
          </span>
          <code>pnpm add @zhoujieh/miyoo-design</code>
          <span
            ref={chipRef}
            className={css.heroQuietCopyState}
            data-copied={copied ? 'true' : 'false'}>
            <motion.span
              className={css.heroQuietCopyLayer}
              initial={false}
              animate={
                reduced
                  ? {opacity: copied ? 0 : 1}
                  : {
                      opacity: copied ? 0 : 1,
                      y: copied ? -7 : 0,
                      scale: copied ? 0.9 : 1,
                      filter: copied ? 'blur(3px)' : 'blur(0px)',
                    }
              }
              transition={{type: 'spring', stiffness: 460, damping: 32}}
              aria-hidden={copied}>
              <span ref={idleLayerRef} className={css.heroQuietCopyInner}>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true">
                  <rect
                    x="5.5"
                    y="5.5"
                    width="8"
                    height="8"
                    rx="1.8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M10.5 5.5V3.8C10.5 2.80589 9.69411 2 8.7 2H3.8C2.80589 2 2 2.80589 2 3.8V8.7C2 9.69411 2.80589 10.5 3.8 10.5H5.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{isZh ? '复制' : 'Copy'}</span>
              </span>
            </motion.span>
            <motion.span
              className={css.heroQuietCopyLayer}
              initial={false}
              animate={
                reduced
                  ? {opacity: copied ? 1 : 0}
                  : {
                      opacity: copied ? 1 : 0,
                      y: copied ? 0 : 7,
                      scale: copied ? 1 : 0.9,
                      filter: copied ? 'blur(0px)' : 'blur(3px)',
                    }
              }
              transition={{type: 'spring', stiffness: 460, damping: 32}}
              aria-hidden={!copied}>
              <span ref={copiedLayerRef} className={css.heroQuietCopyInner}>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true">
                  <path
                    d="M3.2 8.4L6.5 11.7L12.8 4.6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{isZh ? '已复制' : 'Copied'}</span>
              </span>
            </motion.span>
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

/**
 * Pointer-velocity tracker wrapper for the Hero stage.
 */
export function MiyooHeroPointerSurface({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const {pointerRef} = useHeroStage();
  const lastMoveRef = useRef({x: 0.54, y: 0.48});

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const speed = Math.hypot(
        nx - lastMoveRef.current.x,
        ny - lastMoveRef.current.y,
      );
      lastMoveRef.current.x = nx;
      lastMoveRef.current.y = ny;
      pointerRef.current.tx = nx;
      pointerRef.current.ty = ny;
      pointerRef.current.energy = Math.min(
        1,
        pointerRef.current.energy + speed * 2.8,
      );
    },
    [pointerRef],
  );

  return (
    <div onPointerMove={handlePointerMove} className={className}>
      {children}
    </div>
  );
}
