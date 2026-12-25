// Copyright (c) MiYoo.

'use client';

/**
 * Standard interactive showcases for the 5 `@zhoujieh/miyoo-design/motion`
 * primitives, rendered with authentic MiYoo Canvas workbench controls inside
 * `/components` thumbnails and `/components/<PrimitiveName>` detail stages.
 */

import React, {useEffect, useId, useState} from 'react';
import {
  AnimatedNumber,
  FluidContent,
  MorphStatusLabel,
  MorphSurface,
  PanelHeader,
  PanelShell,
  Segmented,
  SharedIndicator,
  ViewMorph,
  startViewMorph,
  supportsViewTransition,
} from '@zhoujieh/miyoo-design';
import {Badge} from '@astryxdesign/core/Badge';
import {useLocale} from './LocaleProvider';

const stageWrapStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 460,
  padding: '16px 20px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
  marginInline: 'auto',
};

const monoBadgeStyle: React.CSSProperties = {
  fontFamily:
    "var(--font-family-code, 'JetBrains Mono', ui-monospace, monospace)",
  fontSize: 11,
  lineHeight: 1.3,
  padding: '2px 7px',
  borderRadius: 'var(--radius-inner, 4px)',
  backgroundColor: 'var(--color-background-muted)',
  color: 'var(--color-text-secondary)',
};

type MorphDemoState = 'dot' | 'capsule' | 'panel';

export function MorphSurfaceShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [state, setState] = useState<MorphDemoState>('capsule');
  const layoutKey = useId();

  return (
    <div style={stageWrapStyle}>
      <Segmented
        label={isZh ? '切换变形状态' : 'Switch morph state'}
        value={state}
        onChange={v => setState(v as MorphDemoState)}
        options={[
          {value: 'dot', label: isZh ? '圆点' : 'Dot'},
          {value: 'capsule', label: isZh ? '胶囊' : 'Capsule'},
          {value: 'panel', label: isZh ? '检查器面板' : 'Inspector'},
        ]}
      />

      <div
        style={{
          width: '100%',
          minHeight: 176,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <MorphSurface<MorphDemoState>
          state={state}
          layoutId={`morph-showcase-${layoutKey}`}
          anchor="center"
          aria-label={
            isZh ? '单容器变形示例' : 'Single-container morph surface'
          }
          style={{
            backgroundColor: 'var(--color-background-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
          states={{
            dot: {width: 40, height: 40, borderRadius: 9999},
            capsule: {width: 288, height: 40, borderRadius: 9999},
            panel: {width: 344, height: 156, borderRadius: 12},
          }}>
          {current => {
            if (current === 'dot') {
              return (
                <button
                  type="button"
                  onClick={() => setState('capsule')}
                  aria-label={isZh ? '展开胶囊' : 'Expand capsule'}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 0,
                    background: 'transparent',
                    color: 'var(--color-text-primary)',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    fontSize: 13,
                  }}>
                  +
                </button>
              );
            }
            if (current === 'capsule') {
              return (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: '0 8px 0 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: 12,
                  }}>
                  <span style={{fontWeight: 600, whiteSpace: 'nowrap'}}>
                    {isZh
                      ? 'MiYoo Canvas · 选中 1 画板'
                      : 'MiYoo Canvas · 1 Artboard'}
                  </span>
                  <button
                    type="button"
                    className="ui-tool-button"
                    onClick={() => setState('panel')}>
                    {isZh ? '展开' : 'Inspect'}
                  </button>
                </div>
              );
            }
            return (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}>
                <div className="ui-panel-header">
                  <div className="ui-panel-heading">
                    <span className="ui-panel-title">
                      {isZh ? '画板属性' : 'Artboard Props'}
                    </span>
                    <span className="ui-panel-subtitle">1440×900</span>
                  </div>
                  <button
                    type="button"
                    className="ui-tool-button"
                    onClick={() => setState('dot')}
                    aria-label={isZh ? '收起为圆点' : 'Collapse to dot'}>
                    ×
                  </button>
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 12,
                    color: 'var(--color-text-secondary)',
                  }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}>
                    <span>{isZh ? '同心圆角钳位' : 'Clamped Radius'}</span>
                    <span style={monoBadgeStyle}>9999 → 20px → 12px</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}>
                    <span>{isZh ? '容器策略' : 'Surface Mode'}</span>
                    <span style={monoBadgeStyle}>
                      layout=&quot;position&quot;
                    </span>
                  </div>
                </div>
              </div>
            );
          }}
        </MorphSurface>
      </div>
    </div>
  );
}

