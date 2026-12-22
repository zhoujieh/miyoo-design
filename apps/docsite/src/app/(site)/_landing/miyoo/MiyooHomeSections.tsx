// Copyright (c) MiYoo.

'use client';

/**
 * Screens 2–6 — 100% Original MiYoo Design Softfocus Homepage Architecture:
 * - Screen 2: Centered Two-Tone Giant Manifesto (with inline softfocus pills) +
 *             2×2 Top-Right Inverted-Fillet Notched Capability Cards
 * - Screen 3: 150px+ Giant Display Text + Rotated Stacked Theme Deck +
 *             Circle & Stepped Real-Data Badges on open whitespace
 * - Screen 4: True Bounded-Sticky 3-Step Soft-to-Sharp Focus Stage
 *             (interactive token tuner / dual-theme mount / 8 primitives assembly)
 * - Screen 5: 3-Column Giant Softfocus Headings (`Brand.` / `Product.` / `Motion.`) +
 *             Staggered Editorial Collage & Floating Brand Swatch Pill Card
 * - Screen 6: Full-Bleed Softfocus Closing Stage echoing Screen 1
 */

import React, {useCallback, useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {useLocale} from '../../../../components/LocaleProvider';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  type DragInfo,
} from '../../../../lib/motionRuntime';
import css from './miyooLanding.module.css';

const ALL_EIGHT_PRIMITIVES = [
  'PanelClose',
  'PanelBody',
  'PanelShell',
  'PanelHeader',
  'SectionHeader',
  'ListRow',
  'Segmented',
  'ToolCapsule',
] as const;

interface ThemeDeckItem {
  id: string;
  titleZh: string;
  titleEn: string;
  exportName: string;
  importPath: string;
  subpathShort: string;
  modeLabel: 'Light' | 'Dark';
  body: string;
  surface: string;
  accent: string;
  onAccent: string;
  ink: string;
  muted: string;
  highlight: string;
  chipsZh: readonly [string, string, string];
  chipsEn: readonly [string, string, string];
}

const THEME_DECK_ITEMS: readonly ThemeDeckItem[] = [
  {
    id: 'miyoo-light',
    titleZh: '微柚相册 · 暖宣浅色',
    titleEn: 'MiYoo Album · Warm Light',
    exportName: 'miyooTheme',
    importPath: '@zhoujieh/miyoo-design/themes/miyoo',
    subpathShort: './themes/miyoo',
    modeLabel: 'Light',
    body: '#f0f0e0',
    surface: '#ffffff',
    accent: '#3e481d',
    onAccent: '#ffffff',
    ink: '#222614',
    muted: '#5d6447',
    highlight: 'rgba(62, 72, 29, 0.12)',
    chipsZh: ['春季胶片画册', '36 张原图已同步', '#3e481d 橄榄主色'],
    chipsEn: ['Spring Film Book', '36 Photos Synced', '#3e481d Olive'],
  },
  {
    id: 'miyoo-dark',
    titleZh: '微柚相册 · 墨绿深色',
    titleEn: 'MiYoo Album · Olive Dark',
    exportName: 'miyooTheme',
    importPath: '@zhoujieh/miyoo-design/themes/miyoo',
    subpathShort: './themes/miyoo',
    modeLabel: 'Dark',
    body: '#12140e',
    surface: '#1a1c14',
    accent: '#c0cba9',
    onAccent: '#181c10',
    ink: '#eef0e4',
    muted: '#9ea68b',
    highlight: 'rgba(192, 203, 169, 0.15)',
    chipsZh: ['夜间暗房审片', 'light-dark() 自动翻转', '#c0cba9 亮橄榄'],
    chipsEn: ['Darkroom Review', 'Auto light-dark()', '#c0cba9 Sage'],
  },
  {
    id: 'canvas-light',
    titleZh: 'UX Canvas · 精准浅色',
    titleEn: 'UX Canvas · Crisp Light',
    exportName: 'canvasTheme',
    importPath: '@zhoujieh/miyoo-design/themes/canvas',
    subpathShort: './themes/canvas',
    modeLabel: 'Light',
    body: '#F2F2F4',
    surface: '#FFFFFF',
    accent: '#18181B',
    onAccent: '#FFFFFF',
    ink: '#18181B',
    muted: '#52525B',
    highlight: 'rgba(24, 24, 27, 0.08)',
    chipsZh: ['高密度属性面板', '0 偏色中性锌灰', '#18181B 精准墨'],
    chipsEn: ['Compact Inspector', 'Zero-Hue Zinc', '#18181B Crisp Ink'],
  },
  {
    id: 'canvas-dark',
    titleZh: 'UX Canvas · 暗夜深色',
    titleEn: 'UX Canvas · Dark Night',
    exportName: 'canvasTheme',
    importPath: '@zhoujieh/miyoo-design/themes/canvas',
    subpathShort: './themes/canvas',
    modeLabel: 'Dark',
    body: '#0E0E10',
    surface: '#18181B',
    accent: '#F4F4F5',
    onAccent: '#0E0E10',
    ink: '#F4F4F5',
    muted: '#A8A8B3',
    highlight: 'rgba(61, 176, 255, 0.18)',
    chipsZh: ['暗夜画布工作台', '8 个高频工作台原语', '#0E0E10 深曜石'],
    chipsEn: ['Night Canvas Mode', '8 Workbench Primitives', '#0E0E10 Deep'],
  },
];

