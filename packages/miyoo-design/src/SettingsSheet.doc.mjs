// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'SettingsSheet',
  displayName: 'Settings Sheet',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Overlay',
  keywords: ['settings', 'sheet', 'preferences', 'anchored', 'navigation', 'group'],
  usage: {
    description:
      'Anchored settings sheet combining a title header, left category navigation rail, and right content stage. Pair with SettingsGroup to present borderless stepped cards separated by whitespace rather than divider lines.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Group related controls inside SettingsGroup so section headings follow --typography-section-title and cards use --surface-card-bg.',
      },
      {
        guidance: true,
        description:
          'Use whitespace between items inside SettingsGroup instead of border-top/border-bottom divider lines.',
      },
    ],
  },
  props: [
    {
      name: 'open',
      type: 'boolean',
      required: true,
      description: 'Controls sheet visibility.',
    },
    {
      name: 'title',
      type: 'ReactNode',
      required: true,
      description: 'Sheet heading rendered in the header row.',
    },
    {
      name: 'subtitle',
      type: 'ReactNode',
      description: 'Optional subtitle beside or beneath the title.',
    },
    {
      name: 'headerActions',
      type: 'ReactNode',
      description: 'Optional controls rendered next to the close button.',
    },
    {
      name: 'closeLabel',
      type: 'string',
      description: 'Accessible label for the close button.',
      default: "'Close'",
    },
    {
      name: 'categories',
      type: 'SettingsSheetCategory[]',
      description: 'Structured left-rail navigation categories with optional panel content.',
    },
    {
      name: 'activeCategory',
      type: 'string',
      description: 'Controlled active category id.',
    },
    {
      name: 'defaultCategory',
      type: 'string',
      description: 'Uncontrolled initial category id.',
    },
    {
      name: 'onCategoryChange',
      type: '(categoryId: string) => void',
      description: 'Called when the user switches category.',
    },
    {
      name: 'navLabel',
      type: 'string',
      description: 'Accessible label for the category navigation landmark.',
    },
    {
      name: 'nav',
      type: 'ReactNode',
      description: 'Custom navigation rail overriding default category tabs.',
    },
    {
      name: 'footer',
      type: 'ReactNode',
      description: 'Optional footer content rendered below the stage.',
    },
    {
      name: 'width',
      type: 'number | string',
      description: 'Sheet width forwarded to AnchoredPanel.',
      default: '560',
    },
    {
      name: 'onClose',
      type: '() => void',
      description: 'Called when the sheet is dismissed via close button, Escape, or backdrop.',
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
      description: 'Gap in pixels between the anchor and sheet.',
      default: '8',
    },
    {
      name: 'viewportPadding',
      type: 'number',
      description: 'Minimum safe margin in pixels from viewport edges.',
      default: '12',
    },
    {
      name: 'maxHeight',
      type: 'number | string',
      description: 'Maximum sheet height before internal scrolling.',
      default: "'min(680px, calc(100dvh - 24px))'",
    },
    {
      name: 'backdrop',
      type: 'boolean',
      description: 'Whether to show a dismissible scrim behind the sheet.',
      default: 'true',
    },
    {
      name: 'id',
      type: 'string',
      description: 'DOM id forwarded to the dialog panel.',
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
      description: 'Stage content rendered when not provided via the active category.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'SettingsSheet',
  displayName: 'SettingsSheet 设置面板',
  usage: {
    description:
      '基于 AnchoredPanel 的设置面板骨架，提供「标题头 + 左分类导航 + 右内容舞台」。配套导出 SettingsGroup，以语义分组标题与实底微阶差内卡承载设置项，条目间仅用留白分隔。',
    bestPractices: [
      {
        guidance: true,
        description:
          '使用 SettingsGroup 组织同类设置项，确保标题使用 --typography-section-title 且卡片使用 --surface-card-bg。',
      },
      {
        guidance: true,
        description:
          '组内条目仅使用间距留白分隔，不要添加 border-top / border-bottom 硬分割线。',
      },
    ],
  },
  propDescriptions: {
    open: '控制设置面板开关。',
    title: '面板主标题。',
    subtitle: '可选副标题。',
    headerActions: '标题栏右侧可选操作区。',
    closeLabel: '关闭按钮的无障碍标签。',
    categories: '左侧分类导航数组及可选内容节点。',
    activeCategory: '受控的当前分类 id。',
    defaultCategory: '非受控默认分类 id。',
    onCategoryChange: '切换分类时触发。',
    navLabel: '导航区域的无障碍标签。',
    nav: '自定义左侧导航节点。',
    footer: '底部可选操作区。',
    width: '面板宽度，默认 560。',
    onClose: '点击关闭按钮、按 Escape 或点击遮罩时触发。',
    onExited: '退场动画完成后触发。',
    anchorRef: '触发元素的 Ref，用于计算锚点位置。',
    anchorRect: '显式锚点矩形，优先级高于 anchorRef。',
    placement: '相对锚点的偏好展开方向与对齐方式。',
    offset: '面板与锚点之间的像素间距。',
    viewportPadding: '视口边缘安全留白像素。',
    maxHeight: '内容超出后内部滚动的最大高度。',
    backdrop: '是否显示可点击关闭的轻量遮罩。',
    id: '透传到对话框节点的 DOM id。',
    theme: '透传给 OverlayPortal 的主题。',
    mode: '透传给 OverlayPortal 的明暗模式。',
    portalContainer: '透传给 OverlayPortal 的挂载容器。',
    children: '未使用 category.content 时的右侧内容区节点。',
  },
};