const FLUID_TABS = ['overview', 'tokens', 'review'] as const;
type FluidTabId = (typeof FLUID_TABS)[number];

export function FluidContentShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [tab, setTab] = useState<FluidTabId>('overview');
  const [directionSign, setDirectionSign] = useState<1 | -1>(1);

  const handleTabChange = (next: string) => {
    const nextTab = next as FluidTabId;
    const prevIdx = FLUID_TABS.indexOf(tab);
    const nextIdx = FLUID_TABS.indexOf(nextTab);
    setDirectionSign(nextIdx >= prevIdx ? 1 : -1);
    setTab(nextTab);
  };

  return (
    <div style={{...stageWrapStyle, maxWidth: 400}}>
      <PanelShell
        style={{width: '100%'}}
        header={
          <PanelHeader
            title={isZh ? '自适应检查器' : 'Adaptive Inspector'}
            subtitle="ResizeObserver"
            badge={<Badge label="FluidContent" variant="blue" />}
          />
        }>
        <Segmented
          label={isZh ? '切换内容面板' : 'Switch content panel'}
          layout="fill"
          value={tab}
          onChange={handleTabChange}
          options={[
            {value: 'overview', label: isZh ? '摘要' : 'Summary'},
            {value: 'tokens', label: isZh ? '参数' : 'Tokens'},
            {value: 'review', label: isZh ? '批注' : 'Notes'},
          ]}
        />

        <FluidContent
          contentKey={tab}
          direction="x"
          directionSign={directionSign}
          blur={2}
          style={{width: '100%'}}>
          {tab === 'overview' && (
            <div
              style={{
                padding: '6px 2px',
                fontSize: 12,
                lineHeight: 1.55,
                color: 'var(--color-text-secondary)',
              }}>
              {isZh
                ? '单行紧凑摘要：切换至“参数”或“批注”时，外层高度随真实内容弹簧伸缩，零跳变。'
                : 'Compact summary: switching to Tokens or Notes springs container height cleanly with zero jump.'}
            </div>
          )}
          {tab === 'tokens' && (
            <div
              style={{
                padding: '6px 2px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                fontSize: 12,
              }}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span style={{color: 'var(--color-text-secondary)'}}>
                  {isZh ? '主题源' : 'Theme'}
                </span>
                <span style={monoBadgeStyle}>canvasTheme</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span style={{color: 'var(--color-text-secondary)'}}>
                  {isZh ? '弹簧预设' : 'Spring'}
                </span>
                <span style={monoBadgeStyle}>springMorph</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span style={{color: 'var(--color-text-secondary)'}}>
                  {isZh ? '微模糊钳位' : 'Blur Clamp'}
                </span>
                <span style={monoBadgeStyle}>0 – 4px</span>
              </div>
            </div>
          )}
          {tab === 'review' && (
            <div
              style={{
                padding: '6px 2px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                fontSize: 12,
                color: 'var(--color-text-secondary)',
                lineHeight: 1.5,
              }}>
              <div
                style={{fontWeight: 600, color: 'var(--color-text-primary)'}}>
                {isZh
                  ? '批注 #01 · 首帧高度锁定'
                  : 'Note #01 · Initial Height Lock'}
              </div>
              <div>
                {isZh
                  ? '默认开启 lockInitialHeight，首次挂载直接以自然高度呈现，不从 0px 向上弹开。'
                  : 'lockInitialHeight is on by default so first paint settles at natural height without expanding from 0px.'}
              </div>
              <div style={monoBadgeStyle}>mode=&quot;popLayout&quot;</div>
            </div>
          )}
        </FluidContent>
      </PanelShell>
    </div>
  );
}