/* ============================================================================
 * Screen 2: Centered Two-Tone Manifesto + 2x2 Notched Capability Cards
 * ========================================================================== */
function ManifestoAndCapabilities({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';

  const cards = [
    {
      href: '/themes',
      tagZh: '生产主题',
      tagEn: 'Production Themes',
      titleZh: '双业务主题与语义令牌',
      titleEn: 'Dual Production Themes',
      descZh:
        '微柚相册（miyooTheme）与 UX Canvas（canvasTheme），一套 light-dark() 令牌贯通明暗。',
      descEn:
        'MiYoo Album (miyooTheme) & UX Canvas (canvasTheme) unified with light-dark() tokens.',
      variant: 'themes' as const,
    },
    {
      href: '/components',
      tagZh: `${coreComponentCount}+ 组件`,
      tagEn: `${coreComponentCount}+ Components`,
      titleZh: '可换肤生产组件体系',
      titleEn: 'Themeable Component System',
      descZh: `基于 @astryxdesign/core 0.7.28 与 React 19，覆盖完整交互态与无障碍键盘导航。`,
      descEn:
        'Built on @astryxdesign/core 0.7.28 & React 19 with full keyboard and ARIA support.',
      variant: 'components' as const,
    },
    {
      href: '/templates',
      tagZh: '8 个原语',
      tagEn: '8 Primitives',
      titleZh: '高密度工作台装配原语',
      titleEn: 'Workbench UI Primitives',
      descZh:
        '沉淀 PanelShell、ToolCapsule、Segmented 等 8 个高频面板原语，开箱即装。',
      descEn:
        'PanelShell, ToolCapsule, Segmented and 5 more workbench primitives ready to compose.',
      variant: 'templates' as const,
    },
    {
      href: '/brand',
      tagZh: '品牌中心',
      tagEn: 'Brand Studio',
      titleZh: '字标、色盘与 3D 精灵资产',
      titleEn: 'Identity, Palette & 3D Assets',
      descZh:
        'C1 人文雕版字标、米由鸢尾紫与微柚橄榄色阶、灰阶头像及 24fps 3D 贴纸全套开源。',
      descEn:
        'C1 wordmarks, Iris & Olive palettes, grayscale avatars, and 24fps 3D buddy stickers.',
      variant: 'brand' as const,
    },
  ];

  return (
    <section className={css.manifestoSection}>
      <div className={css.manifestoHeader}>
        <h2 className={css.manifestoHeadline}>
          {isZh ? (
            <>
              <span className={css.manifestoInk}>
                米由设计专为面向
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillOlive}`}
                  aria-hidden="true"
                />
                真实产品的团队而生。
              </span>{' '}
              <span className={css.manifestoMuted}>
                定义主题，在
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillIris}`}
                  aria-hidden="true"
                />
                生产中聚焦。
              </span>
            </>
          ) : (
            <>
              <span className={css.manifestoInk}>
                MiYoo Design is built for teams who ship
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillOlive}`}
                  aria-hidden="true"
                />
                real products.
              </span>{' '}
              <span className={css.manifestoMuted}>
                Define a theme, steer it in
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillIris}`}
                  aria-hidden="true"
                />
                production.
              </span>
            </>
          )}
        </h2>

        <p className={css.manifestoSubcopy}>
          {isZh
            ? `面向 React 19 与 @astryxdesign/core 0.7.28 打造 · ${coreComponentCount}+ 可换肤组件 · 8 个工作台原语 · Apache-2.0 开源。`
            : `Engineered for React 19 & @astryxdesign/core 0.7.28 · ${coreComponentCount}+ themeable components · 8 workbench primitives · Apache-2.0.`}
        </p>
      </div>

      <div className={css.capabilityGrid}>
        {cards.map(card => (
          <Link
            key={card.href}
            href={card.href}
            className={`${css.capabilityCard} ${css[`capabilityCard_${card.variant}`]}`}>
            {/* Top-right seamless inverted-fillet concave notch with solid circular ↗ button */}
            <div className={css.capabilityNotch} aria-hidden="true">
              <span className={css.capabilityCircleBtn}>↗</span>
            </div>

            <div className={css.capabilityTopRow}>
              <span className={css.capabilityTag}>
                {isZh ? card.tagZh : card.tagEn}
              </span>
            </div>

            {/* Atmospheric visual centerpiece per capability */}
            <div className={css.capabilityVisual} aria-hidden="true">
              {card.variant === 'themes' && (
                <div className={css.capVisualThemes}>
                  <div className={css.capOrbitGlow} />
                  <div className={css.capThemeChipRow}>
                    <span className={css.capSwatchChip}>
                      <i style={{background: '#3e481d'}} />
                      #3E481D
                    </span>
                    <span className={css.capSwatchChip}>
                      <i style={{background: '#6D4CF6'}} />
                      #6D4CF6
                    </span>
                    <span className={css.capSwatchChip}>
                      <i style={{background: '#c0cba9'}} />
                      #C0CBA9
                    </span>
                  </div>
                </div>
              )}

              {card.variant === 'components' && (
                <div className={css.capVisualComponents}>
                  <div className={css.capLightRail} />
                  <div className={css.capMiniControlRow}>
                    <span className={css.capMiniPillPrimary}>Button</span>
                    <span className={css.capMiniPillGhost}>Dialog</span>
                    <span className={css.capMiniPillGhost}>Tabs</span>
                  </div>
                </div>
              )}

              {card.variant === 'templates' && (
                <div className={css.capVisualWorkbench}>
                  <div className={css.capWbBar}>
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className={css.capWbBody}>
                    <div className={css.capWbSidebar} />
                    <div className={css.capWbCanvas}>
                      <div className={css.capWbCapsule} />
                    </div>
                  </div>
                </div>
              )}

              {card.variant === 'brand' && (
                <div className={css.capVisualBrand}>
                  <img
                    src="/brand/stickers/logo-buddy-02-idea.webp"
                    alt=""
                    className={css.capBrandSticker}
                  />
                </div>
              )}
            </div>

            <div className={css.capabilityFooter}>
              <h3 className={css.capabilityTitle}>
                {isZh ? card.titleZh : card.titleEn}
              </h3>
              <p className={css.capabilityDesc}>
                {isZh ? card.descZh : card.descEn}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
 * Screen 3: 150px+ Giant Display Text + Rotated Stacked Theme Deck + Badges
 * ========================================================================== */
function ThemeShowcaseStage() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const dragX = useMotionValue(0);
  const smoothDragX = useSpring(dragX, {stiffness: 340, damping: 30});

  const stepCard = useCallback((delta: number) => {
    setActiveIndex(
      prev =>
        (prev + delta + THEME_DECK_ITEMS.length) % THEME_DECK_ITEMS.length,
    );
  }, []);

  const handleDragEnd = useCallback(
    (_event: PointerEvent, info: DragInfo) => {
      if (info.offset.x < -55 || info.velocity.x < -360) {
        stepCard(1);
      } else if (info.offset.x > 55 || info.velocity.x > 360) {
        stepCard(-1);
      }
      dragX.set(0);
    },
    [dragX, stepCard],
  );

  const total = THEME_DECK_ITEMS.length;
  const rotations = [-5, 4.5, -8.5, 7];

  return (
    <section className={css.deckStageSection}>
      {/* Open whitespace header row: Top-left Circle Badge + Top-right Stepped Card */}
      <div className={css.deckBadgesRow}>
        <div className={css.circleDataBadge}>
          <span className={css.circleDataValue}>{isZh ? '2 套' : '2'}</span>
          <span className={css.circleDataLabel}>
            {isZh ? '生产级业务主题' : 'Production themes'}
          </span>
          <span className={css.circleDataSub}>Light &amp; Dark</span>
        </div>

        <div className={css.steppedDataWrap}>
          <div className={css.steppedDataTopTab}>
            <span className={css.steppedDataNum}>0.7.28</span>
          </div>
          <div className={css.steppedDataBody}>
            <span className={css.steppedDataTitle}>
              {isZh
                ? '基于 @astryxdesign/core 0.7.28'
                : 'Built on @astryxdesign/core 0.7.28'}
            </span>
            <span className={css.steppedDataMeta}>
              {isZh
                ? '兼容 React 19 · Apache-2.0 开源 · 8 个工作台原语'
                : 'React 19 · Apache-2.0 Open Source · 8 workbench primitives'}
            </span>
          </div>
        </div>
      </div>

      {/* Giant 150px+ two-tone background typography + centered rotated card deck in front */}
      <div className={css.deckArena}>
        <div className={css.giantBackdropText} aria-hidden="true">
          <span className={css.giantTextMuted}>
            {isZh ? '多端风格，' : 'Every surface,'}
          </span>
          <span className={css.giantTextInk}>
            {isZh ? '一套体系。' : 'one system.'}
          </span>
        </div>

        <div className={css.rotatedDeckStack}>
          {THEME_DECK_ITEMS.map((item, idx) => {
            const rel = (idx - activeIndex + total) % total;
            const isFront = rel === 0;
            const rot = rotations[rel] ?? 0;
            const translateX =
              rel === 0 ? 0 : rel === 1 ? 26 : rel === 2 ? -24 : 14;
            const translateY = rel * 8;
            const scale = 1 - rel * 0.045;
            const zIndex = total - rel;

            return (
              <motion.article
                key={item.id}
                drag={isFront && !reduced ? 'x' : false}
                dragConstraints={{left: -130, right: 130}}
                onDrag={
                  isFront
                    ? (_e: PointerEvent, info: DragInfo) =>
                        dragX.set(info.offset.x)
                    : undefined
                }
                onDragEnd={isFront ? handleDragEnd : undefined}
                onClick={
                  isFront ? () => stepCard(1) : () => setActiveIndex(idx)
                }
                style={{
                  zIndex,
                  backgroundColor: item.body,
                  color: item.ink,
                  x: isFront && !reduced ? smoothDragX : translateX,
                  y: translateY,
                  rotate: reduced ? 0 : rot,
                  scale,
                  cursor: isFront ? 'grab' : 'pointer',
                }}
                animate={{
                  x: translateX,
                  y: translateY,
                  rotate: reduced ? 0 : rot,
                  scale,
                  opacity: rel > 3 ? 0 : 1 - rel * 0.08,
                }}
                transition={{type: 'spring', stiffness: 280, damping: 28}}
                className={css.rotatedThemeCard}>
                {/* Authentic miniature themed UI scene */}
                <div className={css.themeCardScene}>
                  <div className={css.themeCardSceneTop}>
                    <span
                      className={css.themeCardModePill}
                      style={{
                        backgroundColor: item.highlight,
                        color: item.ink,
                      }}>
                      {item.exportName} · {item.modeLabel}
                    </span>
                    <div className={css.themeCardDots}>
                      <i style={{background: item.accent}} />
                      <i style={{background: item.muted}} />
                    </div>
                  </div>

                  <div
                    className={css.themeCardMiniPanel}
                    style={{backgroundColor: item.surface}}>
                    {(isZh ? item.chipsZh : item.chipsEn).map((chip, cIdx) => (
                      <div
                        key={chip}
                        className={css.themeCardMiniRow}
                        style={{
                          backgroundColor:
                            cIdx === 0 ? item.highlight : 'transparent',
                        }}>
                        <span
                          className={css.themeCardMiniDot}
                          style={{
                            backgroundColor:
                              cIdx === 0 ? item.accent : item.muted,
                          }}
                        />
                        <span style={{color: item.ink}}>{chip}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom frosted dark caption bar */}
                <div className={css.themeCardCaptionBar}>
                  <div className={css.themeCardCaptionLeft}>
                    <strong className={css.themeCardCaptionTitle}>
                      {isZh ? item.titleZh : item.titleEn}
                    </strong>
                    <code className={css.themeCardCaptionPath}>
                      {item.importPath}
                    </code>
                  </div>
                  <span className={css.themeCardCounter}>
                    {idx + 1} of {total}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Left / Right circular deck controls */}
        <div className={css.deckNavControls}>
          <button
            type="button"
            className={css.circleControlBtn}
            onClick={() => stepCard(-1)}
            aria-label={isZh ? '上一套主题' : 'Previous theme'}>
            ←
          </button>
          <span className={css.deckNavIndicator}>
            {activeIndex + 1} / {total}
          </span>
          <button
            type="button"
            className={css.circleControlBtn}
            onClick={() => stepCard(1)}
            aria-label={isZh ? '下一套主题' : 'Next theme'}>
            →
          </button>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * Screen 4: True Sticky 3-Step Soft-to-Sharp Focus Stage
 * ========================================================================== */
function StickyFocusWorkflow({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  const {scrollYProgress} = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', v => {
      if (manualLock) {
        return;
      }
      if (v < 0.34) {
        setActiveStep(0);
      } else if (v < 0.68) {
        setActiveStep(1);
      } else {
        setActiveStep(2);
      }
    });
  }, [scrollYProgress, manualLock]);

  const selectStep = useCallback((idx: number) => {
    setManualLock(true);
    setActiveStep(idx);
    setTimeout(() => setManualLock(false), 900);
  }, []);

  const steps = [
    {
      num: '01',
      titleZh: '定义与编译主题',
      titleEn: 'Define & build theme',
      descZh:
        '在单一源码 authoring 主题令牌，通过 CLI 一键编译出零运行时开销的 light-dark() CSS 与类型声明。',
      descEn:
        'Author tokens in a single TypeScript source and compile zero-runtime light-dark() CSS with full types.',
      cmd: 'astryx theme build src/themes/miyooTheme.ts',
    },
    {
      num: '02',
      titleZh: '挂载 MiYooProvider',
      titleEn: 'Mount MiYooProvider',
      descZh: `在应用根节点接入 miyooTheme 或 canvasTheme，${coreComponentCount}+ 组件自动响应明暗与主题切换。`,
      descEn: `Wrap your root with miyooTheme or canvasTheme and all ${coreComponentCount}+ components adapt seamlessly.`,
      cmd: '<MiYooProvider theme={miyooTheme}>',
    },
    {
      num: '03',
      titleZh: '装配 8 个工作台原语',
      titleEn: 'Compose 8 workbench primitives',
      descZh:
        '直接复用 PanelShell、ToolCapsule、Segmented 等 8 个真实导出的高频工作台组件，统一产品体验。',
      descEn:
        'Compose PanelShell, ToolCapsule, Segmented and all 8 exported workbench primitives straight into shipping UI.',
      cmd: "import { PanelShell, ToolCapsule, Segmented } from '@zhoujieh/miyoo-design'",
    },
  ];

  const current = steps[activeStep] ?? steps[0];
  const progressPct = ((activeStep + 1) / steps.length) * 100;

  return (
    <section ref={trackRef} className={css.stickyWorkflowTrack}>
      <div className={css.stickyWorkflowFrame}>
        {/* Left column: Giant two-tone heading + 3 soft-to-sharp steps */}
        <div className={css.workflowLeftCol}>
          <h2 className={css.workflowHeading}>
            <span className={css.workflowHeadingInk}>
              {isZh ? '从主题令牌' : 'From theme token'}
            </span>
            <br />
            <span className={css.workflowHeadingMuted}>
              {isZh ? '三步定焦交付' : 'to sharp UI in three moves'}
            </span>
          </h2>

          <div className={css.workflowStepList} role="tablist">
            {steps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectStep(idx)}
                  className={`${css.workflowStepCard} ${
                    isActive
                      ? css.workflowStepCardActive
                      : css.workflowStepCardInactive
                  }`}>
                  <div className={css.workflowStepHeader}>
                    <span className={css.workflowStepNum}>{step.num}</span>
                    <span className={css.workflowStepTitle}>
                      {isZh ? step.titleZh : step.titleEn}
                    </span>
                  </div>
                  {isActive && (
                    <p className={css.workflowStepDesc}>
                      {isZh ? step.descZh : step.descEn}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Atmospheric visual focus stage with bottom-right inverted-fillet notch */}
        <div className={css.workflowStageCanvas} data-focus-step={activeStep}>
          <div className={css.workflowStageDots} aria-hidden="true" />
          <div
            className={css.workflowStageGlow}
            style={{
              transform: reduced
                ? 'scale(1)'
                : activeStep === 0
                  ? 'scale(1.18)'
                  : activeStep === 1
                    ? 'scale(1.04)'
                    : 'scale(0.92)',
              opacity: activeStep === 0 ? 0.55 : activeStep === 1 ? 0.78 : 1,
            }}
            aria-hidden="true"
          />

          <div className={css.workflowVisualMount}>
            {activeStep === 0 && (
              <div className={css.tokenTunerPanel}>
                <div className={css.tunerHeader}>
                  <span>
                    {isZh ? '主题令牌调节器' : 'Token Parameter Tuner'}
                  </span>
                  <code>miyooTheme.ts</code>
                </div>
                <div className={css.tunerRow}>
                  <span
                    className={css.tunerDot}
                    style={{background: '#3e481d'}}
                  />
                  <span className={css.tunerKey}>accent.olive</span>
                  <div className={css.tunerBar}>
                    <i style={{width: '74%', background: '#3e481d'}} />
                  </div>
                  <code>#3e481d</code>
                </div>
                <div className={css.tunerRow}>
                  <span
                    className={css.tunerDot}
                    style={{background: '#6D4CF6'}}
                  />
                  <span className={css.tunerKey}>brand.iris</span>
                  <div className={css.tunerBar}>
                    <i style={{width: '86%', background: '#6D4CF6'}} />
                  </div>
                  <code>#6D4CF6</code>
                </div>
                <div className={css.tunerRow}>
                  <span
                    className={css.tunerDot}
                    style={{background: '#ECE6DF'}}
                  />
                  <span className={css.tunerKey}>radius.scale</span>
                  <div className={css.tunerBar}>
                    <i style={{width: '62%', background: '#A994FF'}} />
                  </div>
                  <code>36 / 26 / 18px</code>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className={css.providerMountPreview}>
                <div
                  className={css.providerMiniCard}
                  style={{background: '#f0f0e0', color: '#222614'}}>
                  <span
                    className={css.providerTag}
                    style={{background: '#3e481d', color: '#fff'}}>
                    miyooTheme
                  </span>
                  <strong>{isZh ? '微柚相册' : 'MiYoo Album'}</strong>
                  <code>./themes/miyoo</code>
                </div>
                <div
                  className={css.providerMiniCard}
                  style={{background: '#18181B', color: '#F4F4F5'}}>
                  <span
                    className={css.providerTag}
                    style={{background: '#F4F4F5', color: '#0E0E10'}}>
                    canvasTheme
                  </span>
                  <strong>UX Canvas</strong>
                  <code>./themes/canvas</code>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className={css.primitivesAssemblyBoard}>
                <div className={css.assemblyHeader}>
                  <span>PanelShell · PanelHeader</span>
                  <span className={css.assemblyCloseBtn}>PanelClose ×</span>
                </div>
                <div className={css.assemblyBody}>
                  <div className={css.assemblyPills}>
                    {ALL_EIGHT_PRIMITIVES.map(name => (
                      <span key={name} className={css.assemblyPrimitivePill}>
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom-left frosted live command bar */}
          <div className={css.workflowCmdBar}>
            <span className={css.workflowCmdPrompt}>$</span>
            <code className={css.workflowCmdCode}>{current.cmd}</code>
          </div>

          {/* Bottom-right seamless inverted-fillet concave notch */}
          <div className={css.workflowNotch}>
            <span className={css.workflowNotchText}>
              {activeStep + 1} of {steps.length}
            </span>
            <div className={css.workflowProgressTrack}>
              <div
                className={css.workflowProgressFill}
                style={{width: `${progressPct}%`}}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * Screen 5: 3-Column Aligned Editorial Showcase (`Brand.` / `Product.` / `Motion.`)
 * ========================================================================== */
function EditorialCollageSection() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';

  return (
    <section className={css.collageSection}>
      {/* Top 3-column baseline-aligned display headings */}
      <div className={css.collageHeadingsGrid}>
        <h2 className={css.collageGiantWord}>{isZh ? '品牌.' : 'Brand.'}</h2>
        <h2 className={css.collageGiantWord}>{isZh ? '产品.' : 'Product.'}</h2>
        <h2 className={css.collageGiantWord}>{isZh ? '动效.' : 'Motion.'}</h2>
      </div>

      {/* Middle 3-column strictly aligned visual stages + identical text baseline */}
      <div className={css.collageVisualGrid}>
        {/* Column 1: Brand — Editorial Type Specimen & +7% Optical Lift */}
        <div className={css.collageCol}>
          <div className={`${css.collageStageCard} ${css.collageBrandStage}`}>
            <div className={css.specimenGuideLines} aria-hidden="true">
              <span className={css.specimenRuleTop}>+7%</span>
              <span className={css.specimenRuleBase}>baseline</span>
            </div>
            <div className={css.specimenWordmarkRow}>
              <span className={css.specimenLatin}>MiYoó</span>
              <span className={css.specimenDivider}>/</span>
              <span className={css.specimenCjk}>米由</span>
            </div>
            <div className={css.collageBrandPlaque}>
              <span className={css.plaqueBadge}>C1</span>
              <strong className={css.plaqueMetric}>+7%</strong>
              <span className={css.plaqueSub}>
                {isZh ? '光学字高平衡' : 'Optical lift'}
              </span>
            </div>
          </div>

          <div className={css.collageEditorialCopy}>
            <h3>
              {isZh
                ? '克制而鲜明的品牌识别'
                : 'Restrained, unmistakable identity'}
            </h3>
            <p>
              {isZh
                ? 'C1 雕版人文体字标与光学字高基准沉淀于 /brand，兼顾专业工具冷静感与品牌温度。'
                : 'C1 humanist wordmarks and optical lift baselines live in /brand with calm editorial clarity.'}
            </p>
          </div>
        </div>

        {/* Column 2: Product — Dual-Theme Workbench UI + 8 Exact Primitives */}
        <div className={css.collageCol}>
          <div className={`${css.collageStageCard} ${css.collageProductStage}`}>
            <div className={css.workbenchCardTop}>
              <span>UX Canvas · Workbench</span>
              <span className={css.workbenchMiniSeg}>
                <i>Light</i>
                <b data-active="true">Dark</b>
              </span>
            </div>
            <div className={css.workbenchPrimitiveGrid}>
              {ALL_EIGHT_PRIMITIVES.map(primitive => (
                <span key={primitive} className={css.workbenchPrimitiveChip}>
                  {primitive}
                </span>
              ))}
            </div>
            <div className={css.collageOliveOverlayCard}>
              <span className={css.oliveCardDot} />
              <div>
                <strong>{isZh ? '微柚相册' : 'MiYoo Album'}</strong>
                <span>#3E481D · #F0F0E0</span>
              </div>
            </div>
          </div>

          <div className={css.collageEditorialCopy}>
            <h3>
              {isZh
                ? '直达真实业务的工作台原语'
                : 'Workbench primitives built for shipping'}
            </h3>
            <p>
              {isZh
                ? '从微柚相册到 UX Canvas，8 个高频面板原语与双生产主题同源构建、零割裂切换。'
                : 'Shared across MiYoo Album and UX Canvas with 8 compact workbench primitives and dual themes.'}
            </p>
          </div>
        </div>

        {/* Column 3: Motion — Optical Spring Physics Curve + Brand Swatch Kit */}
        <div className={css.collageCol}>
          <div className={`${css.collageStageCard} ${css.collageMotionStage}`}>
            <svg
              className={css.motionPhysicsSvg}
              viewBox="0 0 360 220"
              fill="none"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient
                  id="miyoo-spring-stroke"
                  x1="20"
                  y1="170"
                  x2="340"
                  y2="70"
                  gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#6D4CF6" stopOpacity="0.4" />
                  <stop offset="45%" stopColor="#A994FF" stopOpacity="1" />
                  <stop offset="100%" stopColor="#C0CBA9" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              {/* Concentric optical depth rings */}
              <circle
                cx="236"
                cy="92"
                r="74"
                stroke="#A994FF"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
              <circle
                cx="236"
                cy="92"
                r="48"
                stroke="#A994FF"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <circle
                cx="236"
                cy="92"
                r="22"
                stroke="#C0CBA9"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              {/* Rest baseline */}
              <line
                x1="20"
                y1="92"
                x2="340"
                y2="92"
                stroke="#F7F3EE"
                strokeOpacity="0.14"
                strokeDasharray="3 5"
              />
              {/* Damped harmonic spring trajectory */}
              <path
                d="M20 168 C 72 168, 92 42, 138 56 C 176 68, 188 112, 224 96 C 254 83, 274 95, 304 92 L 340 92"
                stroke="url(#miyoo-spring-stroke)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Keyframe anchor nodes */}
              <circle cx="20" cy="168" r="4" fill="#6D4CF6" />
              <circle cx="138" cy="56" r="4.5" fill="#A994FF" />
              <circle cx="236" cy="92" r="5" fill="#F7F3EE" />
            </svg>

            {/* Signature inset light brand swatch pill card */}
            <div className={css.collageSwatchPillCard}>
              <div className={css.swatchDotsRow} aria-hidden="true">
                <span style={{background: '#6D4CF6'}} />
                <span style={{background: '#3E481D'}} />
                <span style={{background: '#18181B'}} />
                <span style={{background: '#ECE6DF'}} />
              </div>
              <span className={css.swatchPillCaption}>
                {isZh ? '品牌色盘已锁定' : 'Brand kit locked'}
              </span>
            </div>
          </div>

          <div className={css.collageEditorialCopy}>
            <h3>
              {isZh
                ? '物理阻尼与无障碍降级'
                : 'Spring physics with reduced-motion respect'}
            </h3>
            <p>
              {isZh
                ? '单循环 rAF 弹簧曲线与光学柔焦景深协同驱动，减弱动态偏好下瞬时静默定焦。'
                : 'Single-loop rAF spring curves paired with optical depth, instantly static under reduced motion.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * Screen 6: Full-Bleed Softfocus Closing Stage (Echoing Screen 1)
 * ========================================================================== */
function ClosingFocusStage() {
  const {locale, t} = useLocale();
  const isZh = locale === 'zh-CN';

  return (
    <section className={css.closingStageSection}>
      <div className={css.closingLightTrail} aria-hidden="true" />

      <div className={css.closingContentCol}>
        <h2 className={css.closingHeadline}>
          <span className={css.closingHeadlineInk}>
            {isZh ? '让下一次产品迭代' : 'Bring the next'}
          </span>
          <span className={css.closingHeadlineMuted}>
            {isZh ? '清晰聚焦。' : 'product into focus.'}
          </span>
        </h2>

        <p className={css.closingSubcopy}>
          {isZh
            ? '从 @zhoujieh/miyoo-design v0.2.0 出发，直接接入真实可用的主题、组件与品牌资产。'
            : 'Start with @zhoujieh/miyoo-design v0.2.0 and ship with production themes, components, and brand assets.'}
        </p>

        <div className={css.closingActions}>
          <Link href="/docs/getting-started" className={css.softfocusCtaPill}>
            <span className={css.softfocusCtaBadge} aria-hidden="true">
              <span className={css.softfocusChevrons}>»»</span>
            </span>
            <span className={css.softfocusCtaText}>
              {isZh ? '开始使用' : t('Get started')}
            </span>
          </Link>

          <Link href="/brand" className={css.closingBrandLink}>
            {isZh ? '探索品牌视觉中心 /brand' : 'Explore Brand Studio /brand'} →
          </Link>
        </div>
      </div>

      <div className={css.closingVisualCol} aria-hidden="true">
        <div className={css.closingOpticalStage}>
          <div className={css.closingOpticalHalo} />
          <svg
            className={css.closingOpticalSvg}
            viewBox="0 0 320 320"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient
                id="miyoo-closing-ring-1"
                x1="36"
                y1="36"
                x2="284"
                y2="284"
                gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6D4CF6" stopOpacity="0.52" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#3E481D" stopOpacity="0.34" />
              </linearGradient>
            </defs>
            <circle
              cx="160"
              cy="160"
              r="134"
              stroke="url(#miyoo-closing-ring-1)"
              strokeWidth="1.2"
              strokeDasharray="2 6"
            />
            <circle
              cx="160"
              cy="160"
              r="102"
              stroke="url(#miyoo-closing-ring-1)"
              strokeWidth="1.8"
            />
            <circle
              cx="160"
              cy="160"
              r="64"
              stroke="#A994FF"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <circle cx="160" cy="160" r="5" fill="#6D4CF6" fillOpacity="0.72" />
          </svg>
        </div>
      </div>
    </section>
  );
}

export function MiyooHomeSections({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  return (
    <div className={css.sectionsContainer}>
      <ManifestoAndCapabilities coreComponentCount={coreComponentCount} />
      <ThemeShowcaseStage />
      <StickyFocusWorkflow coreComponentCount={coreComponentCount} />
      <EditorialCollageSection />
      <ClosingFocusStage />
    </div>
  );
}
