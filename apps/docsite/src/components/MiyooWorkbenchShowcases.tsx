// Copyright (c) MiYoo.

'use client';

/**
 * Live interactive showcases for the 8 `@zhoujieh/miyoo-design` MiYoo Canvas
 * workbench primitives, rendered in `/components` thumbnails and
 * `/components/<PrimitiveName>` detail stages.
 */

import React, {useState} from 'react';
import {
  ListRow,
  MiYooProvider,
  PanelBody,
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
import {useLocale} from './LocaleProvider';

const stageWrapStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 520,
  padding: '16px 20px',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  marginInline: 'auto',
};

function FrameGlyph() {
  return (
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
  );
}

export function PanelShellShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [tab, setTab] = useState('artboards');
  const [selected, setSelected] = useState('ab-1');
  const [expanded, setExpanded] = useState(true);

  return (
    <div style={{...stageWrapStyle, maxWidth: 380}}>
      <PanelClose.Provider
        value={
          <button
            type="button"
            className="ui-tool-button"
            aria-label={isZh ? '关闭面板' : 'Close panel'}>
            ×
          </button>
        }>
        <PanelShell
          header={
            <PanelHeader
              title="MiYoo Canvas"
              subtitle={isZh ? '工作台侧栏' : 'Inspector'}
              badge={<Badge label="canvasTheme" variant="blue" />}
            />
          }>
          <Segmented
            label={isZh ? '面板视图' : 'Panel view'}
            layout="fill"
            value={tab}
            onChange={setTab}
            options={[
              {value: 'artboards', label: isZh ? '画板列表' : 'Artboards'},
              {value: 'pins', label: isZh ? '批注记录' : 'Review Pins'},
            ]}
          />
          <SectionHeader
            title={isZh ? '当前评审页' : 'Active Page'}
            count={2}
            expanded={expanded}
            onToggle={() => setExpanded(v => !v)}
          />
          {expanded && (
            <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
              <ListRow
                compact
                selected={selected === 'ab-1'}
                onClick={() => setSelected('ab-1')}
                icon={<FrameGlyph />}
                text={isZh ? '01 · 画布默认态' : '01 · Workbench Default'}
                meta="1440×900"
              />
              <ListRow
                compact
                selected={selected === 'ab-2'}
                onClick={() => setSelected('ab-2')}
                icon={<FrameGlyph />}
                text={isZh ? '02 · 状态对比视图' : '02 · State Diff View'}
                meta="1440×900"
              />
            </div>
          )}
        </PanelShell>
      </PanelClose.Provider>
    </div>
  );
}

export function PanelHeaderShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [locked, setLocked] = useState(false);

  return (
    <div style={{...stageWrapStyle, maxWidth: 420}}>
      <PanelClose.Provider
        value={
          <button
            type="button"
            className="ui-tool-button"
            aria-label={isZh ? '收起面板' : 'Collapse panel'}>
            ×
          </button>
        }>
        <div className="ui-panel">
          <PanelHeader
            title={isZh ? '属性检查器' : 'Inspector'}
            subtitle="1440×900"
            badge={<Badge label="Active" variant="blue" />}
            actions={
              <button
                type="button"
                className="ui-tool-button"
                data-active={locked ? 'true' : 'false'}
                onClick={() => setLocked(v => !v)}>
                {locked ? (isZh ? '已锁定' : 'Locked') : isZh ? '锁定' : 'Lock'}
              </button>
            }
          />
          <div
            className="ui-panel-body"
            style={{fontSize: 12, color: 'var(--color-text-secondary)'}}>
            {isZh
              ? '标题、副标题、状态徽标、操作区与 PanelClose 插槽紧凑对齐。'
              : 'Compact header aligning title, subtitle, badge, actions, and PanelClose slot.'}
          </div>
        </div>
      </PanelClose.Provider>
    </div>
  );
}

