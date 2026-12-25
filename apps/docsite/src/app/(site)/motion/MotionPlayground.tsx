// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

'use client';

import {useEffect, useState, useRef, type CSSProperties} from 'react';
import {
  MiYooProvider,
  MIYOO_SPRINGS,
  MorphSurface,
  FluidContent,
  SharedIndicator,
  AnimatedNumber,
  MorphStatusLabel,
  ViewMorph,
  startViewMorph,
  supportsViewTransition,
  motion,
  type MorphAnchor,
} from '@zhoujieh/miyoo-design';
import {
  Sparkles,
  Sun,
  Moon,
  Send,
  Loader2,
  Check,
  Plus,
  Trash2,
  X,
  ArrowUpRight,
  Maximize2,
  Minimize2,
  Zap,
  MessageSquare,
} from 'lucide-react';

type IslandState = 'dot' | 'capsule' | 'panel';
type SendStatus = 'idle' | 'sending' | 'done';

const ISLAND_STATES = {
  dot: {
    width: 44,
    height: 44,
    borderRadius: 9999,
  },
  capsule: {
    width: 368,
    height: 44,
    borderRadius: 9999,
  },
  panel: {
    width: 420,
    height: 256,
    borderRadius: 16,
  },
};

const ANCHORS: {value: MorphAnchor; label: string}[] = [
  {value: 'bottom-left', label: '左下'},
  {value: 'bottom-right', label: '右下'},
  {value: 'top-left', label: '左上'},
  {value: 'top-right', label: '右上'},
];

const FLUID_TABS = [
  {
    key: 'overview',
    label: '概览',
    lines: ['单个容器内平滑切换，文字与高度协同变化。'],
  },
  {
    key: 'physics',
    label: '物理参数',
    lines: [
      'springSnappy：500 / 34 / 0.7（140–180ms）适合指示器与轻量控件。',
      'springMorph：420 / 32 / 0.8（180–240ms）适合单容器形变壳。',
      'springSheet：320 / 32 / 0.9（240–300ms）适合大面板展开。',
    ],
  },
  {
    key: 'rules',
    label: '性能约束',
    lines: [
      '只做合成层 transform / opacity / layout 投影，禁止动画期直接改真实 top/left。',
      '毛玻璃 backdrop-filter 模糊度保持恒定，不插值高半径模糊。',
      '开启减弱动态后自动收敛到 <= 0.08s 的纯淡入淡出。',
    ],
  },
] as const;

const SEGMENT_OPTIONS = [
  {id: 'all', label: '全部'},
  {id: 'album', label: '相册'},
  {id: 'canvas', label: '画布'},
  {id: 'shared', label: '共享'},
] as const;

const MENU_ITEMS = [
  {id: 'motion', label: '动效参数'},
  {id: 'surface', label: '多态外壳'},
  {id: 'content', label: '自适应内容'},
  {id: 'view', label: '视图转场'},
] as const;

const cardStyle: CSSProperties = {
  border: '1px solid var(--color-border, rgba(120, 120, 128, 0.22))',
  borderRadius: 16,
  padding: 20,
  background: 'var(--color-surface, var(--color-bg-surface, transparent))',
};

const subtleBtnStyle = (active = false): CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '6px 12px',
  borderRadius: 9999,
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  border: active
    ? '1px solid var(--color-accent, #5e5ce6)'
    : '1px solid var(--color-border, rgba(120, 120, 128, 0.24))',
  background: active
    ? 'color-mix(in srgb, var(--color-accent, #5e5ce6) 14%, transparent)'
    : 'transparent',
  color: 'inherit',
  transition: 'border-color 140ms ease, background 140ms ease',
});

