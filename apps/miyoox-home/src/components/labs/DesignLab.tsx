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
  const border = isMiyoo ? 'rgba(62, 72, 29, 0.22)' : 'rgba(24, 24, 27, 0.16)';
  const panelBg = isMiyoo ? '#FAFAF2' : '#FFFFFF';
  const muted = isMiyoo ? '#59633A' : '#52525B';

  return (
    <>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 10,
          borderBottom: `1px solid ${border}`,
        }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            fontWeight: 600,
          }}>
          {isMiyoo ? 'miyooTheme · 暖宣橄榄' : 'canvasTheme · 高密度锌灰'}
        </span>
        <span
          style={{fontFamily: 'var(--font-mono)', fontSize: 10, color: muted}}>
          {isMiyoo ? '#F0F0E0 / #3E481D' : '#F2F2F4 / #18181B'}
        </span>
      </div>

      <div
        style={{
          backgroundColor: panelBg,
          border: `1px solid ${border}`,
          padding: isMiyoo ? '14px 16px' : '11px 14px',
          borderRadius: isMiyoo ? '10px' : '4px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
          <span style={{fontSize: 13, fontWeight: 600}}>
            {isMiyoo
              ? '相册精选 · 柔和呼吸密度'
              : '画布检查器 · 紧凑工作台密度'}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: muted,
            }}>
            200+ 组件同源
          </span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <span
            style={{
              display: 'inline-block',
              padding: isMiyoo ? '6px 14px' : '5px 11px',
              backgroundColor: accent,
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 500,
              borderRadius: isMiyoo ? '8px' : '3px',
            }}>
            主要操作
          </span>
          <span
            style={{
              display: 'inline-block',
              padding: isMiyoo ? '6px 12px' : '5px 10px',
              border: `1px solid ${border}`,
              fontSize: 12,
              borderRadius: isMiyoo ? '8px' : '3px',
            }}>
            次级按钮
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          color: muted,
        }}>
        <span>Astryx 0.7.28 · React 19</span>
        <span>{isMiyoo ? '微柚相册主题' : 'MiYoo Canvas 主题'}</span>
      </div>
    </>
  );
}

export function DesignLab() {
  const stageRef = useRef<HTMLDivElement>(null);
  const splitPctRef = useRef(52);
  const [ariaPct, setAriaPct] = useState(52);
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
      // Clipboard may be unavailable in restricted contexts; still give feedback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div>
      <div className="lab-header">
        <div className="lab-title-group">
          <span className="lab-code">LAB 02</span>
          <span className="lab-title">双业务主题无级切片对比</span>
        </div>
        <span className="lab-hint">左右拖拽中轴或按方向键</span>
      </div>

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
