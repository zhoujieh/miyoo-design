// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {
  MorphStatusLabel,
  motion,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';

const INSTALL_CMD = 'pnpm add @zhoujieh/miyoo-design';

interface ThemeSampleProps {
  variant: 'miyoo' | 'canvas';
}

function ThemeMicroUI({variant}: ThemeSampleProps) {
  const isMiyoo = variant === 'miyoo';
  const radius = isMiyoo ? '10px' : '4px';
  const controlRadius = isMiyoo ? '8px' : '3px';

  return (
    <>
      <div className="split-ui-head">
        <span className="split-ui-theme-name">
          {isMiyoo ? 'miyooTheme' : 'canvasTheme'}
        </span>
        <span className="split-ui-pill" style={{borderRadius: controlRadius}}>
          {isMiyoo ? '暖宣橄榄' : '高密度锌灰'}
        </span>
      </div>

      <div className="split-ui-body" style={{borderRadius: radius}}>
        <div className="split-ui-col">
          <span className="split-ui-title">
            {isMiyoo ? '相册精选视图' : '画布属性检查器'}
          </span>
          <span className="split-ui-desc">
            {isMiyoo ? '柔和纸感与舒展留白' : '高信息密度与锐利边界'}
          </span>
          <div className="split-ui-btn-row">
            <span
              className="split-ui-btn split-ui-btn-primary"
              style={{borderRadius: controlRadius}}>
              主要操作
            </span>
            <span
              className="split-ui-btn split-ui-btn-secondary"
              style={{borderRadius: controlRadius}}>
              次级操作
            </span>
          </div>
        </div>

        <div className="split-ui-col split-ui-col-right">
          <div className="split-ui-switch-row">
            <span className="split-ui-muted">自动同步</span>
            <span className="split-ui-switch">
              <span className="split-ui-switch-knob" />
            </span>
          </div>

          <div className="split-ui-bar-track">
            <span className="split-ui-bar-fill" />
          </div>

          <div className="split-ui-chip-row">
            <span
              className="split-ui-chip"
              style={{borderRadius: controlRadius}}>
              按钮
            </span>
            <span
              className="split-ui-chip"
              style={{borderRadius: controlRadius}}>
              面板
            </span>
            <span
              className="split-ui-chip"
              style={{borderRadius: controlRadius}}>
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
  const [dragging, setDragging] = useState(false);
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
    setDragging(true);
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
    setDragging(false);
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
        data-dragging={dragging}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}>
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
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round">
              <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5" />
            </svg>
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
        <motion.button
          layout
          transition={springSnappy}
          type="button"
          className="copy-cmd-btn"
          data-copied={copied}
          onClick={handleCopy}>
          <MorphStatusLabel
            statusKey={copied ? 'copied' : 'idle'}
            label={copied ? '已复制' : '复制命令'}
          />
        </motion.button>
      </div>
    </div>
  );
}
