// Copyright (c) MiYoo.

'use client';

/**
 * Live Interactive MiYoo Canvas Component Workbench.
 *
 * Renders the real `@zhoujieh/miyoo-design` workbench primitives (`MiYooProvider`,
 * `PanelShell`, `PanelHeader`, `PanelBody`, `PanelClose`, `Segmented`,
 * `ToolCapsule`, `SectionHeader`, `ListRow`) composed alongside real
 * `@astryxdesign/core` controls (`Button`, `Badge`, `Switch`, `Slider`,
 * `TextInput`) inside `canvasTheme` (with 1-click Light/Dark & `miyooTheme`
 * comparison and X-Ray component boundary inspection).
 */

import React, {useEffect, useState} from 'react';
import Link from 'next/link';
import {
  ListRow,
  MiYooProvider,
  PanelClose,
  PanelHeader,
  PanelShell,
  SectionHeader,
  Segmented,
  ToolCapsule,
} from '@zhoujieh/miyoo-design';
import {canvasTheme} from '@zhoujieh/miyoo-design/themes/canvas';
import {miyooTheme} from '@zhoujieh/miyoo-design/themes/miyoo';
import {Badge} from '@astryxdesign/core/Badge';
import {Button} from '@astryxdesign/core/Button';
import {Slider} from '@astryxdesign/core/Slider';
import {Switch} from '@astryxdesign/core/Switch';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useThemeMode} from '../app/providers';
import {useLocale} from './LocaleProvider';
import css from './MiyooCanvasWorkbench.module.css';

export type WorkbenchPrimitiveName =
  | 'PanelShell'
  | 'PanelHeader'
  | 'PanelBody'
  | 'Segmented'
  | 'ToolCapsule'
  | 'SectionHeader'
  | 'ListRow'
  | 'MiYooProvider';

const PRIMITIVE_CHIPS: readonly WorkbenchPrimitiveName[] = [
  'Segmented',
  'ToolCapsule',
  'PanelShell',
  'PanelHeader',
  'SectionHeader',
  'ListRow',
  'PanelBody',
  'MiYooProvider',
];

interface ArtboardItem {
  id: string;
  titleZh: string;
  titleEn: string;
  size: string;
  stateZh: string;
  stateEn: string;
  w: number;
  h: number;
}

const ARTBOARDS: readonly ArtboardItem[] = [
  {
    id: 'ab-01',
    titleZh: '01 · 画布工作台默认态',
    titleEn: '01 · Workbench Default State',
    size: '1440×900',
    stateZh: '主评审稿',
    stateEn: 'Primary',
    w: 1440,
    h: 900,
  },
  {
    id: 'ab-02',
    titleZh: '02 · 侧栏折叠与批注对比',
    titleEn: '02 · Collapsed Inspector Diff',
    size: '1440×900',
    stateZh: '状态对比',
    stateEn: 'State Diff',
    w: 1440,
    h: 900,
  },
  {
    id: 'ab-03',
    titleZh: '03 · 窄屏抽屉自适应视图',
    titleEn: '03 · Compact Drawer Viewport',
    size: '390×844',
    stateZh: '响应式',
    stateEn: 'Responsive',
    w: 390,
    h: 844,
  },
];

interface AnnotationItem {
  id: string;
  pin: string;
  titleZh: string;
  titleEn: string;
  metaZh: string;
  metaEn: string;
  artboardId: string;
  pos: {top: string; right: string};
}

const INITIAL_ANNOTATIONS: readonly AnnotationItem[] = [
  {
    id: 'note-1',
    pin: '1',
    titleZh: 'Segmented 滑块弹簧过渡',
    titleEn: 'Segmented sliding thumb curve',
    metaZh: '220ms · 已校验',
    metaEn: '220ms · Verified',
    artboardId: 'ab-01',
    pos: {top: '14px', right: '16px'},
  },
  {
    id: 'note-2',
    pin: '2',
    titleZh: '选中态蓝 #009BFF / #3DB0FF',
    titleEn: 'Selection accent #009BFF / #3DB0FF',
    metaZh: '零色相锌灰衬底',
    metaEn: 'Zero-hue zinc base',
    artboardId: 'ab-01',
    pos: {top: '62%', right: '22px'},
  },
  {
    id: 'note-3',
    pin: '3',
    titleZh: '紧凑圆角 12 / 8 / 4px 层级',
    titleEn: 'Compact 12 / 8 / 4px radius scale',
    metaZh: 'canvasTheme 令牌',
    metaEn: 'canvasTheme token',
    artboardId: 'ab-02',
    pos: {top: '20px', right: '20px'},
  },
];

