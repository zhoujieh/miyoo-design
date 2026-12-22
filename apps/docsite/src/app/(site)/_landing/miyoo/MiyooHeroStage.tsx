// Copyright (c) MiYoo.

'use client';

/**
 * Softfocus Frontier Hero Stage for MiYoo Design.
 *
 * - 60fps DPR-capped pointer-velocity fluid canvas along MiYoo's -44.6° axis
 * - Sculpted top-left inverted-fillet version notch
 * - Word-by-word two-tone blur-to-sharp headline reveal (`blur(11px) -> 0`)
 * - Live FLIP `layoutId` dual-theme switcher card (`微柚相册` & `UX Canvas`)
 * - Continuous scroll-linked spring recession handoff into `showcaseOverlay`
 */

import React, {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import Link from 'next/link';
import {useLocale} from '../../../../components/LocaleProvider';
import {BrandLockup} from '../../../../components/BrandMark';
import {useThemeMode} from '../../../providers';
import {
  BlurRevealText,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from '../../../../lib/motionRuntime';
import css from './miyooLanding.module.css';

export type RealProductThemeId = 'miyoo' | 'canvas';

interface HeroThemeSpec {
  id: RealProductThemeId;
  nameZh: string;
  nameEn: string;
  productZh: string;
  productEn: string;
  importSubpath: string;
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
    productZh: 'miyooTheme · 温润橄榄与暖宣纸',
    productEn: 'miyooTheme · Olive & Warm Rice Paper',
    importSubpath: '@zhoujieh/miyoo-design/themes/miyoo',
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
    nameZh: 'UX Canvas',
    nameEn: 'UX Canvas',
    productZh: 'canvasTheme · 高密度画布工作台',
    productEn: 'canvasTheme · Compact Workbench',
    importSubpath: '@zhoujieh/miyoo-design/themes/canvas',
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
  const [activeTheme, setActiveTheme] = useState<RealProductThemeId>('miyoo');
  const [previewDark, setPreviewDark] = useState(false);

  useEffect(() => {
    setPreviewDark(mode === 'dark');
  }, [mode]);

  const pointerRef = useRef({
    nx: 0.62,
    ny: 0.42,
    tx: 0.62,
    ty: 0.42,
    energy: 0.2,
  });

  // Scroll-linked handoff: across the first 780px of heroScope scroll, smoothly
  // recede scale & opacity as showcaseOverlay glides over the pinned hero.
  const {scrollYProgress} = useScroll({
    target: scopeRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.85,
  });
  const stageScale = useTransform(smoothScroll, [0, 0.34], [1, 0.955]);
  const stageY = useTransform(smoothScroll, [0, 0.34], [0, -26]);
  const stageOpacity = useTransform(smoothScroll, [0, 0.36], [1, 0.34]);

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
 * 60fps pointer-velocity-reactive Softfocus fluid field Canvas.
 * Renders warm paper / Iris Balanced / product-theme refractive caustics along
 * MiYoo's -44.6° slash axis with DPR capped at 1.5.
 */
export function MiyooHeroFluidCanvas() {
  const {mode} = useThemeMode();
  const reduced = useReducedMotion();
  const {activeTheme, pointerRef, stageScale, stageY, stageOpacity} =
    useHeroStage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeThemeRef = useRef(activeTheme);
  activeThemeRef.current = activeTheme;
  const isDark = mode === 'dark';
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let width = 0;
    let height = 0;
    let rafId: number | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    resize();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.00055;
      const ptr = pointerRef.current;
      // Spring-like critically damped pointer follower + kinetic energy decay.
      ptr.nx += (ptr.tx - ptr.nx) * 0.085;
      ptr.ny += (ptr.ty - ptr.ny) * 0.085;
      ptr.energy = Math.max(0.14, ptr.energy * 0.96);

      const dark = isDarkRef.current;
      const prodTheme = activeThemeRef.current;

      ctx.clearRect(0, 0, width, height);

      // Base warm tonal fill.
      ctx.fillStyle = dark ? '#16121E' : '#F3EDE4';
      ctx.fillRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const blobs = dark
        ? [
            {
              x: width * (0.24 + Math.sin(t * 0.9) * 0.08),
              y: height * (0.28 + Math.cos(t * 0.7) * 0.08),
              r: minDim * 0.78,
              color: 'rgba(118, 79, 209, 0.30)',
            },
            {
              x: width * ptr.nx,
              y: height * ptr.ny,
              r: minDim * (0.58 + ptr.energy * 0.22),
              color:
                prodTheme === 'miyoo'
                  ? 'rgba(192, 203, 169, 0.19)'
                  : 'rgba(61, 176, 255, 0.19)',
            },
            {
              x: width * (0.78 + Math.cos(t * 0.85) * 0.07),
              y: height * (0.68 + Math.sin(t * 0.65) * 0.09),
              r: minDim * 0.72,
              color: 'rgba(176, 145, 226, 0.22)',
            },
          ]
        : [
            {
              x: width * (0.22 + Math.sin(t * 0.9) * 0.07),
              y: height * (0.26 + Math.cos(t * 0.7) * 0.08),
              r: minDim * 0.82,
              color: 'rgba(255, 252, 247, 0.92)',
            },
            {
              x: width * ptr.nx,
              y: height * ptr.ny,
              r: minDim * (0.56 + ptr.energy * 0.22),
              color: 'rgba(176, 145, 226, 0.38)',
            },
            {
              x: width * (0.78 + Math.cos(t * 0.82) * 0.07),
              y: height * (0.66 + Math.sin(t * 0.62) * 0.08),
              r: minDim * 0.74,
              color:
                prodTheme === 'miyoo'
                  ? 'rgba(189, 198, 163, 0.32)'
                  : 'rgba(184, 212, 245, 0.32)',
            },
            {
              x: width * (0.52 + Math.sin(t * 1.15) * 0.06),
              y: height * (0.82 + Math.cos(t * 0.95) * 0.05),
              r: minDim * 0.62,
              color: 'rgba(118, 79, 209, 0.16)',
            },
          ];

      for (const b of blobs) {
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle -44.6° signature refractive ribbon tied to pointer parallax.
      ctx.save();
      ctx.translate(width * (0.58 + (ptr.nx - 0.5) * 0.08), height * 0.46);
      ctx.rotate((-44.6 * Math.PI) / 180);
      const bandW = minDim * 0.34;
      const bandGrad = ctx.createLinearGradient(-bandW, 0, bandW, 0);
      bandGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      bandGrad.addColorStop(
        0.5,
        dark ? 'rgba(176, 145, 226, 0.09)' : 'rgba(255, 255, 255, 0.42)',
      );
      bandGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(-bandW, -height, bandW * 2, height * 2);
      ctx.restore();

      if (!reduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(0);
    return () => {
      ro?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [pointerRef, reduced]);

  return (
    <div className={css.heroBackdropWrap}>
      <motion.div
        className={css.heroStageSurface}
        style={{
          scale: stageScale,
          y: stageY,
          opacity: stageOpacity,
        }}>
        <canvas
          ref={canvasRef}
          className={css.fluidCanvas}
          aria-hidden="true"
        />
        <div className={css.heroGrainOverlay} aria-hidden="true" />
        <div className={css.heroTopNotch}>
          <span className={css.irisPulseDot} aria-hidden="true" />
          <span>@zhoujieh/miyoo-design v0.2.0 · React 19</span>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Interactive Dual-Theme Switcher Card (`微柚相册` miyooTheme & `UX Canvas` canvasTheme).
 * Uses FLIP `layoutId` shared pill physics for silky tab transitions.
 */
export function LiveDualThemeCard({layoutScope}: {layoutScope: string}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const {activeTheme, setActiveTheme, previewDark, setPreviewDark} =
    useHeroStage();

  const spec = REAL_PRODUCT_THEMES[activeTheme];
  const palette = previewDark ? spec.dark : spec.light;

  return (
    <div className={css.liveThemeStackCard}>
      <div className={css.stackTabHeader}>
        <div
          className={css.segmentedTrack}
          role="tablist"
          aria-label={isZh ? '实时切换生产主题' : 'Switch production themes'}>
          {(['miyoo', 'canvas'] as const).map(id => {
            const item = REAL_PRODUCT_THEMES[id];
            const selected = activeTheme === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTheme(id)}
                className={`${css.segmentedBtn} ${selected ? css.segmentedBtnActive : ''}`}>
                {selected ? (
                  <motion.span
                    layoutId={`hero-theme-pill-${layoutScope}`}
                    className={css.segmentedActivePill}
                  />
                ) : null}
                {isZh ? item.nameZh : item.nameEn}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPreviewDark(prev => !prev)}
          className={css.modeMiniToggle}
          aria-label={
            previewDark
              ? isZh
                ? '预览浅色主题'
                : 'Preview light theme'
              : isZh
                ? '预览深色主题'
                : 'Preview dark theme'
          }
          title={previewDark ? 'Dark' : 'Light'}>
          {previewDark ? '☀' : '☾'}
        </button>
      </div>

      <div
        className={css.miniSurfacePreview}
        style={{
          backgroundColor: palette.body,
          color: palette.ink,
        }}>
        <div className={css.miniPreviewTop}>
          <span>{isZh ? spec.productZh : spec.productEn}</span>
          <span
            style={{
              fontSize: 11,
              padding: '2px 8px',
              borderRadius: 999,
              backgroundColor: palette.badge,
              color: palette.ink,
            }}>
            {previewDark ? (isZh ? '深色' : 'Dark') : isZh ? '浅色' : 'Light'}
          </span>
        </div>

        <div
          style={{
            borderRadius: 10,
            padding: '10px 12px',
            backgroundColor: palette.surface,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}>
          <div className={css.miniTokenRow}>
            <span
              className={css.miniSwatchChip}
              style={{backgroundColor: palette.body, color: palette.muted}}>
              <span
                className={css.miniSwatchDot}
                style={{backgroundColor: palette.accent}}
              />
              accent {palette.accent}
            </span>
            <span
              className={css.miniSwatchChip}
              style={{backgroundColor: palette.body, color: palette.muted}}>
              body {palette.body}
            </span>
          </div>

          <div className={css.miniActionBar}>
            <span
              style={{
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                fontSize: 11,
                color: palette.muted,
                overflowWrap: 'anywhere',
                minWidth: 0,
              }}>
              {spec.importSubpath}
            </span>
            <span
              className={css.miniAccentBtn}
              style={{
                backgroundColor: palette.accent,
                color: palette.onAccent,
              }}>
              {activeTheme === 'miyoo'
                ? isZh
                  ? '相册主题'
                  : 'Album UI'
                : isZh
                  ? '工作台'
                  : 'Workbench'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Desktop floating dock layer inside bounded sticky rail.
 */
export function MiyooHeroFloatingDock() {
  const {stageScale, stageY, stageOpacity} = useHeroStage();
  return (
    <motion.div
      className={css.desktopFloatingDock}
      initial={{opacity: 0, y: 20, filter: 'blur(10px)'}}
      animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
      transition={{duration: 0.68, delay: 0.22, ease: [0.22, 1, 0.36, 1]}}
      style={{
        scale: stageScale,
        y: stageY,
        opacity: stageOpacity,
      }}>
      <LiveDualThemeCard layoutScope="desktop" />
    </motion.div>
  );
}

/**
 * Editorial kinetic Hero headline, concise real facts, CTAs & CLI copy capsule.
 */
export function MiyooHeroContentBody({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  const {locale, t} = useLocale();
  const isZh = locale === 'zh-CN';
  const [copied, setCopied] = useState(false);

  const copyCommand = useCallback(() => {
    const cmd = 'pnpm add @zhoujieh/miyoo-design';
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }, []);

  const lead = isZh ? '面向真实产品，' : 'Built for real products,';
  const emphasis = isZh ? '让设计持续复用。' : 'designed to be reused.';
  const factsLine = isZh
    ? `沉淀自微柚相册与 UX Canvas 实践 · 2 套生产级主题 · ${coreComponentCount}+ 可换肤组件 · 8 个工作台原语`
    : `Validated in MiYoo Album & UX Canvas · 2 production themes · ${coreComponentCount}+ themeable components · 8 workbench primitives`;

  return (
    <div className={css.heroInnerLayout}>
      <motion.div
        initial={{opacity: 0, y: 10, filter: 'blur(8px)'}}
        animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
        transition={{duration: 0.52, ease: [0.22, 1, 0.36, 1]}}
        className={css.heroInteractiveBlock}>
        <span role="img" aria-label={isZh ? '米由设计' : 'MiYoo Design'}>
          <BrandLockup locale={locale} />
        </span>
      </motion.div>

      <h1 className={css.heroDisplayTitle}>
        <BlurRevealText
          lead={lead}
          emphasis={emphasis}
          emphasisClassName={css.heroDisplayEmphasis}
        />
      </h1>

      <motion.p
        className={css.heroFactsLine}
        initial={{opacity: 0, y: 12, filter: 'blur(8px)'}}
        animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
        transition={{duration: 0.58, delay: 0.24, ease: [0.22, 1, 0.36, 1]}}>
        {factsLine}
      </motion.p>

      <motion.div
        className={css.heroActionRow}
        initial={{opacity: 0, y: 14}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.54, delay: 0.32, ease: [0.22, 1, 0.36, 1]}}>
        <Link href="/docs/getting-started" className={css.primaryPillLink}>
          {t('Get started')}
          <span aria-hidden="true">→</span>
        </Link>
        <Link href="/components" className={css.secondaryPillLink}>
          {isZh ? '浏览组件' : 'Browse components'}
        </Link>
        <button
          type="button"
          onClick={copyCommand}
          className={css.cliCopyPill}
          aria-label={
            isZh
              ? '复制安装命令 pnpm add @zhoujieh/miyoo-design'
              : 'Copy install command pnpm add @zhoujieh/miyoo-design'
          }>
          <span>pnpm add @zhoujieh/miyoo-design</span>
          <span className={css.cliCopyBadge}>
            {copied ? (isZh ? '已复制' : 'Copied') : isZh ? '复制' : 'Copy'}
          </span>
        </button>
      </motion.div>

      {/* Tablet & Mobile in-flow Dual-Theme Card (auto-hidden on >=1024px) */}
      <div className={css.mobileFloatingDock}>
        <LiveDualThemeCard layoutScope="mobile" />
      </div>
    </div>
  );
}

/**
 * Pointer-velocity tracker wrapper for the Hero swipe/hover surface.
 */
export function MiyooHeroPointerSurface({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const {pointerRef} = useHeroStage();
  const lastMoveRef = useRef({x: 0.6, y: 0.4});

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
        pointerRef.current.energy + speed * 3.2,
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
