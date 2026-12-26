// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {
  AnimatedNumber,
  MorphStatusLabel,
  SharedIndicator,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';

type CanvasMode = 'style' | 'comment';
type TargetId = 'card' | 'button';

interface PinItem {
  id: number;
  x: number;
  y: number;
  text: string;
  sent: boolean;
}

const DEFAULT_PINS: PinItem[] = [
  {
    id: 1,
    x: 74,
    y: 34,
    text: '主操作按钮圆角收紧到 6px，内边距更紧凑',
    sent: false,
  },
];

export function CanvasLab() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CanvasMode>('style');
  const [selected, setSelected] = useState<TargetId>('card');
  const [stylesMap, setStylesMap] = useState<
    Record<TargetId, {radius: number; padding: number}>
  >({
    card: {radius: 8, padding: 18},
    button: {radius: 4, padding: 10},
  });
  const [pins, setPins] = useState<PinItem[]>(DEFAULT_PINS);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === 'v') {
        setMode('style');
      } else if (key === 'c') {
        setMode('comment');
      }
    };
    el.addEventListener('keydown', onKeyDown);
    return () => el.removeEventListener('keydown', onKeyDown);
  }, []);

  const current = stylesMap[selected];

  const updateCurrent = (field: 'radius' | 'padding', val: number) => {
    setStylesMap(prev => ({
      ...prev,
      [selected]: {
        ...prev[selected],
        [field]: val,
      },
    }));
  };

  const handleBoardClick = (event: MouseEvent<HTMLDivElement>) => {
    if (mode !== 'comment') {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
    setPins(prev => {
      const nextId = prev.length + 1;
      const samples = [
        '这里字号与行距按 1.5 倍收齐',
        '保留 1px 中性发丝线，去掉多余阴影',
        '对齐右侧主操作区基线',
      ];
      const nextPin: PinItem = {
        id: nextId,
        x: Math.max(8, Math.min(92, x)),
        y: Math.max(12, Math.min(88, y)),
        text: samples[(nextId - 1) % samples.length],
        sent: false,
      };
      return [...prev.slice(-2), nextPin];
    });
  };

  const markSent = (id: number) => {
    setPins(prev => prev.map(p => (p.id === id ? {...p, sent: true} : p)));
  };

  return (
    <div ref={rootRef} tabIndex={0} aria-label="MiYoo Canvas 交互实验台">
      <div className="lab-header">
        <div className="lab-title-group">
          <span className="lab-code">LAB 01</span>
          <span className="lab-title">装 → 说 → 点 · 实时画板</span>
        </div>
        <div
          className="segmented-control"
          role="tablist"
          aria-label="画板交互模式">
          {(
            [
              {id: 'style', label: 'V 改样式'},
              {id: 'comment', label: 'C 留批注'},
            ] as const
          ).map(item => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              data-active={mode === item.id}
              className="segmented-btn"
              onClick={() => setMode(item.id)}>
              {mode === item.id ? (
                <SharedIndicator
                  layoutId="canvas-mode-indicator"
                  className="segmented-indicator"
                  transition={springSnappy}
                />
              ) : null}
              <span style={{position: 'relative', zIndex: 1}}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="canvas-board"
        data-mode={mode}
        data-cursor={mode === 'comment' ? 'TRY' : undefined}
        onClick={handleBoardClick}>
        <div
          className="canvas-mock-card"
          data-selected={mode === 'style' && selected === 'card'}
          style={{
            borderRadius: `${stylesMap.card.radius}px`,
            padding: `${stylesMap.card.padding}px`,
          }}
          onClick={event => {
            if (mode === 'style') {
              event.stopPropagation();
              setSelected('card');
            }
          }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              marginBottom: 8,
            }}>
            <span style={{fontSize: 13, fontWeight: 600}}>
              多端真实页面画板 · Web / H5
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                color: 'var(--ink-muted)',
              }}>
              r:{stylesMap.card.radius}px · p:{stylesMap.card.padding}px
            </span>
          </div>
          <p
            style={{
              margin: '0 0 14px',
              fontSize: 12,
              color: 'var(--ink-secondary)',
            }}>
            {mode === 'style'
              ? '点选卡片或按钮，拖动下方滑杆实时调节圆角与内边距。'
              : '点击画板任意位置落下批注钉，直发 Agent 修改对应代码。'}
          </p>
          <button
            type="button"
            className="canvas-mock-btn"
            data-selected={mode === 'style' && selected === 'button'}
            style={{
              borderRadius: `${stylesMap.button.radius}px`,
              padding: `${Math.round(stylesMap.button.padding * 0.65)}px ${stylesMap.button.padding + 8}px`,
            }}
            onClick={event => {
              if (mode === 'style') {
                event.stopPropagation();
                setSelected('button');
              }
            }}>
            同步至当前画板
          </button>
        </div>

        {mode === 'comment'
          ? pins.map(pin => (
              <span
                key={pin.id}
                className="canvas-pin"
                style={{left: `${pin.x}%`, top: `${pin.y}%`}}>
                {pin.id}
              </span>
            ))
          : null}
      </div>

      {mode === 'style' ? (
        <div className="lab-controls-grid">
          <label className="slider-field">
            <span className="slider-label-row">
              <span>{selected === 'card' ? '卡片容器' : '主按钮'} · 圆角</span>
              <span className="slider-value">
                <AnimatedNumber value={current.radius} suffix="px" />
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={24}
              value={current.radius}
              className="editorial-range"
              onChange={e => updateCurrent('radius', Number(e.target.value))}
            />
          </label>

          <label className="slider-field">
            <span className="slider-label-row">
              <span>
                {selected === 'card' ? '卡片容器' : '主按钮'} · 内边距
              </span>
              <span className="slider-value">
                <AnimatedNumber value={current.padding} suffix="px" />
              </span>
            </span>
            <input
              type="range"
              min={8}
              max={24}
              value={current.padding}
              className="editorial-range"
              onChange={e => updateCurrent('padding', Number(e.target.value))}
            />
          </label>
        </div>
      ) : (
        <div className="annotation-list">
          {pins.map(pin => (
            <div key={pin.id} className="annotation-item">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  minWidth: 0,
                }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    color: 'var(--iris)',
                    flex: 'none',
                  }}>
                  #{pin.id}
                </span>
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}>
                  {pin.text}
                </span>
              </div>
              <button
                type="button"
                className="annotation-send-btn"
                data-sent={pin.sent}
                onClick={() => markSent(pin.id)}>
                <MorphStatusLabel
                  statusKey={pin.sent ? 'sent' : 'ready'}
                  label={pin.sent ? '已直发 Agent' : '直发 Agent'}
                />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
