// Copyright (c) MiYoo.

'use client';

/**
 * Screen 1 — Full-Bleed Softfocus Hero Stage for MiYoo Design.
 *
 * - Clean 36px rounded translucent mist canvas with horizontal softfocus light trails
 * - Center 3D MiYoo buddy (`/brand/stickers/logo-buddy-03-focus.webp`) with pointer parallax
 * - Full-width giant translucent `MiYoó` wordmark anchored to the stage bottom edge
 * - Left two-tone high-contrast display headline + signature `>>>` capsule CTA
 * - Top-right stacked dark dual-theme live switcher (`微柚相册` / `UX Canvas`)
 * - Minimalist downward scroll indicator centered below the stage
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
    nameZh: 'UX Canvas',
    nameEn: 'UX Canvas',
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
  const [activeTheme, setActiveTheme] = useState<RealProductThemeId>('miyoo');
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
 * Full-bleed translucent Softfocus optical aurora stage with viewport-paused
 * low-res GPU canvas, concentric optical prism & aperture focal centerpiece,
 * full-width bottom `MiYoó` watermark, and centered downward scroll cue.
 */
export function MiyooHeroFluidCanvas() {
  const {mode} = useThemeMode();
  const reduced = useReducedMotion();
  const {activeTheme, pointerRef, stageScale, stageY, stageOpacity} =
    useHeroStage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apertureRef = useRef<HTMLDivElement | null>(null);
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
    let isVisible = true;
    let lastDrawTime = 0;

    // 0.5x logical resolution capped at 960px wide: softfocus gradients upscale
    // seamlessly while slashing GPU pixel fill cost ~10x on Retina displays.
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const nextW = Math.min(960, Math.max(1, Math.floor(rect.width * 0.5)));
      const scale = nextW / rect.width;
      const nextH = Math.max(1, Math.floor(rect.height * scale));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        width = nextW;
        height = nextH;
        canvas.width = width;
        canvas.height = height;
      }
    };

    const drawFrame = (timeMs: number) => {
      rafId = null;
      if (!isVisible) {
        return;
      }

      const ptr = pointerRef.current;
      const isIdle = ptr.energy <= 0.22;
      const minInterval = isIdle ? 40 : 16; // ~25fps idle, 60fps on pointer move
      if (lastDrawTime > 0 && timeMs - lastDrawTime < minInterval) {
        if (!reduced) {
          rafId = window.requestAnimationFrame(drawFrame);
        }
        return;
      }
      lastDrawTime = timeMs;

      const t = timeMs * 0.00038;
      ptr.nx += (ptr.tx - ptr.nx) * 0.08;
      ptr.ny += (ptr.ty - ptr.ny) * 0.08;
      ptr.energy = Math.max(0.12, ptr.energy * 0.94);

      if (apertureRef.current && !reduced) {
        const px = (ptr.nx - 0.5) * 20;
        const py = (ptr.ny - 0.5) * 14;
        apertureRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      }

      const dark = isDarkRef.current;
      const prodTheme = activeThemeRef.current;

      ctx.clearRect(0, 0, width, height);

      // Silky luminous pearl-paper (light) or obsidian-plum velvet (dark) base
      const baseGrad = ctx.createLinearGradient(0, 0, width, height);
      if (dark) {
        baseGrad.addColorStop(0, '#110E15');
        baseGrad.addColorStop(0.52, '#171222');
        baseGrad.addColorStop(1, '#120E19');
      } else {
        baseGrad.addColorStop(0, '#F7F3EE');
        baseGrad.addColorStop(0.54, '#EFEAE2');
        baseGrad.addColorStop(1, '#EBE5EE');
      }
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      const minDim = Math.min(width, height);

      // Large-radius silky radial aurora fields (zero harsh horizontal stripes)
      const fields = dark
        ? [
            {
              x: width * (0.28 + Math.sin(t * 0.7) * 0.06),
              y: height * (0.34 + Math.cos(t * 0.6) * 0.05),
              r: minDim * 0.92,
              inner: 'rgba(109, 76, 246, 0.22)',
              mid: 'rgba(169, 148, 255, 0.08)',
            },
            {
              x: width * (0.72 + Math.cos(t * 0.65) * 0.06),
              y: height * (0.52 + Math.sin(t * 0.55) * 0.06),
              r: minDim * 0.88,
              inner:
                prodTheme === 'miyoo'
                  ? 'rgba(192, 203, 169, 0.12)'
                  : 'rgba(61, 176, 255, 0.14)',
              mid: 'rgba(169, 148, 255, 0.05)',
            },
            {
              x: width * ptr.nx,
              y: height * ptr.ny,
              r: minDim * (0.64 + ptr.energy * 0.14),
              inner: 'rgba(169, 148, 255, 0.16)',
              mid: 'rgba(109, 76, 246, 0.04)',
            },
          ]
        : [
            {
              x: width * (0.24 + Math.sin(t * 0.7) * 0.05),
              y: height * (0.28 + Math.cos(t * 0.55) * 0.05),
              r: minDim * 0.95,
              inner: 'rgba(255, 252, 247, 0.85)',
              mid: 'rgba(255, 250, 244, 0.36)',
            },
            {
              x: width * (0.58 + Math.cos(t * 0.6) * 0.06),
              y: height * (0.46 + Math.sin(t * 0.5) * 0.06),
              r: minDim * 0.85,
              inner: 'rgba(109, 76, 246, 0.14)',
              mid: 'rgba(169, 148, 255, 0.05)',
            },
            {
              x: width * (0.76 + Math.sin(t * 0.52) * 0.05),
              y: height * (0.66 + Math.cos(t * 0.62) * 0.05),
              r: minDim * 0.82,
              inner:
                prodTheme === 'miyoo'
                  ? 'rgba(62, 72, 29, 0.08)'
                  : 'rgba(120, 175, 235, 0.11)',
              mid: 'rgba(255, 252, 247, 0.08)',
            },
            {
              x: width * ptr.nx,
              y: height * ptr.ny,
              r: minDim * (0.58 + ptr.energy * 0.12),
              inner: 'rgba(255, 255, 255, 0.52)',
              mid: 'rgba(109, 76, 246, 0.06)',
            },
          ];

      for (const f of fields) {
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, f.inner);
        g.addColorStop(0.5, f.mid);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      if (!reduced && isVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        lastDrawTime = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    resize();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    // Pause canvas completely whenever Hero scrolls out of viewport
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            entries => {
              const entry = entries[0];
              if (!entry) {
                return;
              }
              isVisible = entry.isIntersecting;
              if (isVisible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            {threshold: 0.01},
          )
        : null;
    io?.observe(canvas);

    drawFrame(0);
    return () => {
      ro?.disconnect();
      io?.disconnect();
      stopLoop();
    };
  }, [pointerRef, reduced]);

  return (
    <div className={css.heroBackdropWrap}>
      <motion.div
        className={css.heroStageSurface}
        style={
          reduced
            ? undefined
            : {scale: stageScale, y: stageY, opacity: stageOpacity}
        }>
        <canvas ref={canvasRef} className={css.fluidCanvas} />

        {/* Center Optical Prism & Iridescent Aperture Focal Rings (no stickers) */}
        <div className={css.heroCenterFocal} aria-hidden="true">
          <div ref={apertureRef} className={css.heroOpticalAperture}>
            <div className={css.opticalPrismHalo} />
            <svg
              className={css.opticalLensSvg}
              viewBox="0 0 420 420"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient
                  id="miyoo-prism-arc-1"
                  x1="60"
                  y1="40"
                  x2="360"
                  y2="380"
                  gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#6D4CF6" stopOpacity="0.48" />
                  <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#3E481D" stopOpacity="0.28" />
                </linearGradient>
                <linearGradient
                  id="miyoo-prism-arc-2"
                  x1="340"
                  y1="70"
                  x2="90"
                  y2="350"
                  gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#A994FF" stopOpacity="0.56" />
                  <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#6D4CF6" stopOpacity="0.12" />
                </linearGradient>
              </defs>
              {/* Outer fine calibration circle */}
              <circle
                cx="210"
                cy="210"
                r="176"
                stroke="url(#miyoo-prism-arc-1)"
                strokeWidth="1.25"
                strokeDasharray="2 6"
              />
              {/* Primary luminous refractive ring */}
              <circle
                cx="210"
                cy="210"
                r="142"
                stroke="url(#miyoo-prism-arc-1)"
                strokeWidth="1.8"
              />
              {/* Secondary inner prism arc */}
              <circle
                cx="210"
                cy="210"
                r="98"
                stroke="url(#miyoo-prism-arc-2)"
                strokeWidth="1.4"
              />
              {/* Subtle focal crosshairs */}
              <line
                x1="210"
                y1="22"
                x2="210"
                y2="46"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="1.2"
              />
              <line
                x1="210"
                y1="374"
                x2="210"
                y2="398"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="1.2"
              />
              <line
                x1="22"
                y1="210"
                x2="46"
                y2="210"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="1.2"
              />
              <line
                x1="374"
                y1="210"
                x2="398"
                y2="210"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="1.2"
              />
              {/* Crisp focal core */}
              <circle
                cx="210"
                cy="210"
                r="42"
                stroke="url(#miyoo-prism-arc-2)"
                strokeWidth="1.1"
              />
              <circle
                cx="210"
                cy="210"
                r="4"
                fill="#6D4CF6"
                fillOpacity="0.65"
              />
            </svg>
          </div>
        </div>

        {/* Full-width bottom translucent brand wordmark watermark */}
        <div className={css.heroWatermarkBand} aria-hidden="true">
          <span className={css.heroWatermarkText}>MiYoó</span>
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
 * Stacked dark floating preview card in the top-right corner of the Hero stage.
 * Switches live between `微柚相册 (miyooTheme)` and `UX Canvas (canvasTheme)`
 * as well as Light / Dark mode.
 */
function LiveDualThemeCard({layoutScope}: {layoutScope: 'desktop' | 'mobile'}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const {activeTheme, setActiveTheme, previewDark, setPreviewDark} =
    useHeroStage();

  const spec = REAL_PRODUCT_THEMES[activeTheme];
  const palette = previewDark ? spec.dark : spec.light;
  const themeOrder: readonly RealProductThemeId[] = ['miyoo', 'canvas'];

  return (
    <div className={css.heroStackWrapper}>
      {/* Peeking backplate creating physical stacked depth */}
      <div className={css.heroStackBackplate} aria-hidden="true" />
      <div
        className={css.heroDarkCard}
        aria-label={isZh ? '双主题实时预览卡' : 'Live dual-theme preview card'}>
        <div className={css.heroDarkCardTop}>
          <span className={css.heroCardVersionPill}>v0.2.0</span>
          <button
            type="button"
            className={css.heroCardModeBtn}
            onClick={() => setPreviewDark(prev => !prev)}
            aria-label={
              isZh
                ? previewDark
                  ? '切换浅色预览'
                  : '切换深色预览'
                : previewDark
                  ? 'Switch to light preview'
                  : 'Switch to dark preview'
            }>
            {previewDark ? (isZh ? '暗夜' : 'Dark') : isZh ? '浅色' : 'Light'}
          </button>
        </div>

        {/* Segmented theme switcher */}
        <div
          className={css.heroCardSegment}
          role="tablist"
          aria-label={isZh ? '切换生产主题' : 'Switch production theme'}>
          {themeOrder.map(id => {
            const item = REAL_PRODUCT_THEMES[id];
            const isSelected = activeTheme === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTheme(id)}
                className={css.heroCardSegmentBtn}
                data-active={isSelected ? 'true' : undefined}>
                {isSelected && (
                  <motion.span
                    layoutId={`hero-dock-pill-${layoutScope}`}
                    className={css.heroCardSegmentBg}
                    transition={{type: 'spring', stiffness: 420, damping: 32}}
                  />
                )}
                <span className={css.heroCardSegmentLabel}>
                  {isZh ? item.nameZh : item.nameEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live miniature themed surface preview */}
        <div
          className={css.heroCardViewport}
          style={{
            backgroundColor: palette.body,
            color: palette.ink,
          }}>
          <div className={css.heroViewportHeader}>
            <span
              className={css.heroViewportDot}
              style={{backgroundColor: palette.accent}}
            />
            <span
              className={css.heroViewportTitle}
              style={{color: palette.ink}}>
              {spec.exportName}
            </span>
            <span
              className={css.heroViewportTag}
              style={{backgroundColor: palette.badge, color: palette.ink}}>
              {previewDark ? 'Dark' : 'Light'}
            </span>
          </div>
          <div
            className={css.heroViewportSurface}
            style={{backgroundColor: palette.surface}}>
            <div className={css.heroViewportSwatches}>
              <span
                className={css.heroViewportSwatch}
                style={{backgroundColor: palette.accent}}
              />
              <span
                className={css.heroViewportSwatch}
                style={{backgroundColor: palette.body}}
              />
              <span
                className={css.heroViewportSwatch}
                style={{backgroundColor: palette.muted}}
              />
            </div>
            <span
              className={css.heroViewportCta}
              style={{
                backgroundColor: palette.accent,
                color: palette.onAccent,
              }}>
              {isZh ? spec.taglineZh : spec.taglineEn}
            </span>
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className={css.heroDarkCardFooter}>
          <span className={css.heroCardFooterName}>
            {isZh ? spec.nameZh : spec.nameEn}
          </span>
          <code className={css.heroCardFooterPath}>{spec.subpathShort}</code>
        </div>
      </div>
    </div>
  );
}

/**
 * Desktop top-right floating dock inside `cardsStickyBox`.
 */
export function MiyooHeroFloatingDock() {
  const reduced = useReducedMotion();
  const {stageScale, stageY, stageOpacity} = useHeroStage();

  return (
    <motion.div
      className={css.floatingDockAnchor}
      style={
        reduced
          ? undefined
          : {scale: stageScale, y: stageY, opacity: stageOpacity}
      }>
      <LiveDualThemeCard layoutScope="desktop" />
    </motion.div>
  );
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
  const [copied, setCopied] = useState(false);

  const copyCommand = useCallback(() => {
    const cmd = 'pnpm add @zhoujieh/miyoo-design';
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }, []);

  const lead = isZh ? '始于柔焦，' : 'Start soft,';
  const emphasis = isZh ? '落于真实产品。' : 'ship in focus.';
  const subtitle = isZh
    ? '@zhoujieh/miyoo-design v0.2.0 — 为微柚相册与 UX Canvas 提供生产级主题、组件与品牌资产。'
    : '@zhoujieh/miyoo-design v0.2.0 — Production themes, components, and brand assets for MiYoo Album & UX Canvas.';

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
            <span className={css.softfocusChevrons}>»»</span>
          </span>
          <span className={css.softfocusCtaText}>
            {isZh ? '开始使用' : t('Get started')}
          </span>
        </Link>

        <button
          type="button"
          onClick={copyCommand}
          className={css.heroQuietCopyBtn}
          aria-label={
            isZh
              ? '复制安装命令 pnpm add @zhoujieh/miyoo-design'
              : 'Copy install command pnpm add @zhoujieh/miyoo-design'
          }>
          <code>pnpm add @zhoujieh/miyoo-design</code>
          <span className={css.heroQuietCopyState}>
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
