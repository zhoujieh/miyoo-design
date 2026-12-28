// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'OverlayPortal',
  displayName: 'Overlay Portal',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Utility',
  keywords: ['portal', 'overlay', 'theme', 'dark-mode', 'floating', 'dialog'],
  usage: {
    description:
      'Theme-preserving portal built on FloatingPortal that mounts overlays into document.body (or a custom container) while re-wrapping them in MiYooProvider so they never lose theme tokens or color mode.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use OverlayPortal instead of raw createPortal for dialogs, anchored panels, and menus so theme and dark mode stay intact.',
      },
      {
        guidance: true,
        description:
          'Omit mode when inside MiYooProvider to inherit the active theme mode automatically; outside a provider, OverlayPortal observes document.documentElement.dataset.theme.',
      },
    ],
  },
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Content rendered inside the themed portal subtree.',
    },
    {
      name: 'container',
      type: 'Element | DocumentFragment | null',
      description:
        'Optional mount target element. Defaults to document.body on the client.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'When true, renders inline without creating a portal.',
      default: 'false',
    },
    {
      name: 'theme',
      type: 'DefinedTheme',
      description:
        'Optional theme override; inherits the nearest MiYooProvider theme by default.',
    },
    {
      name: 'mode',
      type: "'light' | 'dark' | 'system'",
      description:
        'Optional color mode override; inherits provider mode or follows document.documentElement.dataset.theme.',
    },
    {
      name: 'reducedMotion',
      type: "'user' | 'always' | 'never'",
      description:
        'Optional reduced-motion override forwarded to MiYooProvider.',
    },
    {
      name: 'locale',
      type: 'Locale',
      description:
        'Optional locale override; inherits the nearest MiYooProvider locale (defaults to zh-CN).',
    },
    {
      name: 'messages',
      type: 'ProviderMessagesByLocale',
      description:
        'Optional message catalogs override; inherits the nearest MiYooProvider messages.',
    },
    {
      name: 'overrides',
      type: 'Overrides',
      description:
        'Optional per-locale message overrides; inherits the nearest MiYooProvider overrides.',
    },
    {
      name: 'dir',
      type: "'ltr' | 'rtl'",
      description:
        'Optional explicit text direction override; inherits the nearest MiYooProvider dir.',
    },
    {
      name: 'calendar',
      type: 'CalendarSystem',
      description:
        'Optional calendar system override; inherits the nearest MiYooProvider calendar.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'OverlayPortal',
  displayName: 'OverlayPortal 主题保真浮层挂载点',
  usage: {
    description:
      '基于 FloatingPortal 的主题保真浮层挂载容器，默认挂载到 document.body 并自动包裹 MiYooProvider，避免 Portal 节点丢失主题令牌、暗色模式或国际化上下文。',
    bestPractices: [
      {
        guidance: true,
        description:
          '弹窗、锚定面板与浮层菜单统一使用 OverlayPortal 替代裸 createPortal。',
      },
      {
        guidance: true,
        description:
          '位于 MiYooProvider 内时省略 mode 与 locale 即可自动继承；位于 Provider 外时会自动读取并监听 document.documentElement.dataset.theme。',
      },
    ],
  },
  propDescriptions: {
    children: '渲染在主题保真 Portal 内的内容。',
    container: '可选挂载容器，客户端默认回落至 document.body。',
    disabled: '设为 true 时原地渲染，不创建 Portal。',
    theme: '可选主题覆盖，默认继承最近的 MiYooProvider。',
    mode: '可选明暗模式覆盖，默认继承 Provider 或跟随根节点 data-theme。',
    reducedMotion: '可选减弱动态效果策略覆盖。',
    locale: '可选语言区域覆盖，默认继承最近的 MiYooProvider（缺省为 zh-CN）。',
    messages: '可选消息字典覆盖，默认继承最近的 MiYooProvider。',
    overrides: '可选按语言区域稀疏文案覆盖，默认继承最近的 MiYooProvider。',
    dir: '可选显式文字方向覆盖，默认继承最近的 MiYooProvider。',
    calendar: '可选日历体系覆盖，默认继承最近的 MiYooProvider。',
  },
};