export function PanelBodyShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [radius, setRadius] = useState(12);
  const [snapGrid, setSnapGrid] = useState(true);
  const [showPins, setShowPins] = useState(true);

  return (
    <div style={{...stageWrapStyle, maxWidth: 380}}>
      <div className="ui-panel">
        <PanelHeader
          title={isZh ? '画板参数' : 'Artboard Props'}
          badge={<Badge label={`${radius}px`} variant="neutral" />}
        />
        <PanelBody>
          <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
            <Slider
              label={
                isZh
                  ? `容器圆角 (${radius}px)`
                  : `Container Radius (${radius}px)`
              }
              min={4}
              max={20}
              step={2}
              value={radius}
              onChange={(v: number) => setRadius(v)}
            />
            <Switch
              size="sm"
              label={isZh ? '吸附像素网格' : 'Snap to Pixel Grid'}
              value={snapGrid}
              onChange={(checked: boolean) => setSnapGrid(checked)}
            />
            <Switch
              size="sm"
              label={isZh ? '显示评审批注' : 'Show Review Pins'}
              value={showPins}
              onChange={(checked: boolean) => setShowPins(checked)}
            />
          </div>
        </PanelBody>
      </div>
    </div>
  );
}

export function SegmentedShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [mode, setMode] = useState('side-by-side');
  const [density, setDensity] = useState('compact');

  return (
    <div style={{...stageWrapStyle, alignItems: 'center'}}>
      <Segmented
        label={isZh ? '画布对比模式' : 'Canvas comparison mode'}
        value={mode}
        onChange={setMode}
        options={[
          {
            value: 'side-by-side',
            label: isZh ? '多画板并排' : 'Side-by-Side',
          },
          {value: 'diff', label: isZh ? '状态对比' : 'State Diff'},
          {value: 'focus', label: isZh ? '单画板聚焦' : 'Focus'},
        ]}
      />
      <div style={{width: '100%', maxWidth: 340}}>
        <Segmented
          label={isZh ? '面板密度' : 'Panel density'}
          layout="fill"
          className="ui-segmented-sm"
          value={density}
          onChange={setDensity}
          options={[
            {value: 'compact', label: isZh ? '紧凑 12/8/4' : 'Compact 12/8/4'},
            {value: 'relaxed', label: isZh ? '标准间距' : 'Standard'},
          ]}
        />
      </div>
    </div>
  );
}

export function ToolCapsuleShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [tool, setTool] = useState<'select' | 'frame' | 'diff' | 'pin'>(
    'select',
  );
  const [zoom, setZoom] = useState(100);

  return (
    <div style={{...stageWrapStyle, alignItems: 'center'}}>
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
                    ['frame', isZh ? '画板 F' : 'Frame F'],
                    ['diff', isZh ? '对比 D' : 'Diff D'],
                    ['pin', isZh ? '批注 C' : 'Pin C'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className="ui-tool-button"
                    data-active={tool === id ? 'true' : 'false'}
                    aria-pressed={tool === id}
                    onClick={() => setTool(id)}>
                    {label}
                  </button>
                ))}
              </>
            ),
          },
          {
            id: 'zoom',
            label: isZh ? '缩放控制' : 'Zoom controls',
            actions: (
              <>
                <button
                  type="button"
                  className="ui-tool-button"
                  onClick={() => setZoom(z => Math.max(50, z - 25))}>
                  −
                </button>
                <button
                  type="button"
                  className="ui-tool-button"
                  onClick={() => setZoom(100)}>
                  {zoom}%
                </button>
                <button
                  type="button"
                  className="ui-tool-button"
                  onClick={() => setZoom(z => Math.min(200, z + 25))}>
                  +
                </button>
              </>
            ),
          },
        ]}
      />
    </div>
  );
}

export function SectionHeaderShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [openFrames, setOpenFrames] = useState(true);
  const [openPins, setOpenPins] = useState(false);

  return (
    <div style={{...stageWrapStyle, maxWidth: 360}}>
      <div className="ui-panel" style={{padding: 8}}>
        <SectionHeader
          title={isZh ? '画板分组' : 'Artboard Frames'}
          count={3}
          expanded={openFrames}
          onToggle={() => setOpenFrames(v => !v)}
        />
        {openFrames && (
          <div style={{padding: '2px 0 6px'}}>
            <ListRow
              compact
              selected
              icon={<FrameGlyph />}
              text={isZh ? '01 · 主工作台视图' : '01 · Main Workbench'}
              meta="1440×900"
            />
          </div>
        )}
        <SectionHeader
          title={isZh ? '待处理批注' : 'Open Review Pins'}
          count={2}
          expanded={openPins}
          onToggle={() => setOpenPins(v => !v)}
        />
      </div>
    </div>
  );
}

