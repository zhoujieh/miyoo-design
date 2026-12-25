// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'FluidContent',
  displayName: 'Fluid Content',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: [
    'motion',
    'height',
    'tab',
    'transition',
    'adaptive',
    'blur',
    'presence',
  ],
  usage: {
    description:
      'Adaptive-height content switcher for inspector tabs, inline hints, and multi-step drawers. Smoothly animates outer container height via ResizeObserver while cross-fading keyed content with subtle directional offset and optional micro-blur.',
    anatomy: [
      {
        name: 'Height-Animated Outer Clip',
        required: true,
        description:
          'Overflow-hidden motion wrapper that tracks the measured inner height and smoothly springs to the target height without layout jumps.',
      },
      {
        name: 'Keyed Presence Layer',
        required: true,
        description:
          'AnimatePresence container keyed by contentKey that orchestrates entering and exiting child panels with directional offset and optional blur.',
      },
      {
        name: 'Measured Inner Flow',
        required: true,
        description:
          'ResizeObserver-tracked inner wrapper whose natural content height drives the outer spring without forcing manual pixel heights.',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep lockInitialHeight enabled so first paint settles cleanly at natural height without animating upward from 0.',
      },
      {
        guidance: true,
        description:
          'Pass direction="x" with directionSign={1 | -1} for ordered tab strips or step wizards so motion direction reflects navigation order.',
      },
      {
        guidance: true,
        description:
          'Limit optional blur to 2–4px on compact inline content swaps where optical softening improves readability.',
      },
      {
        guidance: false,
        description:
          'Hard-swap variable-height inspector sections without FluidContent, which causes jarring vertical layout shifts.',
      },
      {
        guidance: false,
        description:
          'Apply large slide offsets (> 12px) or heavy blur across full-page routes; use ViewMorph or standard navigation instead.',
      },
    ],
  },
  props: [
    {
      name: 'contentKey',
      type: 'string | number',
      required: true,
      description:
        'Unique key identifying the active content view; changing it triggers the cross-transition.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Content displayed inside the adaptive-height container.',
    },
    {
      name: 'direction',
      type: "'none' | 'x' | 'y'",
      description: 'Axis used for subtle enter and exit slide offset.',
      default: "'y'",
    },
    {
      name: 'directionSign',
      type: '1 | -1',
      description:
        'Signed travel multiplier for forward (1) or backward (-1) transitions.',
      default: '1',
    },
    {
      name: 'offset',
      type: 'number',
      description: 'Subtle slide offset distance in pixels.',
      default: '6',
    },
    {
      name: 'blur',
      type: 'number | boolean',
      description:
        'Optional exit and enter blur in pixels, automatically clamped to 0–4px (true maps to 3px).',
      default: 'false',
    },
    {
      name: 'animateHeight',
      type: 'boolean',
      description:
        'Whether to animate the outer container height smoothly as content height changes.',
      default: 'true',
    },
    {
      name: 'lockInitialHeight',
      type: 'boolean',
      description:
        'Lock first-frame height so initial mount does not animate from 0.',
      default: 'true',
    },
    {
      name: 'mode',
      type: "'popLayout' | 'wait' | 'sync'",
      description:
        'AnimatePresence mode coordinating entering and exiting content layers.',
      default: "'popLayout'",
    },
    {
      name: 'transition',
      type: 'Transition',
      description:
        'Spring transition preset for outer height and inner content motion.',
      default: 'springMorph',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class name applied to the outer wrapper.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description: 'Additional inline styles merged onto the outer wrapper.',
    },
    {
      name: 'data-testid',
      type: 'string',
      description: 'Optional test identifier forwarded to the outer wrapper.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'FluidContent',
  displayName: 'FluidContent 自适应内容切换',
  usage: {
    description:
      '适用于属性面板页签、行内提示与多步骤表单的自适应高度内容切换原语。通过 ResizeObserver 自动测量内容高度并弹簧过渡，同时以柔和的方向位移与可选微模糊完成新旧内容交替。',
    anatomy: [
      {
        name: '高度弹簧裁切外壳',
        required: true,
        description:
          'overflow:hidden 的外层 motion 容器，跟随测量高度平滑过渡，彻底消除内容切换时的上下跳动。',
      },
      {
        name: '键值存在过渡层',
        required: true,
        description:
          '以 contentKey 驱动的 AnimatePresence 过渡层，协调旧内容离场与新内容入场的位移、透明度与微模糊。',
      },
      {
        name: '自然高度测量层',
        required: true,
        description:
          '挂载 ResizeObserver 的内部流式容器，无需手工写死像素高度即可实时驱动外层高度过渡。',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          '保持 lockInitialHeight 开启，确保首帧直接以自然高度渲染，避免页面加载时从 0 向上展开。',
      },
      {
        guidance: true,
        description:
          '在有序页签或步骤向导中配合 direction="x" 与 directionSign={1 | -1}，让动效方向与前后导航语义一致。',
      },
      {
        guidance: true,
        description:
          '仅在紧凑行内切换中将 blur 控制在 2～4px，获得柔和的视觉过渡而不损失可读性。',
      },
      {
        guidance: false,
        description:
          '不要在高度差异较大的检查器页签中直接硬切 DOM，这会导致下方布局瞬间塌陷或弹跳。',
      },
      {
        guidance: false,
        description:
          '不要在整页路由切换中使用过大的位移（> 12px）或重度模糊，整页转场应改用 ViewMorph 或常规路由切换。',
      },
    ],
  },
  propDescriptions: {
    contentKey: '标识当前内容视图的唯一键值，变更时触发内容交替过渡。',
    children: '渲染在自适应高度容器内部的内容节点。',
    direction: '新旧内容入场与离场时的微位移方向轴。',
    directionSign: '前进（1）或后退（-1）的位移方向符号。',
    offset: '内容入场与离场的柔和位移距离（像素）。',
    blur: '可选的入场/离场微模糊像素值，自动钳位至 0～4px（传入 true 等价于 3px）。',
    animateHeight: '内容高度变化时是否对外部容器高度进行平滑弹簧过渡。',
    lockInitialHeight: '是否锁定首帧高度，防止初次挂载时从 0 高度展开。',
    mode: '协调新旧内容交替时机的 AnimatePresence 模式。',
    transition: '外层高度与内层内容过渡使用的弹簧动效预设。',
    className: '附加在外层容器上的自定义 CSS 类名。',
    style: '合并到外层容器上的附加内联样式。',
    'data-testid': '透传至外层容器的测试标识属性。',
  },
};
