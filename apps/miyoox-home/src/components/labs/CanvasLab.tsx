// Copyright (c) Meta Platforms, Inc. and affiliates.

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import {AnimatePresence, useReducedMotion} from 'motion/react';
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
  label: LocalizedText;
  text: LocalizedText;
  sent: boolean;
}

const DEFAULT_PINS: PinItem[] = [
  {
    id: 1,
    x: 68,
    y: 48,
    label: {'zh-CN': '间距微调', en: 'Spacing'},
    text: {
      'zh-CN': '「间距收紧 8px」直发 Agent 改代码',
      en: '"Tighten spacing 8px" straight to Agent',
    },
    sent: false,
  },
];

const SAMPLE_PINS: Array<{label: LocalizedText; text: LocalizedText}> = [
  {
    label: {'zh-CN': '留白收紧', en: 'Card padding'},
    text: {
      'zh-CN': '「卡片留白收紧 4px」直发 Agent 改代码',
      en: '"Tighten card padding 4px" straight to Agent',
    },
  },
  {
    label: {'zh-CN': '色阶分层', en: 'Tonal depth'},
    text: {
      'zh-CN': '「改用暖灰阶背景」直发 Agent 改代码',
      en: '"Switch to warm tonal fill" straight to Agent',
    },
  },
  {
    label: {'zh-CN': '按钮圆角', en: 'Button radius'},
    text: {
      'zh-CN': '「按钮圆角统一 8px」直发 Agent 改代码',
      en: '"Align button radius to 8px" straight to Agent',
    },
  },
];

function SelectionBounds({active}: {active: boolean}) {
  if (!active) {
    return null;
  }

  return (
    <motion.span
      className="canvas-selection-bounds"
      initial={{opacity: 0, scale: 0.96}}
      animate={{opacity: 1, scale: 1}}
      exit={{opacity: 0, scale: 0.96}}
      transition={springSnappy}
      aria-hidden="true">
      <svg
        className="canvas-selection-svg"
        preserveAspectRatio="none"
        viewBox="0 0 100 100">
        <rect
          x="0.75"
          y="0.75"
          width="98.5"
          height="98.5"
          fill="none"
          stroke="#764FD1"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="canvas-corner-handle canvas-corner-tl" />
      <span className="canvas-corner-handle canvas-corner-tr" />
      <span className="canvas-corner-handle canvas-corner-bl" />
      <span className="canvas-corner-handle canvas-corner-br" />
    </motion.span>
  );
}

