// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'SharedIndicator',
  displayName: 'Shared Indicator',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: [
    'motion',
    'layoutId',
    'indicator',
    'tab',
    'segmented',
    'active',
    'highlight',
  ],
  usage: {
    description:
      'Mercury-smooth shared-element active highlight powered by motion layoutId. Glides seamlessly between segmented buttons, navigation tabs, or compact tool strips while remaining interruptible on rapid clicks and automatically simplified under reduced motion.',
    anatomy: [
      {
        name: 'Relative Host Item',
        required: true,
        description:
          'Interactive button, tab, or menu item styled with position: relative that bounds the indicator via inset: 0.',
      },
      {
        name: 'Shared Indicator Plate',
        required: true,
        description:
          'Absolutely positioned, pointer-events: none motion element rendered at zIndex: 0 with a shared layoutId on the currently active item.',
      },
      {
        name: 'Foreground Label Layer',
        required: true,
        description:
          'Control label and icon placed at position: relative and zIndex: 1 so typography stays crisp above the gliding plate.',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          'Mount SharedIndicator inside a relatively positioned active control and keep the foreground label at zIndex: 1.',
      },
      {
        guidance: true,
        description:
          'Assign a unique layoutId per independent control group (or scope with React useId) so highlights never fly across unrelated toolbars.',
      },
      {
        guidance: true,
        description:
          'Match borderRadius to the parent item or inset it by 2px inside a container track for concentric corners.',
      },
      {
        guidance: false,
        description:
          'Reuse the same literal layoutId across multiple simultaneous tabs or cards on one screen, which causes indicators to teleport between groups.',
      },
      {
        guidance: false,
        description:
          'Render SharedIndicator on every item instead of only the active item; layoutId requires a single mounted target per group.',
      },
    ],
  },
  props: [
    {
      name: 'layoutId',
      type: 'string',
      required: true,
      description:
        'Shared layout identifier coordinating the gliding highlight across items in the same control group.',
    },
    {
      name: 'as',
      type: "'span' | 'div'",
      description: 'Underlying HTML tag rendered for the indicator element.',
      default: "'span'",
    },
    {
      name: 'transition',
      type: 'Transition',
      description: 'Spring transition preset for the mercury glide.',
      default: 'springSnappy',
    },
    {
      name: 'borderRadius',
      type: 'number | string',
      description: 'Corner radius matching the parent control.',
    },
    {
      name: 'className',
      type: 'string',
      description:
        'Additional CSS class name used to style surface fill, border, or elevation.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description: 'Additional inline styles merged onto the indicator plate.',
    },
    {
      name: 'data-testid',
      type: 'string',
      description: 'Optional test identifier forwarded to the indicator.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'SharedIndicator',
  displayName: 'SharedIndicator 共享选中指示器',
  usage: {
    description:
      '基于 motion layoutId 的水银滑移选中高亮原语，在分段器、页签与工具条之间丝滑追踪当前激活项；支持高速连续点击实时打断，并在开启减弱动态时自动退化为瞬时切换。',
    anatomy: [
      {
        name: '相对定位宿主项',
        required: true,
        description:
          '设置 position: relative 的按钮、页签或菜单项，通过 inset: 0 约束高亮底板的边界。',
      },
      {
        name: '共享高亮底板',
        required: true,
        description:
          '仅挂载在激活项内的绝对定位 motion 元素（zIndex: 0、pointerEvents: none），通过相同的 layoutId 实现跨项滑移。',
      },
      {
        name: '前景文案与图标层',
        required: true,
        description:
          '设置 position: relative 与 zIndex: 1 的文字或图标内容，确保始终清晰覆盖在滑移底板之上。',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          '将 SharedIndicator 放在相对定位的激活控件内，并将前景文本与图标置于 zIndex: 1 层级。',
      },
      {
        guidance: true,
        description:
          '为每个独立控件组分配唯一的 layoutId（建议结合 React useId），防止高亮块跨组乱飞。',
      },
      {
        guidance: true,
        description:
          '让 borderRadius 与父项圆角一致，或在轨道内缩 2px 以保持同心圆角秩序。',
      },
      {
        guidance: false,
        description:
          '不要在同屏多个并列页签组或卡片中复用同一个写死的 layoutId，否则会导致选中指示器跨区域瞬移。',
      },
      {
        guidance: false,
        description:
          '不要在所有选项上同时渲染 SharedIndicator，同一 layoutId 在同一组中只能挂载在当前激活项上。',
      },
    ],
  },
  propDescriptions: {
    layoutId: '协调同组选项之间滑移高亮的共享布局标识。',
    as: '指示器渲染使用的 HTML 元素标签。',
    transition: '驱动水银滑移高亮的弹簧动效预设。',
    borderRadius: '与父级控件相匹配的圆角值。',
    className: '用于定义底板填充色、边框或阴影的自定义 CSS 类名。',
    style: '合并到指示器底板上的附加内联样式。',
    'data-testid': '透传至指示器元素的测试标识属性。',
  },
};
