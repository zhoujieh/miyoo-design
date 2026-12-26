// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {
  AnimatedNumber,
  FluidContent,
  MorphStatusLabel,
  SharedIndicator,
  motion,
  springMorph,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
import {useLocale, type LocalizedText} from '../../i18n/LocaleContext';

type CanvasMode = 'style' | 'comment';
type TargetId = 'card' | 'button';

interface PinItem {
  id: number;
  x: number;
  y: number;
  text: LocalizedText;
  sent: boolean;
}

const DEFAULT_PINS: PinItem[] = [
  {
    id: 1,
    x: 74,
    y: 34,
    text: {
      'zh-CN': '主操作按钮圆角收紧到 12px，内边距更紧凑',
      en: 'Tighten primary button radius to 12px with crisper padding',
    },
    sent: false,
  },
];

const SAMPLE_PIN_TEXTS: LocalizedText[] = [
  {
    'zh-CN': '字号与行距按 1.5 倍收齐',
    en: 'Align type scale and line-height to 1.5x rhythm',
  },
  {
    'zh-CN': '纯靠色阶区分层级，去掉多余装饰框',
    en: 'Separate elevation purely with tonal steps, no borders',
  },
  {
    'zh-CN': '对齐右侧主操作区基线',
    en: 'Match baseline with the primary action group',
  },
];

export function CanvasLab() {
  const rootRef = useRef<HTMLDivElement>(null);
  const {isZh, pick} = useLocale();
  const [mode, setMode] = useState<CanvasMode>('style');
  const [selected, setSelected] = useState<TargetId>('card');
  const [stylesMap, setStylesMap] = useState<
    Record<TargetId, {radius: number; padding: number}>
  >({
    card: {radius: 14, padding: 18},
    button: {radius: 20, padding: 10},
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
      const nextPin: PinItem = {
        id: nextId,
        x: Math.max(8, Math.min(92, x)),
        y: Math.max(12, Math.min(88, y)),
        text: SAMPLE_PIN_TEXTS[(nextId - 1) % SAMPLE_PIN_TEXTS.length],
        sent: false,
      };
      return [...prev.slice(-2), nextPin];
    });
  };

  const markSent = (id: number) => {
    setPins(prev => prev.map(p => (p.id === id ? {...p, sent: true} : p)));
  };

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      aria-label={
        isZh ? 'MiYoo Canvas 交互实验台' : 'MiYoo Canvas interactive lab'
      }>
      <div className="lab-toolbar">
        <div
          className="segmented-control"
          role="tablist"
          aria-label={isZh ? '画板交互模式' : 'Board interaction mode'}>
          {(
            [
              {id: 'style', label: isZh ? 'V 样式' : 'V Style'},
              {id: 'comment', label: isZh ? 'C 批注' : 'C Comment'},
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
            cursor: mode === 'style' ? 'pointer' : undefined,
          }}
          onClick={event => {
            if (mode === 'style') {
              event.stopPropagation();
              setSelected('card');
            }
          }}>
          <div style={{fontSize: 14, fontWeight: 700, marginBottom: 8}}>
            {isZh ? '多端真实页面画板' : 'Live multi-surface board'}
          </div>
          <p
            style={{
              margin: '0 0 14px',
              fontSize: 13,
              fontWeight: 300,
              color: 'var(--ink-secondary)',
            }}>
            {mode === 'style'
              ? isZh
                ? '点选卡片或按钮，通过下方滑杆实时调整圆角与内边距。'
                : 'Select the card or button, then tune radius and padding live below.'
              : isZh
                ? '点击画板任意位置落下批注，直接发送至 Agent 修改。'
                : 'Click anywhere on the board to drop a pin and send directly to your Agent.'}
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
            {isZh ? '同步至当前画板' : 'Sync to board'}
          </button>
        </div>

        {mode === 'comment'
          ? pins.map(pin => (
              <motion.span
                key={pin.id}
                className="canvas-pin"
                initial={{scale: 0.4, opacity: 0}}
                animate={{scale: 1, opacity: 1}}
                transition={springSnappy}
                style={{left: `${pin.x}%`, top: `${pin.y}%`}}
              />
            ))
          : null}
      </div>

      <FluidContent contentKey={mode} transition={springMorph} offset={6}>
        {mode === 'style' ? (
          <div className="lab-controls-grid">
            <label className="slider-field">
              <span className="slider-label-row">
                <span>{isZh ? '圆角' : 'Radius'}</span>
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
                <span>{isZh ? '内边距' : 'Padding'}</span>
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
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}>
                  {pick(pin.text)}
                </span>
                <motion.button
                  layout
                  transition={springSnappy}
                  type="button"
                  className="annotation-send-btn"
                  data-sent={pin.sent}
                  onClick={() => markSent(pin.id)}>
                  <MorphStatusLabel
                    statusKey={`${pin.sent ? 'sent' : 'ready'}-${isZh ? 'zh' : 'en'}`}
                    label={
                      pin.sent
                        ? isZh
                          ? '已直发 Agent'
                          : 'Sent to Agent'
                        : isZh
                          ? '直发 Agent'
                          : 'Send to Agent'
                    }
                  />
                </motion.button>
              </div>
            ))}
          </div>
        )}
      </FluidContent>
    </div>
  );
}