export function SharedIndicatorShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [activeTool, setActiveTool] = useState('select');
  const [activeLayer, setActiveLayer] = useState('design');
  const rawId = useId();

  const tools = [
    {id: 'select', label: isZh ? '选择' : 'Select'},
    {id: 'frame', label: isZh ? '画板' : 'Frame'},
    {id: 'pin', label: isZh ? '批注' : 'Pin'},
    {id: 'hand', label: isZh ? '抓手' : 'Pan'},
  ];

  const layers = [
    {id: 'design', label: isZh ? '设计' : 'Design'},
    {id: 'motion', label: isZh ? '动效' : 'Motion'},
    {id: 'inspect', label: isZh ? '标注' : 'Inspect'},
  ];

  return (
    <div style={{...stageWrapStyle, maxWidth: 420}}>
      <div
        className="ui-panel"
        style={{
          width: '100%',
          padding: 12,
          gap: 12,
        }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: 'var(--color-text-secondary)',
          }}>
          <span>
            {isZh
              ? '画布工具栏 · 水银滑移指示器'
              : 'Canvas Bar · Mercury Indicator'}
          </span>
          <span style={monoBadgeStyle}>springSnappy</span>
        </div>

        <div
          role="tablist"
          aria-label={isZh ? '画布工具' : 'Canvas tools'}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 2,
            padding: 3,
            borderRadius: 'var(--radius-element, 8px)',
            backgroundColor: 'var(--color-background-muted)',
          }}>
          {tools.map(item => {
            const active = activeTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTool(item.id)}
                style={{
                  position: 'relative',
                  appearance: 'none',
                  border: 0,
                  background: 'transparent',
                  height: 30,
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: active ? 600 : 500,
                  color: active
                    ? 'var(--color-text-primary)'
                    : 'var(--color-text-secondary)',
                }}>
                {active && (
                  <SharedIndicator
                    layoutId={`tool-indicator-${rawId}`}
                    borderRadius={6}
                    style={{
                      backgroundColor: 'var(--color-background-surface)',
                      border: '1px solid var(--color-border)',
                    }}
                  />
                )}
                <span style={{position: 'relative', zIndex: 1}}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label={isZh ? '检查器模式' : 'Inspector mode'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            borderBottom: '1px solid var(--color-border)',
            paddingBottom: 6,
          }}>
          {layers.map(item => {
            const active = activeLayer === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveLayer(item.id)}
                style={{
                  position: 'relative',
                  appearance: 'none',
                  border: 0,
                  background: 'transparent',
                  padding: '4px 10px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: active ? 600 : 500,
                  color: active
                    ? 'var(--color-on-accent)'
                    : 'var(--color-text-secondary)',
                }}>
                {active && (
                  <SharedIndicator
                    layoutId={`layer-indicator-${rawId}`}
                    borderRadius={6}
                    style={{
                      backgroundColor: 'var(--color-accent)',
                    }}
                  />
                )}
                <span style={{position: 'relative', zIndex: 1}}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const STATUS_STEPS = ['idle', 'syncing', 'done'] as const;
type StatusStep = (typeof STATUS_STEPS)[number];

export function AnimatedNumberShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [zoom, setZoom] = useState(100);
  const [unread, setUnread] = useState(12);
  const [statusIndex, setStatusIndex] = useState(0);

  const statusKey: StatusStep = STATUS_STEPS[statusIndex];
  const statusLabels: Record<StatusStep, string> = isZh
    ? {idle: '同步画布', syncing: '同步中…', done: '已同步 ✓'}
    : {idle: 'Sync Canvas', syncing: 'Syncing…', done: 'Synced ✓'};

  return (
    <div style={{...stageWrapStyle, maxWidth: 420}}>
      <PanelShell
        style={{width: '100%'}}
        header={
          <PanelHeader
            title={isZh ? '画布读数与状态' : 'Canvas Readout & Status'}
            subtitle="tabular-nums"
          />
        }>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}>
          <span style={{fontSize: 12, color: 'var(--color-text-secondary)'}}>
            {isZh ? '画布缩放' : 'Viewport Zoom'}
          </span>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 6}}>
            <button
              type="button"
              className="ui-tool-button"
              aria-label={isZh ? '缩小' : 'Zoom out'}
              onClick={() => setZoom(v => Math.max(25, v - 25))}>
              −
            </button>
            <button
              type="button"
              className="ui-tool-button"
              style={{minWidth: 56, justifyContent: 'center', fontWeight: 600}}
              onClick={() => setZoom(100)}>
              <AnimatedNumber value={zoom} suffix="%" />
            </button>
            <button
              type="button"
              className="ui-tool-button"
              aria-label={isZh ? '放大' : 'Zoom in'}
              onClick={() => setZoom(v => Math.min(400, v + 25))}>
              +
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            paddingTop: 6,
            borderTop: '1px solid var(--color-border)',
          }}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 8}}>
            <span style={{fontSize: 12, color: 'var(--color-text-secondary)'}}>
              {isZh ? '未读批注' : 'Unread Pins'}
            </span>
            <span
              style={{
                ...monoBadgeStyle,
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-on-accent)',
                borderRadius: 999,
                fontWeight: 600,
              }}>
              <AnimatedNumber
                value={unread}
                format={n => (n > 99 ? '99+' : String(n))}
              />
            </span>
            <button
              type="button"
              className="ui-tool-button"
              onClick={() => setUnread(v => (v >= 100 ? 8 : v + 17))}>
              +17
            </button>
          </div>

          <button
            type="button"
            className="ui-tool-button"
            data-active={statusKey === 'done' ? 'true' : 'false'}
            style={{minWidth: 88, justifyContent: 'center'}}
            onClick={() => setStatusIndex(i => (i + 1) % STATUS_STEPS.length)}>
            <MorphStatusLabel
              statusKey={statusKey}
              label={statusLabels[statusKey]}
            />
          </button>
        </div>
      </PanelShell>
    </div>
  );
}

