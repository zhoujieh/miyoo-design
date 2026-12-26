// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {MorphStatusLabel} from '@zhoujieh/miyoo-design/motion';

const INSTALL_CMD = 'pnpm add @zhoujieh/miyoo-design';

interface ThemeSampleProps {
  variant: 'miyoo' | 'canvas';
}

function ThemeMicroUI({variant}: ThemeSampleProps) {
  const isMiyoo = variant === 'miyoo';
  const accent = isMiyoo ? '#3E481D' : '#18181B';
  const border = isMiyoo ? 'rgba(62, 72, 29, 0.2)' : 'rgba(24, 24, 27, 0.16)';
  const panelBg = isMiyoo ? '#FAFAF2' : '#FFFFFF';
  const chipBg = isMiyoo ? '#ECEED9' : '#E7E7EB';
  const muted = isMiyoo ? '#59633A' : '#52525B';
  const radius = isMiyoo ? '10px' : '4px';
  const controlRadius = isMiyoo ? '8px' : '3px';

  return (
    <>
      <div className="split-ui-head" style={{borderBottomColor: border}}>
        <span className="split-ui-theme-name">
          {isMiyoo ? 'miyooTheme' : 'canvasTheme'}
        </span>
        <span
          className="split-ui-pill"
          style={{
            backgroundColor: chipBg,
            color: accent,
            borderRadius: controlRadius,
          }}>
          {isMiyoo ? '暖宣橄榄' : '高密度锌灰'}
        </span>
      </div>

      <div
        className="split-ui-body"
        style={{
          backgroundColor: panelBg,
          borderColor: border,
          borderRadius: radius,
        }}>
        <div className="split-ui-col">
          <span className="split-ui-title">
            {isMiyoo ? '相册精选视图' : '画布属性检查器'}
          </span>
          <span className="split-ui-desc" style={{color: muted}}>
            {isMiyoo ? '柔和纸感与舒展留白' : '高信息密度与锐利边界'}
          </span>
          <div className="split-ui-btn-row">
            <span
              className="split-ui-btn"
              style={{
                backgroundColor: accent,
                color: '#FFFFFF',
                borderRadius: controlRadius,
              }}>
              主要操作
            </span>
            <span
              className="split-ui-btn"
              style={{
                border: `1px solid ${border}`,
                borderRadius: controlRadius,
              }}>
              次级操作
            </span>
          </div>
        </div>

        <div
          className="split-ui-col split-ui-col-right"
          style={{borderLeftColor: border}}>
          <div className="split-ui-switch-row">
            <span style={{fontSize: 12, color: muted}}>自动同步</span>
            <span className="split-ui-switch" style={{backgroundColor: accent}}>
              <span className="split-ui-switch-knob" />
            </span>
          </div>

          <div className="split-ui-bar-track" style={{backgroundColor: chipBg}}>
            <span
              className="split-ui-bar-fill"
              style={{backgroundColor: accent}}
            />
          </div>

          <div className="split-ui-chip-row">
            <span
              className="split-ui-chip"
              style={{backgroundColor: chipBg, borderRadius: controlRadius}}>
              按钮
            </span>
            <span
              className="split-ui-chip"
              style={{backgroundColor: chipBg, borderRadius: controlRadius}}>
              面板
            </span>
            <span
              className="split-ui-chip"
              style={{backgroundColor: chipBg, borderRadius: controlRadius}}>
              切换
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export function DesignLab() {
  const stageRef = useRef<HTMLDivElement>(null);
  const splitPctRef = useRef(50);
  const [ariaPct, setAriaPct] = useState(50);
  const [copied, setCopied] = useState(false);

  const applySplit = (nextPct: number) => {
    const clamped = Math.max(12, Math.min(88, Math.round(nextPct)));
    splitPctRef.current = clamped;
    if (stageRef.current) {
      stageRef.current.style.setProperty('--split-pct', `${clamped}%`);
    }
  };

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) {
      return;
    }
    const pct = ((clientX - rect.left) / rect.width) * 100;
    applySplit(pct);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.clientX);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      return;
    }
    updateFromClientX(event.clientX);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setAriaPct(splitPctRef.current);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      applySplit(splitPctRef.current - 5);
      setAriaPct(splitPctRef.current);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      applySplit(splitPctRef.current + 5);
      setAriaPct(splitPctRef.current);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
    } catch {
      // Clipboard may be unavailable
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div>
      <div
        ref={stageRef}
        className="split-curtain-stage"
        data-cursor="DRAG"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}>
        <div className="split-pane split-pane-miyoo">
          <ThemeMicroUI variant="miyoo" />
        </div>
        <div className="split-pane split-pane-canvas" aria-hidden="true">
          <ThemeMicroUI variant="canvas" />
        </div>

        <div
          className="split-divider"
          role="slider"
          tabIndex={0}
          aria-label="双主题对比分割线"
          aria-valuemin={12}
          aria-valuemax={88}
          aria-valuenow={ariaPct}
          onKeyDown={onKeyDown}>
          <span className="split-handle" aria-hidden="true">
            ↔
          </span>
        </div>
      </div>

      <div className="install-strip">
        <code
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
          {INSTALL_CMD}
        </code>
        <button type="button" className="copy-cmd-btn" onClick={handleCopy}>
          <MorphStatusLabel
            statusKey={copied ? 'copied' : 'idle'}
            label={copied ? '已复制' : '复制命令'}
          />
        </button>
      </div>
    </div>
  );
}
