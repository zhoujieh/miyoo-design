// Copyright (c) Meta Platforms, Inc. and affiliates.

import {Button} from '@astryxdesign/core/Button';
import {Theme} from '@astryxdesign/core/theme';
import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {MorphStatusLabel} from '@zhoujieh/miyoo-design/motion';
import {useLocale} from '../../i18n/LocaleContext';
import {portalTheme} from '../../themes/portal';

const INSTALL_CMD = 'pnpm add @zhoujieh/miyoo-design';

function ThemeMicroUI({isZh}: {isZh: boolean}) {
  return (
    <div className="split-comp-panel">
      {/* Top Row: Mini Search Slot + 3 Tonal Swatch Dots */}
      <div className="split-comp-top">
        <div className="split-comp-search">
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true">
            <circle
              cx="7"
              cy="7"
              r="4.75"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M10.5 10.5L13.5 13.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="split-comp-search-text">
            {isZh ? '搜索组件...' : 'Search components...'}
          </span>
          <kbd className="split-comp-kbd">⌘K</kbd>
        </div>

        <div className="split-comp-swatches" aria-hidden="true">
          <i className="split-swatch-primary" />
          <i className="split-swatch-focal" />
          <i className="split-swatch-surface" />
        </div>
      </div>

      {/* Middle Row: 3-Segment Control + Typography Micro-Card */}
      <div className="split-comp-segmented" aria-hidden="true">
        <span data-active="true">Button</span>
        <span>Dialog</span>
        <span>Tabs</span>
      </div>

      <div className="split-comp-typo-card">
        <span className="split-comp-typo-title">
          {isZh ? '米由设计系统' : 'MiYoo Design System'}
        </span>
        <div className="split-comp-skel-stack" aria-hidden="true">
          <span className="split-comp-skel-lg" />
          <span className="split-comp-skel-sm" />
        </div>
      </div>

      {/* Bottom Row: Paired Pill Buttons + Checkbox & Toggle Switch */}
      <div className="split-comp-bottom">
        <div className="split-comp-btn-pair">
          <span className="split-comp-btn-primary">
            {isZh ? '确认应用' : 'Apply'}
          </span>
          <span className="split-comp-btn-secondary">
            {isZh ? '取消' : 'Cancel'}
          </span>
        </div>

        <div className="split-comp-toggles" aria-hidden="true">
          <span className="split-comp-check">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 6.2L5 8.7L9.5 3.6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="split-comp-switch">
            <i />
          </span>
        </div>
      </div>
    </div>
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
    <div className="design-lab-root">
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
          <ThemeMicroUI isZh={isZh} />
        </div>
        <div className="split-pane split-pane-canvas" aria-hidden="true">
          <ThemeMicroUI isZh={isZh} />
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
        <code className="install-strip-code">{INSTALL_CMD}</code>
        <Theme theme={portalTheme} mode="dark">
          <Button
            variant="secondary"
            size="sm"
            label={
              copied ? (isZh ? '已复制' : 'Copied') : isZh ? '复制命令' : 'Copy'
            }
            onClick={handleCopy}>
            <MorphStatusLabel
              statusKey={`${copied ? 'copied' : 'idle'}-${isZh ? 'zh' : 'en'}`}
              label={
                copied
                  ? isZh
                    ? '已复制'
                    : 'Copied'
                  : isZh
                    ? '复制命令'
                    : 'Copy'
              }
            />
          </Button>
        </Theme>
      </div>
    </div>
  );
}