export function MiyooCanvasWorkbench({
  variant = 'home',
}: {
  variant?: 'home' | 'gallery';
}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const {mode: siteMode} = useThemeMode();

  const [themeKey, setThemeKey] = useState<'canvas' | 'miyoo'>('canvas');
  const [workbenchMode, setWorkbenchMode] = useState<'light' | 'dark'>('dark');
  const [xray, setXray] = useState(false);
  const [spotlight, setSpotlight] = useState<WorkbenchPrimitiveName | null>(
    null,
  );

  // Sync initial dark/light preference when site mode changes, defaulting dark on initial load for authentic MiYoo Canvas workbench feel
  useEffect(() => {
    setWorkbenchMode(siteMode === 'light' ? 'light' : 'dark');
  }, [siteMode]);

  // Real workbench interactive states
  const [viewMode, setViewMode] = useState<string>('side-by-side');
  const [activeTool, setActiveTool] = useState<
    'select' | 'artboard' | 'diff' | 'pin'
  >('select');
  const [selectedArtboardId, setSelectedArtboardId] = useState<string>('ab-01');
  const [activePinId, setActivePinId] = useState<string>('note-1');
  const [resolvedPins, setResolvedPins] = useState<Record<string, boolean>>({});
  const [artboardsOpen, setArtboardsOpen] = useState(true);
  const [notesOpen, setNotesOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<string>('inspect');
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [cardRadius, setCardRadius] = useState<number>(12);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [customTitle, setCustomTitle] = useState<string>('');

  const activeTheme = themeKey === 'canvas' ? canvasTheme : miyooTheme;
  const currentArtboard =
    ARTBOARDS.find(a => a.id === selectedArtboardId) ?? ARTBOARDS[0];
  const displayedArtboards =
    viewMode === 'focus'
      ? [currentArtboard]
      : [
          currentArtboard,
          ARTBOARDS.find(a => a.id !== currentArtboard.id) ?? ARTBOARDS[1],
        ];

  const toggleSpotlight = (name: WorkbenchPrimitiveName) => {
    setSpotlight(prev => {
      const next = prev === name ? null : name;
      if (next) {
        setXray(true);
      }
      return next;
    });
  };

  const isSpotlit = (name: WorkbenchPrimitiveName) =>
    xray && (spotlight === null || spotlight === name);

  return (
    <section
      className={css.sectionWrap}
      data-canvas-workbench={variant}
      aria-label={
        isZh
          ? 'MiYoo Canvas 真实组件交互工作台'
          : 'MiYoo Canvas Live Component Workbench'
      }>
      {/* Section Header & Instant Theme / Mode / X-Ray Switchers */}
      <div className={css.headerBar}>
        <div className={css.headerTextGroup}>
          <span className={css.eyebrowRow}>
            <span className={css.liveDot} aria-hidden="true" />
            <span>
              {isZh
                ? 'MiYoo Canvas · 真实组件在线实装预览'
                : 'MiYoo Canvas · Live Component Workbench'}
            </span>
          </span>
          <h2 className={css.title}>
            {isZh
              ? '直接在 MiYoo Canvas 工作台里体验真实组件'
              : 'Experience real MiYoo Canvas components in action'}
          </h2>
          <p className={css.subtitle}>
            {isZh
              ? '下方工作台由 @zhoujieh/miyoo-design 导出的 8 个工作台原语与 @astryxdesign/core 基础组件实时渲染，默认搭载高密度 canvasTheme。'
              : 'Rendered live with the 8 @zhoujieh/miyoo-design workbench primitives and @astryxdesign/core controls under canvasTheme.'}
          </p>
        </div>

        <div className={css.topControls}>
          <div
            className={css.controlPillGroup}
            role="group"
            aria-label={isZh ? '切换工作台主题' : 'Switch workbench theme'}>
            <button
              type="button"
              className={css.controlPillBtn}
              data-active={themeKey === 'canvas' ? 'true' : 'false'}
              onClick={() => setThemeKey('canvas')}>
              <span>MiYoo Canvas</span>
              <code>canvasTheme</code>
            </button>
            <button
              type="button"
              className={css.controlPillBtn}
              data-active={themeKey === 'miyoo' ? 'true' : 'false'}
              onClick={() => setThemeKey('miyoo')}>
              <span>{isZh ? '微柚相册' : 'MiYoo Album'}</span>
              <code>miyooTheme</code>
            </button>
          </div>

          <div
            className={css.controlPillGroup}
            role="group"
            aria-label={isZh ? '切换明暗模式' : 'Switch color mode'}>
            <button
              type="button"
              className={css.controlPillBtn}
              data-active={workbenchMode === 'light' ? 'true' : 'false'}
              onClick={() => setWorkbenchMode('light')}>
              ☀ Light
            </button>
            <button
              type="button"
              className={css.controlPillBtn}
              data-active={workbenchMode === 'dark' ? 'true' : 'false'}
              onClick={() => setWorkbenchMode('dark')}>
              ☾ Dark
            </button>
          </div>

          <button
            type="button"
            className={css.xrayToggleBtn}
            data-active={xray ? 'true' : 'false'}
            onClick={() => {
              setXray(v => !v);
              if (xray) {
                setSpotlight(null);
              }
            }}>
            <span>{xray ? '●' : '○'}</span>
            <span>{isZh ? '组件边界透视' : 'Inspect Boundaries'}</span>
          </button>
        </div>
      </div>

      {/* Quick Primitive Filter & Direct Link to Component Docs */}
      <div className={css.primitiveFilterStrip}>
        {PRIMITIVE_CHIPS.map(name => (
          <button
            key={name}
            type="button"
            className={css.primitiveChip}
            data-selected={spotlight === name ? 'true' : 'false'}
            onClick={() => toggleSpotlight(name)}>
            <span>{name}</span>
          </button>
        ))}

        {variant === 'home' ? (
          <Link href="/components" className={css.docJumpLink}>
            {isZh ? '查看全部组件文档 →' : 'Browse all component docs →'}
          </Link>
        ) : (
          <Link
            href={`/components/${spotlight ?? 'PanelShell'}`}
            className={css.docJumpLink}>
            {isZh
              ? `打开 ${spotlight ?? 'PanelShell'} API →`
              : `Open ${spotlight ?? 'PanelShell'} API →`}
          </Link>
        )}
      </div>

      {/* Real MiYooProvider + canvasTheme Live 3-Column Workbench */}
      <div
        className={css.spotlightRing}
        data-spotlight={spotlight === 'MiYooProvider' ? 'true' : 'false'}>
        <MiYooProvider theme={activeTheme} mode={workbenchMode}>
          <div className={css.workbenchFrame}>
            {/* Top Workbench Bar with Real Segmented Control */}
            <div className={css.workbenchTopBar}>
              <div className={css.workspaceBreadcrumb}>
                <span className={css.windowTraffic} aria-hidden="true">
                  <span className={css.trafficDot} />
                  <span className={css.trafficDot} />
                  <span className={css.trafficDot} />
                </span>
                <span>MiYoo Canvas</span>
                <span className={css.workspaceMetaCode}>
                  {themeKey === 'canvas' ? 'canvasTheme' : 'miyooTheme'} ·{' '}
                  {workbenchMode}
                </span>
                {xray && (
                  <Link
                    href="/components/MiYooProvider"
                    className={css.xrayBadge}>
                    MiYooProvider ↗
                  </Link>
                )}
              </div>

              <div
                className={css.spotlightRing}
                data-spotlight={isSpotlit('Segmented') ? 'true' : 'false'}
                style={{display: 'inline-flex', alignItems: 'center', gap: 6}}>
                {isSpotlit('Segmented') && (
                  <Link href="/components/Segmented" className={css.xrayBadge}>
                    Segmented ↗
                  </Link>
                )}
                <Segmented
                  label={isZh ? '画布视图模式' : 'Canvas view mode'}
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    {
                      value: 'side-by-side',
                      label: isZh ? '多画板并排' : 'Side-by-Side',
                    },
                    {
                      value: 'diff',
                      label: isZh ? '状态对比' : 'State Diff',
                    },
                    {
                      value: 'focus',
                      label: isZh ? '单画板聚焦' : 'Single Focus',
                    },
                  ]}
                />
              </div>

              <div
                style={{display: 'inline-flex', alignItems: 'center', gap: 8}}>
                {!inspectorOpen && (
                  <Button
                    variant="secondary"
                    size="sm"
                    label={isZh ? '展开检查器' : 'Show Inspector'}
                    onClick={() => setInspectorOpen(true)}
                  />
                )}
                <Badge
                  label={`${zoomPct}%`}
                  variant={themeKey === 'canvas' ? 'blue' : 'neutral'}
                />
              </div>
            </div>

            {/* 3-Column Body: Left PanelShell + Center Artboards & ToolCapsule + Right PanelShell */}
            <div className={css.workbenchGrid}>
              {/* LEFT PANEL: PanelShell + PanelHeader + SectionHeader + ListRow */}
              <div
                className={css.spotlightRing}
                data-spotlight={isSpotlit('PanelShell') ? 'true' : 'false'}
                style={{display: 'flex', flexDirection: 'column'}}>
                <PanelShell
                  style={{flex: 1}}
                  header={
                    <PanelHeader
                      title={isZh ? '画板与批注' : 'Artboards & Pins'}
                      subtitle="3 frames"
                      actions={
                        isSpotlit('PanelHeader') ? (
                          <Link
                            href="/components/PanelHeader"
                            className={css.xrayBadge}>
                            PanelHeader ↗
                          </Link>
                        ) : undefined
                      }
                    />
                  }>
                  <div
                    className={css.spotlightRing}
                    data-spotlight={
                      isSpotlit('SectionHeader') ? 'true' : 'false'
                    }>
                    <SectionHeader
                      title={isZh ? '画板列表' : 'Artboards'}
                      count={ARTBOARDS.length}
                      expanded={artboardsOpen}
                      onToggle={() => setArtboardsOpen(o => !o)}
                    />
                    {isSpotlit('SectionHeader') && (
                      <div style={{padding: '2px 8px'}}>
                        <Link
                          href="/components/SectionHeader"
                          className={css.xrayBadge}>
                          SectionHeader ↗
                        </Link>
                      </div>
                    )}
                  </div>

                  {artboardsOpen && (
                    <div
                      className={css.spotlightRing}
                      data-spotlight={isSpotlit('ListRow') ? 'true' : 'false'}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                      }}>
                      {ARTBOARDS.map(ab => (
                        <ListRow
                          key={ab.id}
                          compact
                          selected={ab.id === selectedArtboardId}
                          onClick={() => {
                            setSelectedArtboardId(ab.id);
                            setCustomTitle('');
                          }}
                          icon={
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 16 16"
                              fill="none"
                              aria-hidden="true">
                              <rect
                                x="2.2"
                                y="3"
                                width="11.6"
                                height="10"
                                rx="2"
                                stroke="currentColor"
                                strokeWidth="1.5"
                              />
                            </svg>
                          }
                          text={isZh ? ab.titleZh : ab.titleEn}
                          meta={ab.size}
                        />
                      ))}
                      {isSpotlit('ListRow') && (
                        <div style={{padding: '2px 8px'}}>
                          <Link
                            href="/components/ListRow"
                            className={css.xrayBadge}>
                            ListRow ↗
                          </Link>
                        </div>
                      )}
                    </div>
                  )}

                  <SectionHeader
                    title={isZh ? '评审批注' : 'Review Pins'}
                    count={
                      INITIAL_ANNOTATIONS.filter(n => !resolvedPins[n.id])
                        .length
                    }
                    expanded={notesOpen}
                    onToggle={() => setNotesOpen(o => !o)}
                  />

                  {notesOpen && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                      }}>
                      {INITIAL_ANNOTATIONS.map(note => {
                        const isDone = Boolean(resolvedPins[note.id]);
                        return (
                          <ListRow
                            key={note.id}
                            stacked
                            selected={activePinId === note.id}
                            onClick={() => {
                              setActivePinId(note.id);
                              setSelectedArtboardId(note.artboardId);
                            }}
                            icon={
                              <span
                                style={{
                                  fontFamily: '"JetBrains Mono", monospace',
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}>
                                #{note.pin}
                              </span>
                            }
                            text={
                              <span
                                style={{
                                  textDecoration: isDone
                                    ? 'line-through'
                                    : 'none',
                                  opacity: isDone ? 0.55 : 1,
                                }}>
                                {isZh ? note.titleZh : note.titleEn}
                              </span>
                            }
                            meta={
                              isDone
                                ? isZh
                                  ? '已解决 ✓'
                                  : 'Resolved ✓'
                                : isZh
                                  ? note.metaZh
                                  : note.metaEn
                            }
                            actions={
                              <button
                                type="button"
                                className="ui-tool-button"
                                aria-label={
                                  isZh ? '切换批注解决状态' : 'Toggle resolved'
                                }
                                onClick={() =>
                                  setResolvedPins(prev => ({
                                    ...prev,
                                    [note.id]: !prev[note.id],
                                  }))
                                }>
                                {isDone ? '↺' : '✓'}
                              </button>
                            }
                          />
                        );
                      })}
                    </div>
                  )}
                </PanelShell>
              </div>

              {/* CENTER VIEWPORT: Multi-Artboard Stage + Floating ToolCapsule */}
              <div
                className={css.canvasViewport}
                data-grid={showGrid ? 'true' : 'false'}>
                <div className={css.viewportStatusRow}>
                  <Badge
                    label={
                      viewMode === 'side-by-side'
                        ? isZh
                          ? '并排对比视图'
                          : 'Side-by-Side View'
                        : viewMode === 'diff'
                          ? isZh
                            ? '状态差异视图'
                            : 'State Diff View'
                          : isZh
                            ? '单画板聚焦'
                            : 'Focus View'
                    }
                    variant="neutral"
                  />
                  <span className={css.workspaceMetaCode}>
                    {isZh ? '当前工具：' : 'Tool: '}
                    {activeTool.toUpperCase()}
                  </span>
                </div>

                <div
                  className={css.artboardsStage}
                  data-view={viewMode}
                  style={{transform: `scale(${(zoomPct / 100).toFixed(2)})`}}>
                  {displayedArtboards.map((ab, idx) => {
                    const isPrimarySelected = ab.id === currentArtboard.id;
                    const pins = INITIAL_ANNOTATIONS.filter(
                      p => p.artboardId === ab.id,
                    );
                    const headingText =
                      isPrimarySelected && customTitle.trim()
                        ? customTitle.trim()
                        : isZh
                          ? ab.titleZh
                          : ab.titleEn;

                    return (
                      <div
                        key={ab.id}
                        className={css.artboardFrame}
                        data-selected={isPrimarySelected ? 'true' : 'false'}
                        style={{borderRadius: `${cardRadius}px`}}
                        onClick={() => setSelectedArtboardId(ab.id)}>
                        {showPins &&
                          pins.map(pin => (
                            <button
                              key={pin.id}
                              type="button"
                              className={css.annotationPin}
                              data-active={
                                activePinId === pin.id ? 'true' : 'false'
                              }
                              style={pin.pos}
                              onClick={e => {
                                e.stopPropagation();
                                setActivePinId(pin.id);
                                setSelectedArtboardId(ab.id);
                              }}
                              aria-label={`Pin ${pin.pin}`}>
                              {pin.pin}
                            </button>
                          ))}

                        <div className={css.artboardLabelBar}>
                          <span>{headingText}</span>
                          <code className={css.artboardDimCode}>{ab.size}</code>
                        </div>

                        <div className={css.artboardMockBody}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8,
                            }}>
                            <Badge
                              label={isZh ? ab.stateZh : ab.stateEn}
                              variant={
                                isPrimarySelected
                                  ? 'blue'
                                  : idx === 1 && viewMode === 'diff'
                                    ? 'purple'
                                    : 'neutral'
                              }
                            />
                            <span className={css.artboardDimCode}>
                              r={cardRadius}px
                            </span>
                          </div>

                          <div className={css.mockFieldRow}>
                            <span>
                              {idx === 0
                                ? isZh
                                  ? '吸附像素网格'
                                  : 'Pixel Grid Snap'
                                : isZh
                                  ? '实时对比叠加'
                                  : 'Diff Overlay'}
                            </span>
                            <Badge
                              label={showGrid ? 'ON' : 'OFF'}
                              variant={showGrid ? 'green' : 'gray'}
                            />
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              flexWrap: 'wrap',
                            }}>
                            <Button
                              variant="primary"
                              size="sm"
                              label={
                                idx === 0
                                  ? isZh
                                    ? '发起评审'
                                    : 'Start Review'
                                  : isZh
                                    ? '同步状态'
                                    : 'Sync State'
                              }
                              onClick={() => setSelectedArtboardId(ab.id)}
                            />
                            <Button
                              variant="secondary"
                              size="sm"
                              label={isZh ? '复制链接' : 'Copy Link'}
                              onClick={() => setSelectedArtboardId(ab.id)}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Floating Bottom ToolCapsule */}
                <div className={css.floatingCapsuleDock}>
                  <div
                    className={css.spotlightRing}
                    data-spotlight={isSpotlit('ToolCapsule') ? 'true' : 'false'}
                    style={{
                      display: 'inline-flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                    }}>
                    {isSpotlit('ToolCapsule') && (
                      <Link
                        href="/components/ToolCapsule"
                        className={css.xrayBadge}>
                        ToolCapsule ↗
                      </Link>
                    )}
                    <ToolCapsule
                      groups={[
                        {
                          id: 'tools',
                          label: isZh ? '画布工具' : 'Canvas tools',
                          actions: (
                            <>
                              {(
                                [
                                  ['select', isZh ? '选择 V' : 'Select V'],
                                  ['artboard', isZh ? '画板 F' : 'Frame F'],
                                  ['diff', isZh ? '对比 D' : 'Diff D'],
                                  ['pin', isZh ? '批注 C' : 'Pin C'],
                                ] as const
                              ).map(([toolId, label]) => (
                                <button
                                  key={toolId}
                                  type="button"
                                  className="ui-tool-button"
                                  data-active={
                                    activeTool === toolId ? 'true' : 'false'
                                  }
                                  aria-pressed={activeTool === toolId}
                                  onClick={() => {
                                    setActiveTool(toolId);
                                    if (toolId === 'diff') {
                                      setViewMode('diff');
                                    } else if (toolId === 'pin') {
                                      setShowPins(true);
                                    }
                                  }}>
                                  {label}
                                </button>
                              ))}
                            </>
                          ),
                        },
                        {
                          id: 'zoom',
                          label: isZh ? '视图缩放' : 'Viewport zoom',
                          actions: (
                            <>
                              <button
                                type="button"
                                className="ui-tool-button"
                                aria-label={isZh ? '缩小画布' : 'Zoom out'}
                                onClick={() =>
                                  setZoomPct(z => Math.max(80, z - 10))
                                }>
                                −
                              </button>
                              <button
                                type="button"
                                className="ui-tool-button"
                                onClick={() => setZoomPct(100)}>
                                {zoomPct}%
                              </button>
                              <button
                                type="button"
                                className="ui-tool-button"
                                aria-label={isZh ? '放大画布' : 'Zoom in'}
                                onClick={() =>
                                  setZoomPct(z => Math.min(115, z + 10))
                                }>
                                +
                              </button>
                            </>
                          ),
                        },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* RIGHT INSPECTOR PANEL: PanelShell + PanelClose + PanelHeader + PanelBody + Core Controls */}
              {inspectorOpen ? (
                <div
                  className={css.spotlightRing}
                  data-spotlight={
                    isSpotlit('PanelBody') || isSpotlit('PanelShell')
                      ? 'true'
                      : 'false'
                  }
                  style={{display: 'flex', flexDirection: 'column'}}>
                  <PanelClose.Provider
                    value={
                      <button
                        type="button"
                        className="ui-tool-button"
                        aria-label={isZh ? '收起检查器' : 'Close inspector'}
                        onClick={() => setInspectorOpen(false)}>
                        ×
                      </button>
                    }>
                    <PanelShell
                      style={{flex: 1}}
                      header={
                        <PanelHeader
                          title={isZh ? '属性检查器' : 'Inspector'}
                          badge={
                            <Badge
                              label={themeKey === 'canvas' ? 'canvas' : 'miyoo'}
                              variant="blue"
                            />
                          }
                        />
                      }>
                      {isSpotlit('PanelBody') && (
                        <div>
                          <Link
                            href="/components/PanelBody"
                            className={css.xrayBadge}>
                            PanelBody ↗
                          </Link>
                        </div>
                      )}

                      <Segmented
                        label={isZh ? '检查器面板切换' : 'Inspector tab'}
                        layout="fill"
                        value={inspectorTab}
                        onChange={setInspectorTab}
                        options={[
                          {
                            value: 'inspect',
                            label: isZh ? '画板属性' : 'Properties',
                          },
                          {
                            value: 'tokens',
                            label: isZh ? '主题令牌' : 'Theme Tokens',
                          },
                        ]}
                      />

                      {inspectorTab === 'inspect' ? (
                        <div className={css.inspectorGroup}>
                          <div className={css.kvGrid}>
                            <div className={css.kvBox}>
                              <span className={css.kvKey}>W</span>
                              <span className={css.kvVal}>
                                {currentArtboard.w}
                              </span>
                            </div>
                            <div className={css.kvBox}>
                              <span className={css.kvKey}>H</span>
                              <span className={css.kvVal}>
                                {currentArtboard.h}
                              </span>
                            </div>
                          </div>

                          <TextInput
                            label={isZh ? '画板名称' : 'Artboard Title'}
                            size="sm"
                            value={
                              customTitle ||
                              (isZh
                                ? currentArtboard.titleZh
                                : currentArtboard.titleEn)
                            }
                            onChange={setCustomTitle}
                          />

                          <Slider
                            label={
                              isZh
                                ? `画板圆角 (${cardRadius}px)`
                                : `Corner Radius (${cardRadius}px)`
                            }
                            min={4}
                            max={20}
                            step={2}
                            value={cardRadius}
                            onChange={(val: number) => setCardRadius(val)}
                          />

                          <Switch
                            size="sm"
                            label={isZh ? '显示点阵参考网格' : 'Show Dot Grid'}
                            value={showGrid}
                            onChange={(checked: boolean) =>
                              setShowGrid(checked)
                            }
                          />

                          <Switch
                            size="sm"
                            label={
                              isZh ? '显示交互批注气泡' : 'Show Review Pins'
                            }
                            value={showPins}
                            onChange={(checked: boolean) =>
                              setShowPins(checked)
                            }
                          />
                        </div>
                      ) : (
                        <div className={css.tokenSwatchList}>
                          {(themeKey === 'canvas'
                            ? [
                                [
                                  '--color-background-body',
                                  workbenchMode === 'dark'
                                    ? '#0E0E10'
                                    : '#F2F2F4',
                                ],
                                [
                                  '--color-background-surface',
                                  workbenchMode === 'dark'
                                    ? '#1A1A1D'
                                    : '#FFFFFF',
                                ],
                                [
                                  '--color-accent',
                                  workbenchMode === 'dark'
                                    ? '#F4F4F5'
                                    : '#18181B',
                                ],
                                [
                                  '--color-info',
                                  workbenchMode === 'dark'
                                    ? '#3DB0FF'
                                    : '#009BFF',
                                ],
                                ['--radius-container', '12px'],
                                ['--radius-element', '8px'],
                              ]
                            : [
                                [
                                  '--color-background-body',
                                  workbenchMode === 'dark'
                                    ? '#12140E'
                                    : '#F0F0E0',
                                ],
                                [
                                  '--color-background-surface',
                                  workbenchMode === 'dark'
                                    ? '#1A1C14'
                                    : '#FFFFFF',
                                ],
                                [
                                  '--color-accent',
                                  workbenchMode === 'dark'
                                    ? '#C0CBA9'
                                    : '#3E481D',
                                ],
                                ['--radius-container', '16px'],
                              ]
                          ).map(([token, val]) => (
                            <div key={token} className={css.tokenSwatchRow}>
                              <span>{token}</span>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                }}>
                                {val.startsWith('#') && (
                                  <span
                                    className={css.swatchDot}
                                    style={{backgroundColor: val}}
                                  />
                                )}
                                <strong>{val}</strong>
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </PanelShell>
                  </PanelClose.Provider>
                </div>
              ) : null}
            </div>
          </div>
        </MiYooProvider>
      </div>
    </section>
  );
}
