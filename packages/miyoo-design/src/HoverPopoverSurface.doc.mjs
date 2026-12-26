// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'HoverPopoverSurface',
  displayName: 'Hover Popover Surface',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Overlay',
  keywords: ['hover', 'popover', 'bridge', 'delay', 'floating', 'tooltip'],
  usage: {
    description:
      'Hover-triggered floating surface backed by useHoverBridge with a delayed-close safety window, transparent pointer bridge gap, and optional FloatingPortal mount target.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep closeDelay at 120–180ms so users moving diagonally from the trigger into the panel never trigger accidental dismissal.',
      },
      {
        guidance: true,
        description:
          'Pass portalContainer when the trigger sits inside an overflow:hidden or transformed ancestor.',
      },
    ],
  },
  props: [
    {
      name: 'trigger',
      type: 'ReactNode',
      required: true,
      description: 'Trigger element that opens the floating surface on hover or focus.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Floating surface content rendered while open.',
    },
    {
      name: 'open',
      type: 'boolean',
      description: 'Controlled open state.',
    },
    {
      name: 'defaultOpen',
      type: 'boolean',
      description: 'Initial open state when uncontrolled.',
      default: 'false',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      description: 'Callback fired when the open state changes.',
    },
    {
      name: 'openDelay',
      type: 'number',
      description: 'Delay in milliseconds before opening on pointer enter.',
      default: '0',
    },
    {
      name: 'closeDelay',
      type: 'number',
      description: 'Safety window in milliseconds before closing on pointer leave.',
      default: '150',
    },
    {
      name: 'bridgeGap',
      type: 'number',
      description: 'Transparent hit-area bridge height (px) above the floating panel.',
      default: '8',
    },
    {
      name: 'portalContainer',
      type: 'Element | DocumentFragment | null',
      description: 'Optional FloatingPortal target container for escaping clipping ancestors.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'Disables hover open/close transitions.',
      default: 'false',
    },
    {
      name: 'panelClassName',
      type: 'string',
      description: 'Additional CSS class name applied to the floating panel.',
    },
    {
      name: 'panelStyle',
      type: 'CSSProperties',
      description: 'Additional inline styles applied to the floating panel.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'HoverPopoverSurface',
  displayName: 'HoverPopoverSurface 悬停桥接浮层',
  usage: {
    description:
      '基于 useHoverBridge 的悬停浮层容器，内置延迟关闭安全窗口、透明指针桥接区与可选的 FloatingPortal 挂载目标，避免鼠标从触发器移入浮层时瞬间误关。',
    bestPractices: [
      {
        guidance: true,
        description:
          '将 closeDelay 保持在 120–180ms 之间，确保斜向移入浮层时不会误触关闭。',
      },
      {
        guidance: true,
        description:
          '当触发器位于 overflow:hidden 或 transform 祖先内时，传入 portalContainer 挂载到稳定容器。',
      },
    ],
  },
  propDescriptions: {
    trigger: '悬停或聚焦时打开浮层的触发元素。',
    children: '浮层展开时渲染的内容。',
    open: '受控的展开状态。',
    defaultOpen: '非受控模式下的初始展开状态。',
    onOpenChange: '展开状态变化时触发的回调。',
    openDelay: '指针移入触发器后延迟打开的毫秒数。',
    closeDelay: '指针离开触发器或浮层后延迟关闭的安全窗口毫秒数。',
    bridgeGap: '浮层顶部透明桥接热区的高度（像素）。',
    portalContainer: '可选的 FloatingPortal 目标挂载容器，用于避开裁切祖先。',
    disabled: '设为 true 时禁用悬停打开/关闭过渡。',
    panelClassName: '附加在浮层面板上的自定义 CSS 类名。',
    panelStyle: '附加在浮层面板上的自定义内联样式。',
  },
};