export function ListRowShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [selected, setSelected] = useState('row-1');
  const [resolved, setResolved] = useState(false);

  return (
    <div style={{...stageWrapStyle, maxWidth: 380}}>
      <div
        className="ui-panel"
        style={{padding: 8, display: 'flex', flexDirection: 'column', gap: 3}}>
        <ListRow
          compact
          selected={selected === 'row-1'}
          onClick={() => setSelected('row-1')}
          icon={<FrameGlyph />}
          text={isZh ? '01 · 画布工作台默认态' : '01 · Workbench Default'}
          meta="1440×900"
        />
        <ListRow
          compact
          selected={selected === 'row-2'}
          onClick={() => setSelected('row-2')}
          icon={<FrameGlyph />}
          text={isZh ? '02 · 窄屏抽屉响应式' : '02 · Responsive Drawer'}
          meta="390×844"
        />
        <ListRow
          stacked
          selected={selected === 'row-3'}
          onClick={() => setSelected('row-3')}
          icon={<span style={{fontWeight: 700, fontSize: 11}}>#1</span>}
          text={
            isZh
              ? '选中态蓝 #009BFF / #3DB0FF'
              : 'Selection accent #009BFF / #3DB0FF'
          }
          meta={
            resolved
              ? isZh
                ? '已解决 ✓'
                : 'Resolved ✓'
              : isZh
                ? '零色相锌灰衬底'
                : 'Zero-hue zinc base'
          }
          actions={
            <button
              type="button"
              className="ui-tool-button"
              onClick={() => setResolved(v => !v)}>
              {resolved ? '↺' : '✓'}
            </button>
          }
        />
      </div>
    </div>
  );
}

export function MiYooProviderShowcase() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const [themeId, setThemeId] = useState<'canvas' | 'miyoo'>('canvas');
  const [mode, setMode] = useState<'dark' | 'light'>('dark');

  return (
    <div style={{...stageWrapStyle, maxWidth: 440}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}>
        <Segmented
          label={isZh ? '选择业务主题' : 'Select product theme'}
          className="ui-segmented-sm"
          value={themeId}
          onChange={v => setThemeId(v as 'canvas' | 'miyoo')}
          options={[
            {value: 'canvas', label: 'MiYoo Canvas'},
            {value: 'miyoo', label: isZh ? '微柚相册' : 'MiYoo Album'},
          ]}
        />
        <Segmented
          label={isZh ? '选择明暗模式' : 'Select color mode'}
          className="ui-segmented-sm"
          value={mode}
          onChange={v => setMode(v as 'dark' | 'light')}
          options={[
            {value: 'dark', label: 'Dark'},
            {value: 'light', label: 'Light'},
          ]}
        />
      </div>

      <MiYooProvider
        theme={themeId === 'canvas' ? canvasTheme : miyooTheme}
        mode={mode}>
        <div
          style={{
            padding: 12,
            borderRadius: 'var(--radius-container)',
            backgroundColor: 'var(--color-background-body)',
            border: '1px solid var(--color-border)',
          }}>
          <PanelShell
            header={
              <PanelHeader
                title={themeId === 'canvas' ? 'canvasTheme' : 'miyooTheme'}
                badge={<Badge label={mode} variant="blue" />}
              />
            }>
            <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <Button
                variant="primary"
                size="sm"
                label={isZh ? '主操作按钮' : 'Primary Action'}
              />
              <Button
                variant="secondary"
                size="sm"
                label={isZh ? '次级按钮' : 'Secondary'}
              />
            </div>
          </PanelShell>
        </div>
      </MiYooProvider>
    </div>
  );
}

export const MIYOO_WORKBENCH_SHOWCASES: Record<string, React.ComponentType> = {
  PanelShell: PanelShellShowcase,
  PanelHeader: PanelHeaderShowcase,
  PanelBody: PanelBodyShowcase,
  Segmented: SegmentedShowcase,
  ToolCapsule: ToolCapsuleShowcase,
  SectionHeader: SectionHeaderShowcase,
  ListRow: ListRowShowcase,
  MiYooProvider: MiYooProviderShowcase,
};