export function CanvasLab() {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const {isZh, pick} = useLocale();
  const [mode, setMode] = useState<CanvasMode>('style');
  const [selected, setSelected] = useState<TargetId>('card');
  const [stylesMap, setStylesMap] = useState<
    Record<TargetId, {radius: number; padding: number}>
  >({
    card: {radius: 12, padding: 12},
    button: {radius: 8, padding: 10},
  });
  const [pins, setPins] = useState<PinItem[]>(DEFAULT_PINS);
  const [activePinId, setActivePinId] = useState<number>(DEFAULT_PINS[0].id);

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
  const activePin =
    pins.find(p => p.id === activePinId) ?? pins[pins.length - 1];

  const updateCurrent = (field: 'radius' | 'padding', val: number) => {
    setStylesMap(prev => ({
      ...prev,
      [selected]: {
        ...prev[selected],
        [field]: val,
      },
    }));
  };

  const handleArtboardClick = (event: MouseEvent<HTMLDivElement>) => {
    if (mode !== 'comment') {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
    setPins(prev => {
      const nextId = (prev[prev.length - 1]?.id ?? 0) + 1;
      const sample = SAMPLE_PINS[(nextId - 1) % SAMPLE_PINS.length];
      const nextPin: PinItem = {
        id: nextId,
        x: Math.max(12, Math.min(88, x)),
        y: Math.max(18, Math.min(86, y)),
        label: sample.label,
        text: sample.text,
        sent: false,
      };
      setActivePinId(nextId);
      return [...prev.slice(-2), nextPin];
    });
  };

  const markSent = (id: number) => {
    setPins(prev => prev.map(p => (p.id === id ? {...p, sent: true} : p)));
  };

  const radiusPct = `${Math.round((current.radius / 24) * 100)}%`;
  const paddingPct = `${Math.round(((current.padding - 8) / 14) * 100)}%`;

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      className="canvas-lab-root"
      aria-label={isZh ? '米由设计交互实验台' : 'MiYoo Canvas interactive lab'}>
      <div className="canvas-infinite-surface" data-mode={mode}>
        <div className="canvas-artboards-deck">
          {/* Primary Desktop Artboard */}
          <div
            className="canvas-artboard-main"
            data-mode={mode}
            onClick={handleArtboardClick}>
            <div className="canvas-ab-chrome" aria-hidden="true">
              <span className="canvas-ab-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="canvas-ab-title">
                {isZh ? '桌面首页' : 'Desktop Home'}
              </span>
            </div>

            <div className="canvas-ab-content">
              <div
                className="canvas-selectable-wrap"
                onClick={event => {
                  if (mode === 'style') {
                    event.stopPropagation();
                    setSelected('card');
                  }
                }}>
                <AnimatePresence>
                  <SelectionBounds
                    active={mode === 'style' && selected === 'card'}
                  />
                </AnimatePresence>
                <div
                  className="canvas-ab-hero-card"
                  style={{
                    borderRadius: `${stylesMap.card.radius}px`,
                    padding: `${stylesMap.card.padding}px`,
                  }}>
                  <div className="canvas-ab-hero-thumb" aria-hidden="true">
                    <span className="canvas-ab-thumb-glow" />
                    <span className="canvas-ab-thumb-pill" />
                  </div>
                  <div className="canvas-ab-hero-lines" aria-hidden="true">
                    <span className="canvas-ab-line-lg" />
                    <span className="canvas-ab-line-sm" />
                  </div>
                </div>
              </div>

              <div className="canvas-ab-cta-row">
                <div
                  className="canvas-selectable-wrap canvas-selectable-inline"
                  onClick={event => {
                    if (mode === 'style') {
                      event.stopPropagation();
                      setSelected('button');
                    }
                  }}>
                  <AnimatePresence>
                    <SelectionBounds
                      active={mode === 'style' && selected === 'button'}
                    />
                  </AnimatePresence>
                  <button
                    type="button"
                    className="canvas-ab-cta"
                    style={{
                      borderRadius: `${stylesMap.button.radius}px`,
                      padding: `${Math.round(stylesMap.button.padding * 0.5)}px ${stylesMap.button.padding + 8}px`,
                    }}>
                    {isZh ? '发布更新' : 'Publish'}
                  </button>
                </div>

                {mode === 'style' ? (
                  <span className="canvas-sync-tag" aria-live="polite">
                    <i className="canvas-sync-dot" aria-hidden="true" />
                    {isZh
                      ? `圆角 ${current.radius}px · 已同步样式`
                      : `Radius ${current.radius}px · Synced`}
                  </span>
                ) : (
                  <span className="canvas-ab-ghost-pill" aria-hidden="true" />
                )}
              </div>
            </div>

            {/* Interactive Comment Pins */}
            <AnimatePresence>
              {mode === 'comment'
                ? pins.map(pin => {
                    const isPinActive = activePin?.id === pin.id;
                    return (
                      <motion.button
                        key={pin.id}
                        type="button"
                        className="canvas-pin-node"
                        data-active={isPinActive}
                        data-sent={pin.sent}
                        style={{left: `${pin.x}%`, top: `${pin.y}%`}}
                        initial={{scale: 0, opacity: 0}}
                        animate={{scale: 1, opacity: 1}}
                        exit={{scale: 0.6, opacity: 0}}
                        transition={springSnappy}
                        aria-label={pick(pin.label)}
                        onClick={event => {
                          event.stopPropagation();
                          setActivePinId(pin.id);
                        }}>
                        <span className="canvas-pin-halo" aria-hidden="true" />
                        <span className="canvas-pin-core" aria-hidden="true" />
                      </motion.button>
                    );
                  })
                : null}
            </AnimatePresence>
          </div>

          {/* Iris Bezier Connector between Desktop & Mobile Artboards */}
          <svg
            className="canvas-flow-connector"
            viewBox="0 0 64 168"
            fill="none"
            aria-hidden="true">
            <path
              id="canvas-flow-curve"
              d="M 2 72 C 32 72, 32 104, 62 104"
              stroke="#B091E2"
              strokeOpacity="0.72"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="2" cy="72" r="2.5" fill="#B091E2" />
            <circle cx="62" cy="104" r="2.5" fill="#B091E2" />
            {!prefersReduced ? (
              <circle r="3" fill="#EFE8FC">
                <animateMotion
                  dur="2.6s"
                  repeatCount="indefinite"
                  path="M 2 72 C 32 72, 32 104, 62 104"
                />
              </circle>
            ) : null}
          </svg>

          {/* Secondary Mobile Artboard / Floating Comment Bubble */}
          <div className="canvas-right-slot">
            <div
              className="canvas-artboard-secondary"
              data-dimmed={mode === 'comment'}
              aria-hidden="true">
              <div className="canvas-ab-chrome canvas-ab-chrome-dark">
                <span className="canvas-ab-dots canvas-ab-dots-dark">
                  <i />
                  <i />
                </span>
                <span className="canvas-ab-title canvas-ab-title-dark">
                  {isZh ? '移动端详情' : 'Mobile Detail'}
                </span>
              </div>
              <div className="canvas-sec-preview">
                <span className="canvas-sec-accent" />
                <span className="canvas-sec-line-lg" />
              </div>
              <div className="canvas-sec-list">
                <span className="canvas-sec-row">
                  <i />
                  <b />
                </span>
                <span className="canvas-sec-row">
                  <i />
                  <b />
                </span>
                <span className="canvas-sec-row">
                  <i />
                  <b />
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {mode === 'comment' && activePin ? (
                <motion.div
                  key={activePin.id}
                  className="canvas-comment-bubble"
                  initial={{opacity: 0, y: 10, scale: 0.95}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  exit={{opacity: 0, y: 8, scale: 0.96}}
                  transition={springSnappy}>
                  <div className="canvas-bubble-head">
                    <span className="canvas-bubble-dot" aria-hidden="true" />
                    <span className="canvas-bubble-tag">
                      {pick(activePin.label)}
                    </span>
                  </div>
                  <p className="canvas-bubble-text">{pick(activePin.text)}</p>
                  <motion.button
                    layout
                    transition={springSnappy}
                    type="button"
                    className="canvas-bubble-send"
                    data-sent={activePin.sent}
                    onClick={() => markSent(activePin.id)}>
                    <MorphStatusLabel
                      statusKey={`${activePin.sent ? 'synced' : 'send'}-${isZh ? 'zh' : 'en'}`}
                      label={
                        activePin.sent
                          ? isZh
                            ? '已直发 Agent'
                            : 'Sent to Agent'
                          : isZh
                            ? '直发 Agent'
                            : 'Send to Agent'
                      }
                    />
                  </motion.button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* Floating MiYoo Canvas Signature ToolCapsule */}
        <div
          className="canvas-tool-capsule"
          role="tablist"
          aria-label={isZh ? '画布交互模式' : 'Canvas tool mode'}>
          {(
            [
              {
                id: 'style',
                keycap: 'V',
                label: isZh ? '调样式' : 'Style',
              },
              {
                id: 'comment',
                keycap: 'C',
                label: isZh ? '贴批注' : 'Comment',
              },
            ] as const
          ).map(item => {
            const isActive = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-active={isActive}
                className="canvas-capsule-btn"
                onClick={() => setMode(item.id)}>
                {isActive ? (
                  <SharedIndicator
                    layoutId="canvas-tool-capsule-indicator"
                    className="canvas-capsule-indicator"
                    transition={springSnappy}
                  />
                ) : null}
                <span className="canvas-capsule-inner">
                  {item.id === 'style' ? (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true">
                      <path
                        d="M3.5 2.5L12.5 8.2L8.3 9.2L6.5 13.5L3.5 2.5Z"
                        fill="currentColor"
                      />
                    </svg>
                  ) : (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true">
                      <path
                        d="M8 2.5A4.75 4.75 0 0 0 3.25 7.25C3.25 10.6 8 14 8 14C8 14 12.75 10.6 12.75 7.25A4.75 4.75 0 0 0 8 2.5Z"
                        fill="currentColor"
                      />
                    </svg>
                  )}
                  <kbd className="canvas-capsule-key">{item.keycap}</kbd>
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Floating Borderless Micro-Control Strip */}
      <div className="canvas-bottom-dock">
        <FluidContent contentKey={mode} transition={springMorph} offset={5}>
          {mode === 'style' ? (
            <div className="canvas-sliders-row">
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
                  style={{'--range-pct': radiusPct} as CSSProperties}
                  className="editorial-range"
                  onChange={e =>
                    updateCurrent('radius', Number(e.target.value))
                  }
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
                  max={22}
                  value={current.padding}
                  style={{'--range-pct': paddingPct} as CSSProperties}
                  className="editorial-range"
                  onChange={e =>
                    updateCurrent('padding', Number(e.target.value))
                  }
                />
              </label>
            </div>
          ) : (
            <div className="canvas-pin-chips">
              {pins.map(pin => {
                const isPinActive = activePin?.id === pin.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    className="canvas-pin-chip"
                    data-active={isPinActive}
                    data-sent={pin.sent}
                    onClick={() => setActivePinId(pin.id)}>
                    <span className="canvas-pin-chip-dot" aria-hidden="true" />
                    <span>{pick(pin.label)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </FluidContent>
      </div>
    </div>
  );
}
