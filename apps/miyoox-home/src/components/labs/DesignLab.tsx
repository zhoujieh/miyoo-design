// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {
  MorphStatusLabel,
  motion,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
import {useLocale} from '../../i18n/LocaleContext';

const INSTALL_CMD = 'pnpm add @zhoujieh/miyoo-design';

interface ThemeSampleProps {
  variant: 'miyoo' | 'canvas';
  isZh: boolean;
}

function ThemeMicroUI({variant, isZh}: ThemeSampleProps) {
  const isMiyoo = variant === 'miyoo';

  return (
    <>
      <div className="split-ui-head">
        <span className="split-ui-theme-name">
          {isMiyoo ? 'miyooTheme' : 'canvasTheme'}
        </span>
        <span className="split-ui-pill">
          {isMiyoo
            ? isZh
              ? '暖宣橄榄'
              : 'Warm Olive'
            : isZh
              ? '高密度锌灰'
              : 'Dense Zinc'}
        </span>
      </div>

      <div className="split-ui-body">
        <div className="split-ui-col">
          <span className="split-ui-title">
            {isMiyoo
              ? isZh
                ? '相册精选视图'
                : 'Curated photo view'
              : isZh
                ? '画布属性检查器'
                : 'Canvas inspector'}
          </span>
          <span className="split-ui-desc">
            {isMiyoo
              ? isZh
                ? '柔和纸感与舒展留白'
                : 'Soft paper & calm rhythm'
              : isZh
                ? '高信息密度与锐利边界'
                : 'High density & crisp geometry'}
          </span>
          <div className="split-ui-btn-row">
            <span className="split-ui-btn split-ui-btn-primary">
              {isZh ? '主要操作' : 'Primary'}
            </span>
            <span className="split-ui-btn split-ui-btn-secondary">
              {isZh ? '次级操作' : 'Secondary'}
            </span>
          </div>
        </div>

        <div className="split-ui-col split-ui-col-right">
          <div className="split-ui-switch-row">
            <span className="split-ui-muted">
              {isZh ? '自动同步' : 'Auto sync'}
            </span>
            <span className="split-ui-switch">
              <span className="split-ui-switch-knob" />
            </span>
          </div>

          <div className="split-ui-bar-track">
            <span className="split-ui-bar-fill" />
          </div>

          <div className="split-ui-chip-row">
            <span className="split-ui-chip">{isZh ? '按钮' : 'Button'}</span>
            <span className="split-ui-chip">{isZh ? '面板' : 'Panel'}</span>
            <span className="split-ui-chip">{isZh ? '切换' : 'Switch'}</span>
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
  const {isZh} = useLocale();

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
          <ThemeMicroUI variant="miyoo" isZh={isZh} />
        </div>
        <div className="split-pane split-pane-canvas" aria-hidden="true">
          <ThemeMicroUI variant="canvas" isZh={isZh} />
        </div>

        <div
          className="split-divider"
          role="slider"
          tabIndex={0}
          aria-label={
            isZh ? '双主题对比分割线' : 'Dual-theme comparison divider'
          }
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
            statusKey={`${copied ? 'copied' : 'idle'}-${isZh ? 'zh' : 'en'}`}
            label={
              copied ? (isZh ? '已复制' : 'Copied') : isZh ? '复制命令' : 'Copy'
            }
          />
        </motion.button>
      </div>
    </div>
  );
}
