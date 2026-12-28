// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'AnchoredPanel',
  displayName: 'Anchored Panel',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Overlay',
  keywords: ['anchored', 'panel', 'popover', 'dialog', 'clamp', 'floating'],
  usage: {
    description:
      'Floating anchored dialog surface rendered through OverlayPortal. Sizes naturally to content height (never forced to 100dvh), clamps inside the viewport safe area via ResizeObserver, and supports Escape and backdrop dismissal.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Pass anchorRef or anchorRect so the panel opens adjacent to its trigger and re-clamps on resize.',
      },
      {
        guidance: true,
        description:
          'Keep maxHeight capped to the viewport safe area rather than fixing height to 100dvh.',
      },
    ],
  },
  props: [
    {
      name: 'open',
      type: 'boolean',
      required: true,
      description: 'Controls panel visibility.',
    },
    {
      name: 'onClose',
      type: '() => void',
      description: 'Called when Escape is pressed or the backdrop is clicked.',
    },
    {
      name: 'onExited',
      type: '() => void',
      description: 'Called after the exit animation finishes.',
    },
    {
      name: 'anchorRef',
      type: 'RefObject<HTMLElement | null>',
      description: 'Trigger element ref used for anchor positioning.',
    },
    {
      name: 'anchorRect',
      type: 'DOMRect | AnchorRectLike | null',
      description: 'Explicit bounding rect taking precedence over anchorRef.',
    },
    {
      name: 'placement',
      type: "'right-start' | 'right-end' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'",
      description: 'Preferred placement relative to the anchor.',
      default: "'right-end'",
    },
    {
      name: 'offset',
      type: 'number',
      description: 'Gap in pixels between the anchor and panel.',
      default: '8',
    },
    {
      name: 'viewportPadding',
      type: 'number',
      description: 'Minimum safe margin in pixels from viewport edges.',
      default: '12',
    },
    {
      name: 'width',
      type: 'number | string',
      description: 'Optional panel width.',
    },
    {
      name: 'maxHeight',
      type: 'number | string',
      description: 'Maximum panel height before scrolling internally.',
      default: "'min(680px, calc(100dvh - 24px))'",
    },
    {
      name: 'backdrop',
      type: 'boolean',
      description: 'Whether to show a dismissible scrim behind the panel.',
      default: 'true',
    },
    {
      name: 'label',
      type: 'string',
      description: 'Accessible dialog label.',
    },
    {
      name: 'id',
      type: 'string',
      description: 'DOM id forwarded to the dialog element.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class name appended to ui-anchored-panel.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description: 'Extra inline styles merged onto the dialog element.',
    },
    {
      name: 'theme',
      type: 'DefinedTheme',
      description: 'Optional theme forwarded to OverlayPortal.',
    },
    {
      name: 'mode',
      type: "'light' | 'dark' | 'system'",
      description: 'Optional color mode forwarded to OverlayPortal.',
    },
    {
      name: 'portalContainer',
      type: 'Element | DocumentFragment | null',
      description: 'Optional portal mount container forwarded to OverlayPortal.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Content rendered inside the anchored panel.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'AnchoredPanel',
  displayName: 'AnchoredPanel 锚定浮层面板',
  usage: {
    description:
      '内置 OverlayPortal 的锚定浮层面板，贴近触发点展开、高度随内容自适应（不写死 100dvh），并通过 ResizeObserver 实时钳位在视口安全区内，支持 Escape 与遮罩点击关闭。',
    bestPractices: [
      {
        guidance: true,
        description:
          '优先传入 anchorRef 或 anchorRect，使面板贴近触发按钮并在窗口缩放时自动钳位。',
      },
      {
        guidance: true,
        description:
          '使用 maxHeight 约束最大高度，避免固定写死 100dvh 造成大面积空白。',
      },
    ],
  },
  propDescriptions: {
    open: '控制面板显示或隐藏。',
    onClose: '按下 Escape 或点击遮罩时触发。',
    onExited: '退场动画完成后触发。',
    anchorRef: '触发元素的 Ref，用于计算锚点位置。',
    anchorRect: '显式锚点矩形，优先级高于 anchorRef。',
    placement: '相对锚点的偏好展开方向与对齐方式。',
    offset: '面板与锚点之间的像素间距。',
    viewportPadding: '视口边缘安全留白像素。',
    width: '面板宽度。',
    maxHeight: '内容超出后内部滚动的最大高度。',
    backdrop: '是否显示可点击关闭的轻量遮罩。',
    label: '对话框无障碍名称。',
    id: '透传到对话框节点的 DOM id。',
    className: '附加 CSS 类名。',
    style: '附加内联样式。',
    theme: '透传给 OverlayPortal 的主题。',
    mode: '透传给 OverlayPortal 的明暗模式。',
    portalContainer: '透传给 OverlayPortal 的挂载容器。',
    children: '面板内容。',
  },
};
