// Copyright (c) MiYoo.

'use client';

/**
 * Fact-Grounded, Restraint-First Homepage Sections for MiYoo Design:
 * 1. ThemeFanDeck — Momentum-draggable stacked fan deck of real production themes
 *    (`微柚相册` miyooTheme Light/Dark & `UX Canvas` canvasTheme Light/Dark)
 * 2. WorkflowScrollResolver — 3-step soft-to-sharp sticky scroll resolver
 *    (`defineTheme` CLI -> `MiYooProvider` -> `8` primitives & MCP agent docs)
 * 3. WorkbenchPrimitivesRail — Live interactive controls for the real exported
 *    `@zhoujieh/miyoo-design` primitives
 * 4. BrandPortalAndCta — Lightweight notched portal routing brand VI details
 *    into the dedicated `/brand` column without over-explaining on the homepage
 */

import React, {useCallback, useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {useLocale} from '../../../../components/LocaleProvider';
import {useThemeMode} from '../../../providers';
import {MiyooAvatar} from '../../../../components/MiyooAvatar';
import type {MiyooExpression} from '../../../../components/miyooAvatarPresets';
import {GITHUB_REPO} from '../../../../constants';
import {
  BlurRevealText,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  type DragInfo,
} from '../../../../lib/motionRuntime';
import css from './miyooLanding.module.css';

interface FanThemeCardData {
  id: string;
  titleZh: string;
  titleEn: string;
  modeLabel: 'Light' | 'Dark';
  exportName: string;
  importPath: string;
  body: string;
  surface: string;
  accent: string;
  onAccent: string;
  ink: string;
  muted: string;
  highlight: string;
  summaryZh: string;
  summaryEn: string;
  sampleItemsZh: readonly [string, string, string];
  sampleItemsEn: readonly [string, string, string];
}

const FAN_THEME_DECK: readonly FanThemeCardData[] = [
  {
    id: 'miyoo-light',
    titleZh: '微柚相册 · 暖宣浅色',
    titleEn: 'MiYoo Album · Warm Light',
    modeLabel: 'Light',
    exportName: 'miyooTheme',
    importPath: '@zhoujieh/miyoo-design/themes/miyoo',
    body: '#f0f0e0',
    surface: '#ffffff',
    accent: '#3e481d',
    onAccent: '#ffffff',
    ink: '#212612',
    muted: '#5d6348',
    highlight: 'rgba(62, 72, 29, 0.1)',
    summaryZh: '面向高频图文浏览与商品归档，温润低眩光宣纸底色与自然橄榄主色。',
    summaryEn:
      'Tuned for media-dense album browsing with warm paper & olive contrast.',
    sampleItemsZh: [
      '春季新品胶片选集',
      '精选画册排版 · 36 张',
      '已同步至云端相册',
    ],
    sampleItemsEn: [
      'Spring Editorial Lookbook',
      'Curated Grid · 36 Photos',
      'Synced to Album Cloud',
    ],
  },
  {
    id: 'canvas-dark',
    titleZh: 'UX Canvas · 暗夜工作台',
    titleEn: 'UX Canvas · Dark Workbench',
    modeLabel: 'Dark',
    exportName: 'canvasTheme',
    importPath: '@zhoujieh/miyoo-design/themes/canvas',
    body: '#0E0E10',
    surface: '#18181B',
    accent: '#F4F4F5',
    onAccent: '#0E0E10',
    ink: '#F4F4F5',
    muted: '#A8A8B3',
    highlight: 'rgba(61, 176, 255, 0.16)',
    summaryZh:
      '紧凑字号与中性锌灰层级，不抢夺画布内设计稿色彩，信息色采用 #3DB0FF。',
    summaryEn:
      'Zero-hue zinc neutrals with #3DB0FF selection cues for pro canvas tools.',
    sampleItemsZh: [
      'Frame 01 · 响应式导航流',
      '自动布局间距 12px',
      '状态节点 · #3DB0FF',
    ],
    sampleItemsEn: [
      'Frame 01 · Responsive Flow',
      'Auto-layout Gap 12px',
      'Active Node · #3DB0FF',
    ],
  },
  {
    id: 'miyoo-dark',
    titleZh: '微柚相册 · 松影深色',
    titleEn: 'MiYoo Album · Sage Dark',
    modeLabel: 'Dark',
    exportName: 'miyooTheme',
    importPath: '@zhoujieh/miyoo-design/themes/miyoo',
    body: '#12140e',
    surface: '#1a1c14',
    accent: '#c0cba9',
    onAccent: '#171a11',
    ink: '#edf0e4',
    muted: '#9ba38a',
    highlight: 'rgba(192, 203, 169, 0.14)',
    summaryZh:
      '同一套 light-dark() 语义令牌自动翻转夜间松影绿灰，保持暗光看图舒适度。',
    summaryEn:
      'Automatic light-dark() inversion to calm sage ink for low-light viewing.',
    sampleItemsZh: ['夜间暗房审片模式', '原片色彩零偏色衬底', '快捷键一键导出'],
    sampleItemsEn: [
      'Darkroom Review Mode',
      'Color-accurate Backdrop',
      '1-Key Batch Export',
    ],
  },
  {
    id: 'canvas-light',
    titleZh: 'UX Canvas · 明亮画布',
    titleEn: 'UX Canvas · Light Studio',
    modeLabel: 'Light',
    exportName: 'canvasTheme',
    importPath: '@zhoujieh/miyoo-design/themes/canvas',
    body: '#F2F2F4',
    surface: '#FFFFFF',
    accent: '#18181B',
    onAccent: '#FFFFFF',
    ink: '#18181B',
    muted: '#52525B',
    highlight: 'rgba(0, 155, 255, 0.11)',
    summaryZh:
      '清晰 12px/16px 容器曲率与利落黑墨强调色，适配日间流程图与属性侧栏。',
    summaryEn:
      'Crisp 12px/16px geometry and #18181B ink for daytime flow authoring.',
    sampleItemsZh: [
      '组件检查器 · PanelShell',
      '视图比例 100%',
      '实时协同光标已就绪',
    ],
    sampleItemsEn: [
      'Inspector · PanelShell',
      'Viewport Zoom 100%',
      'Live Cursor Ready',
    ],
  },
];

function ThemeFanDeck() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [activeIndex, setActiveIndex] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(false);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothCursorX = useSpring(cursorX, {
    stiffness: 340,
    damping: 28,
    mass: 0.6,
  });
  const smoothCursorY = useSpring(cursorY, {
    stiffness: 340,
    damping: 28,
    mass: 0.6,
  });

  const stepDeck = useCallback((dir: 1 | -1) => {
    setActiveIndex(
      prev => (prev + dir + FAN_THEME_DECK.length) % FAN_THEME_DECK.length,
    );
  }, []);

  const handleDragEnd = useCallback(
    (_event: PointerEvent, info: DragInfo) => {
      const projected = info.offset.x + info.velocity.x * 0.18;
      if (projected < -55) {
        stepDeck(1);
      } else if (projected > 55) {
        stepDeck(-1);
      }
    },
    [stepDeck],
  );

  const handleArenaPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      cursorX.set(e.clientX - rect.left + 14, false);
      cursorY.set(e.clientY - rect.top - 18, false);
    },
    [cursorX, cursorY],
  );

  return (
    <motion.section
      initial={{opacity: 0, y: 24}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.15}}
      transition={{duration: 0.6, ease: [0.22, 1, 0.36, 1]}}
      aria-labelledby="miyoo-themes-heading">
      <div className={css.fanStageShell}>
        <div className={css.fanStageHeader}>
          <div>
            <span className={css.sectionEyebrow}>
              {isZh
                ? '生产级自有主题 · Light & Dark'
                : 'Production Themes · Light & Dark'}
            </span>
            <h2 id="miyoo-themes-heading" className={css.sectionTitle}>
              <BlurRevealText
                lead={isZh ? '两套真实业务主题，' : 'Two real product themes,'}
                emphasis={isZh ? '与母品牌解耦演进' : 'decoupled by design'}
              />
            </h2>
          </div>

          <div className={css.fanControls}>
            <button
              type="button"
              onClick={() => stepDeck(-1)}
              className={css.circleControlBtn}
              aria-label={isZh ? '上一张主题卡' : 'Previous theme card'}>
              ←
            </button>
            <button
              type="button"
              onClick={() => stepDeck(1)}
              className={css.circleControlBtn}
              aria-label={isZh ? '下一张主题卡' : 'Next theme card'}>
              →
            </button>
            <Link href="/themes" className={css.subtleActionLink}>
              {isZh ? '全部主题' : 'All themes'} →
            </Link>
          </div>
        </div>

        <motion.div
          className={css.fanDeckArena}
          drag="x"
          dragConstraints={{left: -90, right: 90}}
          dragElastic={0.28}
          onDragEnd={handleDragEnd}
          onPointerEnter={() => setCursorVisible(true)}
          onPointerLeave={() => setCursorVisible(false)}
          onPointerMove={handleArenaPointerMove}>
          {cursorVisible ? (
            <motion.span
              className={css.dragCursorPill}
              style={{x: smoothCursorX, y: smoothCursorY}}
              aria-hidden="true">
              ⇄ {isZh ? '拖拽切换' : 'Drag'}
            </motion.span>
          ) : null}

          {FAN_THEME_DECK.map((card, idx) => {
            const total = FAN_THEME_DECK.length;
            let rel = idx - activeIndex;
            if (rel > total / 2) {
              rel -= total;
            }
            if (rel < -total / 2) {
              rel += total;
            }
            const absRel = Math.abs(rel);
            const isFront = rel === 0;
            const xOffset = rel * 76;
            const yOffset = absRel * 14;
            const rotate = rel * 4.5;
            const scale = isFront ? 1 : Math.max(0.84, 1 - absRel * 0.08);
            const opacity = absRel >= 2 ? 0.22 : isFront ? 1 : 0.78;
            const blurPx = isFront ? 0 : absRel * 1.6;

            return (
              <motion.article
                key={card.id}
                onClick={() => setActiveIndex(idx)}
                className={css.fanCardSlot}
                animate={{
                  x: xOffset,
                  y: yOffset,
                  rotate,
                  scale,
                  opacity,
                  filter: `blur(${blurPx}px)`,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 240,
                  damping: 26,
                  mass: 0.9,
                }}
                style={{
                  backgroundColor: card.body,
                  color: card.ink,
                  zIndex: 10 - absRel,
                }}>
                <div style={{padding: '14px 14px 6px'}}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      marginBottom: 12,
                    }}>
                    <div style={{minWidth: 0}}>
                      <div
                        style={{
                          fontFamily:
                            '"JetBrains Mono", ui-monospace, monospace',
                          fontSize: 11.5,
                          color: card.muted,
                          overflowWrap: 'anywhere',
                        }}>
                        {card.importPath}
                      </div>
                      <h3
                        style={{
                          margin: '4px 0 0',
                          fontSize: '1.25rem',
                          fontWeight: 600,
                        }}>
                        {isZh ? card.titleZh : card.titleEn}
                      </h3>
                    </div>
                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 600,
                        backgroundColor: card.accent,
                        color: card.onAccent,
                      }}>
                      {card.exportName}
                    </span>
                  </div>

                  <p
                    style={{
                      margin: '0 0 10px',
                      fontSize: 13.5,
                      lineHeight: 1.55,
                      color: card.muted,
                    }}>
                    {isZh ? card.summaryZh : card.summaryEn}
                  </p>
                </div>

                <div
                  style={{
                    borderRadius: 18,
                    backgroundColor: card.surface,
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}>
                  {(isZh ? card.sampleItemsZh : card.sampleItemsEn).map(
                    (rowText, rIdx) => (
                      <div
                        key={rowText}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: 10,
                          backgroundColor:
                            rIdx === 0 ? card.highlight : 'transparent',
                          fontSize: 12.5,
                          fontWeight: rIdx === 0 ? 600 : 400,
                        }}>
                        <span>{rowText}</span>
                        <span
                          style={{
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: 11,
                            color: card.muted,
                          }}>
                          {rIdx === 0
                            ? card.accent
                            : rIdx === 1
                              ? card.surface
                              : card.body}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </motion.section>
  );
}

