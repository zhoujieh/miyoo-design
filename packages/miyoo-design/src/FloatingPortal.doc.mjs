// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'FloatingPortal',
  displayName: 'Floating Portal',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Utility',
  keywords: ['portal', 'floating', 'overlay', 'popover', 'clip', 'overflow'],
  usage: {
    description:
      'SSR-safe portal wrapper that mounts floating overlays into document.body or a stable container element so they escape ancestor overflow:hidden and transform clipping.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use FloatingPortal for popovers, menus, and floating capsules nested inside scrollable or transformed containers.',
      },
      {
        guidance: true,
        description:
          'Pass disabled when a consumer explicitly needs inline DOM placement for static layout or snapshot tests.',
      },
    ],
  },
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Content rendered inside the portal target.',
    },
    {
      name: 'container',
      type: 'Element | DocumentFragment | null',
      description:
        'Optional mount target element. Defaults to document.body after client mount.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'When true, renders children inline without creating a portal.',
      default: 'false',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'FloatingPortal',
  displayName: 'FloatingPortal 浮层挂载点',
  usage: {
    description:
      'SSR 安全的浮层 Portal 挂载容器，默认挂载至 document.body 或指定的稳定节点，避免浮层被祖先元素的 overflow:hidden 或 transform 裁切。',
    bestPractices: [
      {
        guidance: true,
        description:
          '将位于滚动容器或 transform 节点内的浮层、Popover 与胶囊包裹在 FloatingPortal 中，确保不会被裁切。',
      },
      {
        guidance: true,
        description:
          '需要原地渲染或做静态快照时可显式传入 disabled。',
      },
    ],
  },
  propDescriptions: {
    children: '需要挂载到 Portal 目标节点的内容。',
    container: '可选的目标挂载容器，客户端挂载后默认回落至 document.body。',
    disabled: '设为 true 时跳过 Portal 并直接在当前 DOM 树内渲染。',
  },
};