export function MotionPlayground() {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [reduced, setReduced] = useState(false);

  // 1. Tokens demo
  const [pulseCount, setPulseCount] = useState(0);

  // 2. MorphSurface demo
  const [islandState, setIslandState] = useState<IslandState>('dot');
  const [anchor, setAnchor] = useState<MorphAnchor>('bottom-left');
  const [inputText, setInputText] = useState('');
  const [interruptLog, setInterruptLog] = useState(0);
  const interruptTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const sendTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimerList = (ref: {
    current: Array<ReturnType<typeof setTimeout>>;
  }) => {
    for (const timer of ref.current) {
      clearTimeout(timer);
    }
    ref.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimerList(interruptTimersRef);
      clearTimerList(sendTimersRef);
    };
  }, []);

  const cycleIsland = () => {
    setIslandState(prev =>
      prev === 'dot' ? 'capsule' : prev === 'capsule' ? 'panel' : 'dot',
    );
  };

  const runInterruptBurst = () => {
    clearTimerList(interruptTimersRef);
    const seq: IslandState[] = ['capsule', 'panel', 'dot', 'panel', 'capsule'];
    interruptTimersRef.current = seq.map((next, idx) =>
      setTimeout(() => {
        setIslandState(next);
        setInterruptLog(c => c + 1);
      }, idx * 85),
    );
  };

  // 3. FluidContent demo
  const [fluidTab, setFluidTab] = useState<string>('overview');
  const [fluidBlur, setFluidBlur] = useState(true);
  const [messages, setMessages] = useState<string[]>([
    '已接入 MiYoo MotionConfig 减弱动态控制。',
    '点击上方按钮体验高度自适应伸缩。',
  ]);
  const [msgSeq, setMsgSeq] = useState(3);
  const activeFluidTab =
    FLUID_TABS.find(item => item.key === fluidTab) ?? FLUID_TABS[0];

  // 4. SharedIndicator + AnimatedNumber + MorphStatusLabel
  const [segment, setSegment] = useState<string>('all');
  const [menuId, setMenuId] = useState<string>('motion');
  const [unread, setUnread] = useState(12);
  const [zoom, setZoom] = useState(100);
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');

  const triggerSend = () => {
    if (sendStatus === 'sending') {
      return;
    }
    clearTimerList(sendTimersRef);
    setSendStatus('sending');
    sendTimersRef.current = [
      setTimeout(() => setSendStatus('done'), 900),
      setTimeout(() => setSendStatus('idle'), 2300),
    ];
  };

  // 5. ViewMorph demo
  const [viewExpanded, setViewExpanded] = useState(false);
  const [lastMorphMode, setLastMorphMode] = useState<
    'native' | 'fallback' | null
  >(null);
  const toggleViewMorph = () => {
    const res = startViewMorph(
      () => {
        setViewExpanded(prev => !prev);
      },
      {reducedMotion: reduced},
    );
    setLastMorphMode(res.usedNativeTransition ? 'native' : 'fallback');
  };

  const dockStyle: CSSProperties = {
    position: 'absolute',
    ...(anchor.includes('top') ? {top: 16} : {bottom: 16}),
    ...(anchor.includes('right') ? {right: 16} : {left: 16}),
    display: 'flex',
    alignItems: anchor.includes('top') ? 'flex-start' : 'flex-end',
    justifyContent: anchor.includes('right') ? 'flex-end' : 'flex-start',
  };

  const pageBg = mode === 'dark' ? '#121216' : '#f8f8fb';
  const pageFg = mode === 'dark' ? '#f2f2f7' : '#18181b';
  const mutedFg = mode === 'dark' ? '#a1a1aa' : '#64646e';

  return (
    <MiYooProvider mode={mode} reducedMotion={reduced ? 'always' : 'never'}>
      <div
        data-testid="motion-playground"
        style={{
          minHeight: '100vh',
          background: pageBg,
          color: pageFg,
          padding: '32px 24px 72px',
          transition: 'background 200ms ease, color 200ms ease',
        }}>
        <div
          style={{maxWidth: 1080, margin: '0 auto', display: 'grid', gap: 24}}>
          {/* Header & Global Controls */}
          <header
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              paddingBottom: 20,
              borderBottom: '1px solid rgba(120,120,128,0.2)',
            }}>
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 6,
                }}>
                <Sparkles size={18} />
                <h1 style={{fontSize: 22, fontWeight: 600, margin: 0}}>
                  MiYoo Motion 动效原语体验页
                </h1>
              </div>
              <p style={{margin: 0, fontSize: 13, color: mutedFg}}>
                @zhoujieh/miyoo-design/motion · 5 套通用原语 ·
                合成层弹簧与减弱动态降级
              </p>
            </div>

            <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
              <button
                type="button"
                onClick={() => setMode(m => (m === 'light' ? 'dark' : 'light'))}
                style={subtleBtnStyle(false)}>
                {mode === 'light' ? <Moon size={14} /> : <Sun size={14} />}
                <span>{mode === 'light' ? '暗色主题' : '亮色主题'}</span>
              </button>
              <button
                type="button"
                onClick={() => setReduced(r => !r)}
                style={subtleBtnStyle(reduced)}>
                <span>
                  {reduced ? '减弱动态：开 (≤0.08s)' : '减弱动态：关'}
                </span>
              </button>
            </div>
          </header>

          {/* 1. Motion Tokens */}
          <section style={cardStyle}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
              }}>
              <div>
                <h2 style={{fontSize: 16, fontWeight: 600, margin: '0 0 4px'}}>
                  1. Motion Tokens（弹簧预设 + 全局减弱动态）
                </h2>
                <p style={{margin: 0, fontSize: 13, color: mutedFg}}>
                  点击右侧触发对比 `springSnappy`、`springMorph`、`springSheet`
                  收敛速度。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPulseCount(c => c + 1)}
                style={subtleBtnStyle(false)}>
                <Zap size={14} />
                <span>触发弹簧对比</span>
              </button>
            </div>

            <div style={{display: 'grid', gap: 12}}>
              {(
                [
                  [
                    'springSnappy',
                    '500 / 34 / 0.7 · 140–180ms',
                    MIYOO_SPRINGS.snappy,
                  ],
                  [
                    'springMorph',
                    '420 / 32 / 0.8 · 180–240ms',
                    MIYOO_SPRINGS.morph,
                  ],
                  [
                    'springSheet',
                    '320 / 32 / 0.9 · 240–300ms',
                    MIYOO_SPRINGS.sheet,
                  ],
                ] as const
              ).map(([name, meta, spring]) => (
                <div
                  key={name}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '160px 1fr',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                  <div>
                    <div style={{fontSize: 13, fontWeight: 600}}>{name}</div>
                    <div style={{fontSize: 11, color: mutedFg}}>{meta}</div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent:
                        pulseCount % 2 === 1 ? 'flex-end' : 'flex-start',
                      position: 'relative',
                      height: 28,
                      borderRadius: 9999,
                      border: '1px solid rgba(120,120,128,0.18)',
                      padding: 3,
                      overflow: 'hidden',
                    }}>
                    <motion.div
                      layout={!reduced}
                      transition={reduced ? {duration: 0.08} : spring}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 9999,
                        background: 'var(--color-accent, #5e5ce6)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. MorphSurface */}
          <section style={cardStyle}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 16,
              }}>
              <div>
                <h2 style={{fontSize: 16, fontWeight: 600, margin: '0 0 4px'}}>
                  2. MorphSurface（多态单容器形变壳）
                </h2>
                <p style={{margin: 0, fontSize: 13, color: mutedFg}}>
                  圆点气泡 (44×44) ↔ 胶囊输入 (368×44) ↔ 完整面板
                  (420×256)，同一外壳同心裁切、边缘钉死、随时打断。
                </p>
              </div>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                {(['dot', 'capsule', 'panel'] as const).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setIslandState(s)}
                    style={subtleBtnStyle(islandState === s)}>
                    {s === 'dot' ? '气泡' : s === 'capsule' ? '胶囊' : '面板'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={runInterruptBurst}
                  style={subtleBtnStyle(false)}>
                  <span>狂点打断测试</span>
                  {interruptLog > 0 ? (
                    <span style={{fontSize: 11, opacity: 0.7}}>
                      ({interruptLog})
                    </span>
                  ) : null}
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                marginBottom: 14,
              }}>
              <span
                style={{
                  fontSize: 12,
                  color: mutedFg,
                  alignSelf: 'center',
                  marginRight: 4,
                }}>
                停靠锚点：
              </span>
              {ANCHORS.map(item => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setAnchor(item.value)}
                  style={subtleBtnStyle(anchor === item.value)}>
                  {item.label}
                </button>
              ))}
            </div>

            <div
              style={{
                position: 'relative',
                height: 320,
                borderRadius: 12,
                border: '1px dashed rgba(120,120,128,0.28)',
                background:
                  mode === 'dark'
                    ? 'radial-gradient(circle at 20% 20%, rgba(94,92,230,0.16), transparent 60%)'
                    : 'radial-gradient(circle at 20% 20%, rgba(94,92,230,0.09), transparent 60%)',
                overflow: 'hidden',
              }}>
              <div style={dockStyle}>
                <MorphSurface
                  state={islandState}
                  states={ISLAND_STATES}
                  anchor={anchor}
                  expandDirection="auto"
                  backdropFilter="blur(16px)"
                  style={{
                    background:
                      mode === 'dark'
                        ? 'rgba(30, 30, 36, 0.86)'
                        : 'rgba(255, 255, 255, 0.88)',
                    border: '1px solid rgba(120, 120, 128, 0.24)',
                  }}>
                  {state => {
                    if (state === 'dot') {
                      return (
                        <button
                          type="button"
                          aria-label="展开快捷输入"
                          onClick={cycleIsland}
                          style={{
                            width: '100%',
                            height: '100%',
                            border: 0,
                            background: 'transparent',
                            color: 'inherit',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}>
                          <MessageSquare size={18} />
                        </button>
                      );
                    }
                    if (state === 'capsule') {
                      return (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '0 12px',
                          }}>
                          <MessageSquare size={16} />
                          <input
                            value={inputText}
                            onChange={e => setInputText(e.target.value)}
                            placeholder="输入指令或提问..."
                            style={{
                              flex: 1,
                              minWidth: 0,
                              border: 0,
                              outline: 'none',
                              background: 'transparent',
                              color: 'inherit',
                              fontSize: 13,
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setIslandState('panel')}
                            style={{
                              border: 0,
                              background: 'transparent',
                              color: 'inherit',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                            title="展开为完整面板">
                            <ArrowUpRight size={16} />
                          </button>
                        </div>
                      );
                    }
                    return (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          padding: 16,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}>
                          <span style={{fontSize: 14, fontWeight: 600}}>
                            MiYoo 助手面板
                          </span>
                          <button
                            type="button"
                            onClick={() => setIslandState('dot')}
                            aria-label="收起"
                            style={{
                              border: 0,
                              background: 'transparent',
                              color: 'inherit',
                              cursor: 'pointer',
                              display: 'inline-flex',
                            }}>
                            <X size={16} />
                          </button>
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: mutedFg,
                            lineHeight: 1.5,
                          }}>
                          {inputText
                            ? `当前草稿：${inputText}`
                            : '外层壳体保持 overflow:hidden 同心裁切，内层文案使用 layout="position" 避免 FLIP 拉伸。'}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 8,
                          }}>
                          <button
                            type="button"
                            onClick={() => setIslandState('capsule')}
                            style={subtleBtnStyle(false)}>
                            退回胶囊
                          </button>
                          <button
                            type="button"
                            onClick={() => setIslandState('dot')}
                            style={subtleBtnStyle(true)}>
                            收起气泡
                          </button>
                        </div>
                      </div>
                    );
                  }}
                </MorphSurface>
              </div>
            </div>
          </section>

          {/* 3. FluidContent */}
          <section style={cardStyle}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 14,
              }}>
              <div>
                <h2 style={{fontSize: 16, fontWeight: 600, margin: '0 0 4px'}}>
                  3. FluidContent（高度自适应 + 轻虚化切换）
                </h2>
                <p style={{margin: 0, fontSize: 13, color: mutedFg}}>
                  切换 Tab 或增删消息行，外框高度丝滑伸缩无跳变。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFluidBlur(b => !b)}
                style={subtleBtnStyle(fluidBlur)}>
                {fluidBlur ? '轻虚化 (3px)：开' : '轻虚化：关'}
              </button>
            </div>

            <div style={{display: 'flex', gap: 6, marginBottom: 12}}>
              {FLUID_TABS.map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFluidTab(tab.key)}
                  style={subtleBtnStyle(fluidTab === tab.key)}>
                  {tab.label}
                </button>
              ))}
            </div>

            <FluidContent
              contentKey={activeFluidTab.key}
              blur={fluidBlur ? 3 : 0}
              style={{
                border: '1px solid rgba(120,120,128,0.18)',
                borderRadius: 12,
                marginBottom: 16,
              }}>
              <div style={{padding: 14, display: 'grid', gap: 6, fontSize: 13}}>
                {activeFluidTab.lines.map(line => (
                  <p key={line} style={{margin: 0, lineHeight: 1.55}}>
                    {line}
                  </p>
                ))}
              </div>
            </FluidContent>

            <div style={{display: 'flex', gap: 8, marginBottom: 10}}>
              <button
                type="button"
                onClick={() => {
                  setMessages(prev => [
                    ...prev,
                    `第 ${msgSeq} 条动态提示已加入。`,
                  ]);
                  setMsgSeq(n => n + 1);
                }}
                style={subtleBtnStyle(false)}>
                <Plus size={14} />
                <span>新增消息</span>
              </button>
              <button
                type="button"
                onClick={() => setMessages(prev => prev.slice(0, -1))}
                style={subtleBtnStyle(false)}>
                <Trash2 size={14} />
                <span>移除末尾</span>
              </button>
            </div>

            <FluidContent
              contentKey={messages.length}
              style={{
                border: '1px solid rgba(120,120,128,0.18)',
                borderRadius: 12,
              }}>
              <div style={{padding: 12, display: 'grid', gap: 6, fontSize: 13}}>
                {messages.length === 0 ? (
                  <span style={{color: mutedFg}}>暂无消息。</span>
                ) : (
                  messages.map((msg, i) => (
                    <div
                      key={`${i}-${msg}`}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid rgba(120,120,128,0.15)',
                      }}>
                      {msg}
                    </div>
                  ))
                )}
              </div>
            </FluidContent>
          </section>

          {/* 4. SharedIndicator + AnimatedNumber + MorphStatusLabel */}
          <section style={cardStyle}>
            <h2 style={{fontSize: 16, fontWeight: 600, margin: '0 0 12px'}}>
              4. SharedIndicator &amp; AnimatedNumber / MorphStatusLabel
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 20,
              }}>
              <div style={{display: 'grid', gap: 12}}>
                <div style={{fontSize: 12, color: mutedFg}}>
                  分段器水银滑块（layoutId）
                </div>
                <div
                  role="tablist"
                  style={{
                    display: 'inline-flex',
                    padding: 4,
                    borderRadius: 9999,
                    border: '1px solid rgba(120,120,128,0.22)',
                    gap: 2,
                    width: 'fit-content',
                  }}>
                  {SEGMENT_OPTIONS.map(opt => {
                    const active = segment === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSegment(opt.id)}
                        style={{
                          position: 'relative',
                          border: 0,
                          background: 'transparent',
                          color: 'inherit',
                          fontSize: 13,
                          fontWeight: active ? 600 : 400,
                          padding: '6px 14px',
                          borderRadius: 9999,
                          cursor: 'pointer',
                        }}>
                        {active ? (
                          <SharedIndicator
                            layoutId="motion-demo-segment"
                            borderRadius={9999}
                            style={{
                              background:
                                mode === 'dark'
                                  ? 'rgba(94, 92, 230, 0.28)'
                                  : 'rgba(94, 92, 230, 0.14)',
                            }}
                          />
                        ) : null}
                        <span style={{position: 'relative', zIndex: 1}}>
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div style={{fontSize: 12, color: mutedFg}}>侧栏菜单滑块</div>
                <div style={{display: 'grid', gap: 4}}>
                  {MENU_ITEMS.map(item => {
                    const active = menuId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMenuId(item.id)}
                        style={{
                          position: 'relative',
                          textAlign: 'left',
                          border: 0,
                          background: 'transparent',
                          color: 'inherit',
                          padding: '8px 12px',
                          borderRadius: 10,
                          fontSize: 13,
                          cursor: 'pointer',
                        }}>
                        {active ? (
                          <SharedIndicator
                            layoutId="motion-demo-menu"
                            borderRadius={10}
                            style={{
                              background:
                                mode === 'dark'
                                  ? 'rgba(120, 120, 128, 0.22)'
                                  : 'rgba(120, 120, 128, 0.12)',
                            }}
                          />
                        ) : null}
                        <span style={{position: 'relative', zIndex: 1}}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{display: 'grid', gap: 14, alignContent: 'start'}}>
                <div>
                  <div style={{fontSize: 12, color: mutedFg, marginBottom: 6}}>
                    未读数滚轮
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 44,
                        padding: '4px 10px',
                        borderRadius: 9999,
                        fontSize: 14,
                        fontWeight: 600,
                        background: 'var(--color-accent, #5e5ce6)',
                        color: '#fff',
                      }}>
                      <AnimatedNumber
                        value={unread}
                        format={v => (v > 99 ? '99+' : String(v))}
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => setUnread(u => u + 1)}
                      style={subtleBtnStyle(false)}>
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnread(u => u + 12)}
                      style={subtleBtnStyle(false)}>
                      +12
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnread(0)}
                      style={subtleBtnStyle(false)}>
                      清零
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{fontSize: 12, color: mutedFg, marginBottom: 6}}>
                    画布缩放比
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}>
                    <span style={{fontSize: 20, fontWeight: 600, minWidth: 68}}>
                      <AnimatedNumber value={zoom} suffix="%" />
                    </span>
                    {[50, 100, 125, 200].map(z => (
                      <button
                        key={z}
                        type="button"
                        onClick={() => setZoom(z)}
                        style={subtleBtnStyle(zoom === z)}>
                        {z}%
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{fontSize: 12, color: mutedFg, marginBottom: 6}}>
                    多态状态按钮文案（发送 → 发送中 → 已完成）
                  </div>
                  <button
                    type="button"
                    onClick={triggerSend}
                    style={{
                      ...subtleBtnStyle(sendStatus === 'done'),
                      minWidth: 96,
                      padding: '8px 16px',
                    }}>
                    <MorphStatusLabel
                      statusKey={sendStatus}
                      label={
                        sendStatus === 'idle'
                          ? '发送'
                          : sendStatus === 'sending'
                            ? '发送中...'
                            : '已完成'
                      }
                      icon={
                        sendStatus === 'idle' ? (
                          <Send size={14} />
                        ) : sendStatus === 'sending' ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Check size={14} />
                        )
                      }
                    />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 5. ViewMorph */}
          <section style={cardStyle}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 14,
              }}>
              <div>
                <h2 style={{fontSize: 16, fontWeight: 600, margin: '0 0 4px'}}>
                  5. ViewMorph（跨视图无缝转场）
                </h2>
                <p style={{margin: 0, fontSize: 13, color: mutedFg}}>
                  封装
                  document.startViewTransition，减弱动态或低版本浏览器自动降级。
                  {lastMorphMode
                    ? ` 最近触发：${lastMorphMode === 'native' ? '原生 ViewTransition' : '降级直切'}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={toggleViewMorph}
                style={subtleBtnStyle(false)}>
                {viewExpanded ? (
                  <Minimize2 size={14} />
                ) : (
                  <Maximize2 size={14} />
                )}
                <span>{viewExpanded ? '缩回卡片' : '展开详情大视图'}</span>
              </button>
            </div>

            {!viewExpanded ? (
              <ViewMorph
                name="miyoo-demo-card"
                style={{
                  width: 240,
                  borderRadius: 14,
                  border: '1px solid rgba(120,120,128,0.22)',
                  padding: 16,
                  cursor: 'pointer',
                  background:
                    mode === 'dark'
                      ? 'linear-gradient(135deg, rgba(94,92,230,0.22), rgba(24,24,27,0.9))'
                      : 'linear-gradient(135deg, rgba(94,92,230,0.12), rgba(255,255,255,0.96))',
                }}
                onClick={toggleViewMorph}>
                <div style={{fontSize: 14, fontWeight: 600, marginBottom: 4}}>
                  微柚相册 · 精选集
                </div>
                <div style={{fontSize: 12, color: mutedFg}}>
                  点击卡片平滑过渡到详情大视图
                </div>
              </ViewMorph>
            ) : (
              <ViewMorph
                name="miyoo-demo-card"
                style={{
                  width: '100%',
                  borderRadius: 18,
                  border: '1px solid rgba(120,120,128,0.26)',
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  background:
                    mode === 'dark'
                      ? 'linear-gradient(135deg, rgba(94,92,230,0.26), rgba(24,24,27,0.96))'
                      : 'linear-gradient(135deg, rgba(94,92,230,0.14), rgba(255,255,255,0.98))',
                }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                  <div style={{fontSize: 18, fontWeight: 600}}>
                    微柚相册 · 精选集（详情大视图）
                  </div>
                  <button
                    type="button"
                    onClick={toggleViewMorph}
                    style={subtleBtnStyle(false)}>
                    返回卡片
                  </button>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13,
                    color: mutedFg,
                    lineHeight: 1.6,
                  }}>
                  浏览器支持原生 View Transitions（当前环境：
                  {supportsViewTransition() ? '支持' : '不支持，自动回退'}
                  ）时，卡片与大视图之间共享 `view-transition-name:
                  miyoo-demo-card` 完成平滑变形。
                </p>
              </ViewMorph>
            )}
          </section>
        </div>
      </div>
    </MiYooProvider>
  );
}
