// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'ViewMorph',
  displayName: 'View Morph',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: [
    'motion',
    'view-transition',
    'startViewTransition',
    'shared-element',
    'lightbox',
    'card',
    'startViewMorph',
  ],
  usage: {
    description:
      'Declarative wrapper around the native document.startViewTransition API with graceful fallback for unsupported browsers and reduced-motion preferences. Pair ViewMorph with the companion helper startViewMorph to drive shared-element transitions between artboard thumbnails and full inspector or lightbox views.',
    anatomy: [
      {
        name: 'Source ViewMorph Binding',
        required: true,
        description:
          'Element in the origin view (such as a compact artboard card) that holds the active view-transition-name before the state update.',
      },
      {
        name: 'startViewMorph Trigger',
        required: true,
        description:
          'Helper that runs the React state update inside flushSync and document.startViewTransition, or falls back synchronously when unsupported or reduced motion is active.',
      },
      {
        name: 'Destination ViewMorph Binding',
        required: true,
        description:
          'Matching element in the expanded view carrying the exact same name once the source element unmounts or sets active={false}.',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          'Ensure only one visible element holds a given view-transition-name at any moment by toggling the active prop when both views coexist in the DOM.',
      },
      {
        guidance: true,
        description:
          'Invoke state updates through startViewMorph so React flushes the DOM snapshot cleanly and falls back gracefully on browsers without View Transitions.',
      },
      {
        guidance: true,
        description:
          'Use short, collision-free CSS identifiers for name (for example "artboard-01" rather than spaces or punctuation).',
      },
      {
        guidance: false,
        description:
          'Keep active={true} on two simultaneously visible elements with the same name, which causes the browser to abort the view transition.',
      },
      {
        guidance: false,
        description:
          'Use native View Transitions for tiny micro-interactions like toggle thumbs or button hover states; prefer SharedIndicator or MorphSurface for interruptible springs.',
      },
    ],
  },
  props: [
    {
      name: 'name',
      type: 'string',
      required: true,
      description:
        'Unique CSS view-transition-name connecting source and destination views.',
    },
    {
      name: 'active',
      type: 'boolean',
      description:
        'When false, omits viewTransitionName to prevent duplicate-name collisions when source and target coexist.',
      default: 'true',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Element content participating in the shared view morph.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class name applied to the wrapper div.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description:
        'Additional inline styles merged with the computed viewTransitionName.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'ViewMorph',
  displayName: 'ViewMorph 跨视图变形',
  usage: {
    description:
      '对原生 document.startViewTransition API 的声明式封装，自动提供不支持浏览器与减弱动态模式的无损降级。搭配配套函数 startViewMorph，可流畅驱动画板缩略图到详情检查器或灯箱预览的跨视图共享元素转场。',
    anatomy: [
      {
        name: '起始视图绑定层',
        required: true,
        description:
          '位于源视图（如画板卡片）中的 ViewMorph 节点，在状态切换前持有唯一的 view-transition-name。',
      },
      {
        name: 'startViewMorph 触发器',
        required: true,
        description:
          '在 flushSync 与 document.startViewTransition 中同步提交状态更新的工具函数；环境不支持或开启减弱动态时自动同步降级。',
      },
      {
        name: '目标视图绑定层',
        required: true,
        description:
          '位于展开视图中的 ViewMorph 节点，在源节点卸载或设 active={false} 后承接同名转场标识。',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          '当源视图与目标视图同时存在于 DOM 中时，通过切换 active 属性保证同一时刻仅有一个可见节点持有相同的 view-transition-name。',
      },
      {
        guidance: true,
        description:
          '始终通过 startViewMorph 触发状态切换，确保 React 同步刷新快照并在不支持 View Transitions 的浏览器中平稳降级。',
      },
      {
        guidance: true,
        description:
          '为 name 使用简短、合法且唯一的 CSS 标识符（如 "artboard-01"），避免空格或特殊标点。',
      },
      {
        guidance: false,
        description:
          '不要让同屏两个可见元素同时保持 active={true} 且同名，否则浏览器会直接中止本次 View Transition。',
      },
      {
        guidance: false,
        description:
          '不要将原生 View Transition 用于高频可打断微交互（如分段滑块或悬停反馈），此类场景应使用 SharedIndicator 或 MorphSurface。',
      },
    ],
  },
  propDescriptions: {
    name: '连接起始视图与目标视图的唯一 CSS view-transition-name 标识。',
    active: '设为 false 时省略 viewTransitionName，避免源节点与目标节点共存时发生重名冲突。',
    children: '参与跨视图共享元素变形的子节点内容。',
    className: '附加在外层包装 div 上的自定义 CSS 类名。',
    style: '与 viewTransitionName 合并的内联样式对象。',
  },
};