export function ViewMorphShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [expanded, setExpanded] = useState(false);
  const [nativeSupported, setNativeSupported] = useState<boolean | null>(null);
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const morphName = `miyoo-artboard-${safeId || 'demo'}`;

  useEffect(() => {
    setNativeSupported(supportsViewTransition());
  }, []);

  const toggleView = () => {
    startViewMorph(() => {
      setExpanded(prev => !prev);
    });
  };

  const subtitle =
    nativeSupported === null
      ? 'startViewMorph'
      : nativeSupported
        ? 'ViewTransition API'
        : 'Graceful Fallback';

  return (
    <div style={{...stageWrapStyle, maxWidth: 420}}>
      <PanelShell
        style={{width: '100%'}}
        header={
          <PanelHeader
            title={isZh ? '跨视图画板展开' : 'Cross-View Artboard Morph'}
            subtitle={subtitle}
            actions={
              <button
                type="button"
                className="ui-tool-button"
                onClick={toggleView}>
                {expanded
                  ? isZh
                    ? '返回缩略图'
                    : 'Back to Card'
                  : isZh
                    ? '展开检查'
                    : 'Expand View'}
              </button>
            }
          />
        }>
        {!expanded ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '112px minmax(0, 1fr)',
              gap: 10,
              alignItems: 'center',
            }}>
            <ViewMorph
              name={morphName}
              active={!expanded}
              style={{
                height: 68,
                borderRadius: 8,
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-background-muted)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: 8,
                cursor: 'pointer',
              }}
              onClick={toggleView}>
              <span style={{fontSize: 10, fontWeight: 600}}>01 · Canvas</span>
              <span
                style={{fontSize: 10, color: 'var(--color-text-secondary)'}}>
                1440×900
              </span>
            </ViewMorph>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                fontSize: 12,
                color: 'var(--color-text-secondary)',
              }}>
              <span
                style={{fontWeight: 600, color: 'var(--color-text-primary)'}}>
                {isZh ? '点击缩略图平滑展开' : 'Click thumbnail to morph'}
              </span>
              <span>
                {isZh
                  ? '通过 startViewMorph 与同名 ViewMorph 绑定源/目标快照。'
                  : 'Pairs startViewMorph with a matching ViewMorph transition name.'}
              </span>
            </div>
          </div>
        ) : (
          <ViewMorph
            name={morphName}
            active={expanded}
            style={{
              width: '100%',
              borderRadius: 10,
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-background-muted)',
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 12,
                fontWeight: 600,
              }}>
              <span>
                {isZh
                  ? '01 · MiYoo Canvas 画板详情'
                  : '01 · MiYoo Canvas Artboard'}
              </span>
              <span style={monoBadgeStyle}>1440×900 · 100%</span>
            </div>
            <div
              style={{
                fontSize: 12,
                lineHeight: 1.5,
                color: 'var(--color-text-secondary)',
              }}>
              {isZh
                ? '同一时刻仅激活目标节点的 view-transition-name，避免重名冲突，并在不支持原生 API 或开启减弱动态时同步无损降级。'
                : 'Only the active destination holds view-transition-name to avoid collisions, with instant fallback under reduced motion.'}
            </div>
          </ViewMorph>
        )}
      </PanelShell>
    </div>
  );
}

export const MIYOO_MOTION_SHOWCASES: Record<string, React.ComponentType> = {
  MorphSurface: MorphSurfaceShowcase,
  FluidContent: FluidContentShowcase,
  SharedIndicator: SharedIndicatorShowcase,
  AnimatedNumber: AnimatedNumberShowcase,
  ViewMorph: ViewMorphShowcase,
};