function WorkflowScrollResolver({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  const {scrollYProgress} = useScroll({
    target: trackRef,
    offset: ['start center', 'end center'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
  });

  useEffect(() => {
    return smoothProgress.on('change', v => {
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        return;
      }
      const idx = v < 0.36 ? 0 : v < 0.7 ? 1 : 2;
      setActiveStep(prev => (prev === idx ? prev : idx));
    });
  }, [smoothProgress]);

  const steps = [
    {
      num: '01',
      titleZh: '静态编译主题令牌',
      titleEn: 'Compile zero-runtime theme CSS',
      descZh:
        '通过 defineTheme 定义产品专属色彩与圆角，由 astryx theme build 预编译为纯 CSS 变量文件，零运行时样式注入开销。',
      descEn:
        'Author tokens with defineTheme and pre-compile static CSS via astryx theme build with zero runtime style injection.',
      fileLabel: 'packages/miyoo-design/package.json',
      code: `// Compile static light-dark() CSS variables at build time
npx @astryxdesign/cli theme build themes/miyoo/miyooTheme.ts
npx @astryxdesign/cli theme build themes/canvas/canvasTheme.ts`,
    },
    {
      num: '02',
      titleZh: `挂载 MiYooProvider 驱动 ${coreComponentCount}+ 组件`,
      titleEn: `Mount MiYooProvider across ${coreComponentCount}+ components`,
      descZh: `引入预编译主题 CSS 并包裹 MiYooProvider，超过 ${coreComponentCount} 个无障碍基础组件自动适配明暗模式与间距规范。`,
      descEn:
        'Import prebuilt theme CSS and wrap with MiYooProvider to theme every core component with automatic light/dark support.',
      fileLabel: 'app/providers.tsx',
      code: `import '@zhoujieh/miyoo-design/themes/miyoo.css';
import { MiYooProvider } from '@zhoujieh/miyoo-design';
import { Button } from '@astryxdesign/core/Button';

export function App() {
  return (
    <MiYooProvider mode="auto">
      <Button variant="primary" label="导出高清相册" />
    </MiYooProvider>
  );
}`,
    },
    {
      num: '03',
      titleZh: '拼装 8 个工作台原语与智能体文档',
      titleEn: 'Compose 8 workbench primitives & MCP docs',
      descZh:
        '提供 PanelShell、Segmented、ToolCapsule 等解耦原语，并附带 .doc.mjs 元数据供 CLI 与编码智能体精准检索调用。',
      descEn:
        'Build dense tool UIs with PanelShell, Segmented, and ToolCapsule backed by structured .doc.mjs metadata for CLI & MCP agents.',
      fileLabel: 'WorkbenchInspector.tsx',
      code: `import {
  PanelShell, PanelHeader, PanelBody,
  Segmented, ToolCapsule, ListRow,
} from '@zhoujieh/miyoo-design';

// Query structured component docs from terminal or coding agent:
// npx @astryxdesign/cli docs PanelShell`,
    },
  ];

  const current = steps[activeStep];

  return (
    <section
      ref={trackRef}
      className={css.workflowScrollTrack}
      aria-labelledby="miyoo-workflow-heading">
      <div className={css.workflowStickyGrid}>
        <div>
          <span className={css.sectionEyebrow}>
            {isZh ? '接入流程 · 三步定焦' : 'Integration · 3-Step Focus'}
          </span>
          <h2 id="miyoo-workflow-heading" className={css.sectionTitle}>
            <BlurRevealText
              lead={isZh ? '从主题构建到' : 'From static tokens to'}
              emphasis={isZh ? '真实界面交付' : 'shipped product UI'}
            />
          </h2>
          <p className={css.sectionSubtitle} style={{marginBottom: 22}}>
            {isZh
              ? '保留 @astryxdesign/* 完整工程工具链，仅叠加经过产品验证的主题与高密度工作台原语。'
              : 'Keeps the full @astryxdesign/* toolchain intact while layering production-validated themes and workbench primitives.'}
          </p>

          <div className={css.workflowStepList} role="tablist">
            {steps.map((step, idx) => {
              const selected = idx === activeStep;
              return (
                <button
                  key={step.num}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveStep(idx)}
                  className={`${css.workflowStepBtn} ${selected ? css.workflowStepBtnActive : css.workflowStepBtnInactive}`}>
                  <span className={css.workflowStepNum}>STEP {step.num}</span>
                  <span className={css.workflowStepTitle}>
                    {isZh ? step.titleZh : step.titleEn}
                  </span>
                  <span className={css.workflowStepDesc}>
                    {isZh ? step.descZh : step.descEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          key={current.num}
          className={css.workflowPreviewStage}
          initial={{opacity: 0.45, y: 10, filter: 'blur(10px)'}}
          animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
          transition={{duration: 0.44, ease: [0.22, 1, 0.36, 1]}}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
              fontSize: 12.5,
              fontWeight: 600,
              color: 'var(--miyoo-ink-secondary)',
            }}>
            <span
              style={{
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              }}>
              {current.fileLabel}
            </span>
            <span>Apache-2.0 · @astryxdesign/core 0.7.28 · React 19</span>
          </div>

          <pre className={css.workflowCodeBlock}>
            <code>{current.code}</code>
          </pre>

          <div className={css.bottomRightNotch}>
            <div className={css.progressTrack} aria-hidden="true">
              <div
                className={css.progressFill}
                style={{width: `${((activeStep + 1) / steps.length) * 100}%`}}
              />
            </div>
            <span
              style={{
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--miyoo-ink-secondary)',
              }}>
              0{activeStep + 1} / 0{steps.length}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function WorkbenchPrimitivesRail() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const railRef = useRef<HTMLDivElement | null>(null);

  // Interactive micro-states inside each real primitive card!
  const [segVal, setSegVal] = useState<'design' | 'tokens' | 'code'>('design');
  const [activeTool, setActiveTool] = useState<'select' | 'frame' | 'comment'>(
    'select',
  );
  const [activeRow, setActiveRow] = useState<number>(0);

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({left: dir * 320, behavior: 'smooth'});
  };

  return (
    <motion.section
      initial={{opacity: 0, y: 24}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.15}}
      transition={{duration: 0.58, ease: [0.22, 1, 0.36, 1]}}
      aria-labelledby="miyoo-primitives-heading">
      <div className={css.primitivesShell}>
        <div className={css.sectionHeaderRow} style={{marginBottom: 24}}>
          <div>
            <span className={css.sectionEyebrow}>
              {isZh
                ? '@zhoujieh/miyoo-design · 8 个解耦工作台原语'
                : '@zhoujieh/miyoo-design · 8 Decoupled Workbench Primitives'}
            </span>
            <h2 id="miyoo-primitives-heading" className={css.sectionTitle}>
              <BlurRevealText
                lead={
                  isZh ? '为高频工具界面打磨的' : 'Compact primitives built for'
                }
                emphasis={isZh ? '轻量装配原语' : 'real workbench flows'}
              />
            </h2>
          </div>

          <div className={css.fanControls}>
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              className={css.circleControlBtn}
              aria-label={isZh ? '向左滚动原语列表' : 'Scroll primitives left'}>
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              className={css.circleControlBtn}
              aria-label={
                isZh ? '向右滚动原语列表' : 'Scroll primitives right'
              }>
              →
            </button>
            <Link href="/templates" className={css.subtleActionLink}>
              {isZh ? '页面模板' : 'Templates'} →
            </Link>
          </div>
        </div>

        <div ref={railRef} className={css.primitivesRail}>
          {/* Card 1: Segmented */}
          <article className={css.primitiveCard}>
            <div className={css.primitiveCardTop}>
              <span className={css.primitiveNameTag}>Segmented</span>
              <p
                style={{
                  margin: '12px 0 0',
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: 'var(--miyoo-ink-secondary)',
                }}>
                {isZh
                  ? '高密度分段切换器，支持丝滑胶囊焦点过渡与键盘导航。'
                  : 'Compact segmented switcher with shared-pill focus glide.'}
              </p>
            </div>
            <div className={css.primitiveDemoBox}>
              <div className={css.segmentedTrack} style={{width: '100%'}}>
                {(
                  [
                    ['design', isZh ? '画布' : 'Canvas'],
                    ['tokens', isZh ? '令牌' : 'Tokens'],
                    ['code', isZh ? '代码' : 'Code'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSegVal(val)}
                    className={`${css.segmentedBtn} ${segVal === val ? css.segmentedBtnActive : ''}`}
                    style={{flex: 1}}>
                    {segVal === val ? (
                      <motion.span
                        layoutId="primitive-seg-pill"
                        className={css.segmentedActivePill}
                      />
                    ) : null}
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </article>

          {/* Card 2: PanelShell + PanelHeader + PanelBody + PanelClose */}
          <article className={css.primitiveCard}>
            <div className={css.primitiveCardTop}>
              <span className={css.primitiveNameTag}>
                PanelShell · PanelHeader · PanelBody · PanelClose
              </span>
              <p
                style={{
                  margin: '12px 0 0',
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: 'var(--miyoo-ink-secondary)',
                }}>
                {isZh
                  ? '四个正交侧栏面板容器原语，统一画布检查器与抽屉结构。'
                  : 'Four composable inspector panel primitives with unified spacing.'}
              </p>
            </div>
            <div className={css.primitiveDemoBox}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 8,
                  marginBottom: 8,
                  borderBottom: '1px solid rgba(128,120,136,0.16)',
                  fontSize: 12,
                  fontWeight: 600,
                }}>
                <span>{isZh ? '图层属性 · Inspector' : 'Layer Inspector'}</span>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 999,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--miyoo-surface-elevated)',
                    fontSize: 11,
                  }}>
                  ×
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  color: 'var(--miyoo-ink-secondary)',
                }}>
                <span>Radius</span>
                <span style={{fontFamily: '"JetBrains Mono", monospace'}}>
                  16px · --radius-container
                </span>
              </div>
            </div>
          </article>

          {/* Card 3: ToolCapsule */}
          <article className={css.primitiveCard}>
            <div className={css.primitiveCardTop}>
              <span className={css.primitiveNameTag}>ToolCapsule</span>
              <p
                style={{
                  margin: '12px 0 0',
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: 'var(--miyoo-ink-secondary)',
                }}>
                {isZh
                  ? '悬浮画布工具栏胶囊，按功能分组组织高频操作工具。'
                  : 'Floating toolbar capsule grouping high-frequency canvas actions.'}
              </p>
            </div>
            <div
              className={css.primitiveDemoBox}
              style={{display: 'flex', justifyContent: 'center'}}>
              <div
                style={{
                  display: 'inline-flex',
                  gap: 6,
                  padding: 4,
                  borderRadius: 999,
                  background: 'var(--miyoo-surface-elevated)',
                }}>
                {(
                  [
                    ['select', isZh ? '选择 V' : 'Select V'],
                    ['frame', isZh ? '画板 F' : 'Frame F'],
                    ['comment', isZh ? '批注 C' : 'Note C'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTool(id)}
                    style={{
                      border: 'none',
                      borderRadius: 999,
                      padding: '6px 11px',
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                      background:
                        activeTool === id
                          ? 'var(--miyoo-ink-primary)'
                          : 'transparent',
                      color:
                        activeTool === id
                          ? 'var(--miyoo-bg-paper)'
                          : 'var(--miyoo-ink-secondary)',
                      transition:
                        'background-color 180ms ease, color 180ms ease',
                    }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </article>

          {/* Card 4: SectionHeader + ListRow */}
          <article className={css.primitiveCard}>
            <div className={css.primitiveCardTop}>
              <span className={css.primitiveNameTag}>
                SectionHeader · ListRow
              </span>
              <p
                style={{
                  margin: '12px 0 0',
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: 'var(--miyoo-ink-secondary)',
                }}>
                {isZh
                  ? '分组标题与高密度列表行，适配资源树、相册列表与快捷设置。'
                  : 'Structured section headers and compact selectable rows.'}
              </p>
            </div>
            <div className={css.primitiveDemoBox}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--miyoo-ink-muted)',
                  marginBottom: 6,
                }}>
                {isZh ? '已导出主题' : 'EXPORTED THEMES'}
              </div>
              {(isZh
                ? ['miyooTheme (微柚相册)', 'canvasTheme (UX Canvas)']
                : ['miyooTheme (MiYoo Album)', 'canvasTheme (UX Canvas)']
              ).map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveRow(idx)}
                  style={{
                    width: '100%',
                    border: 'none',
                    borderRadius: 10,
                    padding: '6px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 12,
                    fontWeight: activeRow === idx ? 600 : 400,
                    cursor: 'pointer',
                    background:
                      activeRow === idx
                        ? 'var(--miyoo-surface-elevated)'
                        : 'transparent',
                    color: 'var(--miyoo-ink-primary)',
                  }}>
                  <span>{label}</span>
                  <span style={{color: 'var(--miyoo-iris-primary)'}}>
                    {activeRow === idx ? '●' : '○'}
                  </span>
                </button>
              ))}
            </div>
          </article>
        </div>
      </div>
    </motion.section>
  );
}

function BrandPortalAndCta({coreComponentCount}: {coreComponentCount: number}) {
  const {locale} = useLocale();
  const {mode} = useThemeMode();
  const isZh = locale === 'zh-CN';
  const [expr, setExpr] = useState<MiyooExpression>('idle');

  return (
    <motion.section
      initial={{opacity: 0, y: 22}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.15}}
      transition={{duration: 0.58, ease: [0.22, 1, 0.36, 1]}}
      className={css.closingSplitGrid}
      aria-label={isZh ? '品牌专栏与快速接入' : 'Brand column and quick start'}>
      <div
        className={css.brandPortalCard}
        onPointerEnter={() => setExpr('happy')}
        onPointerLeave={() => setExpr('idle')}>
        <div className={css.brandPortalTop}>
          <div style={{maxWidth: 430}}>
            <span className={css.sectionEyebrow}>
              <span className={css.irisPulseDot} aria-hidden="true" />
              {isZh
                ? '独立品牌栏目 · /brand'
                : 'Dedicated Brand Column · /brand'}
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(1.45rem, 2.4vw, 2rem)',
                lineHeight: 1.18,
                letterSpacing: '-0.025em',
                fontWeight: 600,
              }}>
              {isZh
                ? '米由设计品牌视觉体系与资产中心'
                : 'MiYoo Brand Visual System & Asset Studio'}
            </h2>
            <p
              style={{
                margin: '10px 0 0',
                fontSize: 14.5,
                lineHeight: 1.6,
                color: 'var(--miyoo-ink-secondary)',
              }}>
              {isZh
                ? '定制中英文字标（C1 雕版骨力人文体）、灵动鸢尾紫色盘、对内五阶灰阶弹簧头像与 Blender 24fps 真 3D 表情包均集中收纳于独立品牌栏目。'
                : 'Explore custom C1 humanist logotypes, Iris Balanced WCAG tokens, grayscale spring AI avatars, and Blender 24fps 3D stickers in our standalone Brand Studio.'}
            </p>
          </div>

          <div
            style={{
              borderRadius: 18,
              background: 'var(--miyoo-surface-elevated)',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}>
            <MiyooAvatar
              expression={expr}
              theme={mode === 'dark' ? 'dark' : 'light'}
              size={124}
            />
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11,
                color: 'var(--miyoo-ink-muted)',
              }}>
              MiyooAvatar · {expr}
            </span>
          </div>
        </div>

        <div className={css.brandPortalActions}>
          <Link href="/brand" className={css.primaryPillLink}>
            {isZh ? '进入品牌栏目' : 'Explore Brand Studio'} →
          </Link>
          <Link href="/brand#assets" className={css.subtleActionLink}>
            {isZh ? '下载 SVG 字标与色板' : 'Download SVGs & Tokens'}
          </Link>
        </div>
      </div>

      <div className={css.quickStartCard}>
        <div>
          <span
            style={{
              display: 'inline-block',
              padding: '4px 11px',
              borderRadius: 999,
              background: 'rgba(176, 145, 226, 0.2)',
              color: '#d8c5f7',
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 14,
            }}>
            @zhoujieh/miyoo-design v0.2.0
          </span>
          <h2 className={css.quickStartTitle}>
            {isZh
              ? '从真实可用的设计资产开始下一次产品迭代'
              : 'Start your next iteration with real, reusable assets'}
          </h2>
          <p className={css.quickStartDesc}>
            {isZh
              ? `直接查阅 ${coreComponentCount}+ 组件交互示例、在线实验室与智能体 CLI 指南。`
              : `Jump straight into ${coreComponentCount}+ live component docs, interactive Playground, and CLI agent workflows.`}
          </p>
        </div>

        <div style={{display: 'flex', flexWrap: 'wrap', gap: 10}}>
          <Link href="/docs/getting-started" className={css.lightOnDarkPill}>
            {isZh ? '快速开始' : 'Get started'} →
          </Link>
          <Link href="/playground" className={css.ghostOnDarkPill}>
            {isZh ? '打开实验室' : 'Playground'}
          </Link>
          <a
            href={GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            className={css.ghostOnDarkPill}>
            GitHub ↗
          </a>
        </div>
      </div>
    </motion.section>
  );
}

export function MiyooHomeSections({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  return (
    <div className={css.sectionsContainer}>
      <ThemeFanDeck />
      <WorkflowScrollResolver coreComponentCount={coreComponentCount} />
      <WorkbenchPrimitivesRail />
      <BrandPortalAndCta coreComponentCount={coreComponentCount} />
    </div>
  );
}
