// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'ChoiceCard',
  displayName: 'Choice Card',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Form Controls',
  keywords: ['choice', 'card', 'radio', 'checkbox', 'selection', 'minimal'],
  usage: {
    description:
      'Minimalist selectable card implementing the single neutral MiYoo selection state: neutral selected surface (--surface-selected-bg), semibold primary text, and a reserved currentColor check mark slot.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use role="radio" for single-select groups and role="checkbox" for multi-select grids.',
      },
      {
        guidance: true,
        description:
          'Keep the default check indicator slot reserved to prevent layout shift when toggling selection.',
      },
    ],
  },
  props: [
    {
      name: 'role',
      type: "'radio' | 'checkbox'",
      description: 'ARIA selection role applied to the button.',
      default: "'radio'",
    },
    {
      name: 'selected',
      type: 'boolean',
      description: 'Whether the card is currently selected.',
      default: 'false',
    },
    {
      name: 'label',
      type: 'ReactNode',
      required: true,
      description: 'Primary card title.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      description: 'Optional secondary caption below the label.',
    },
    {
      name: 'media',
      type: 'ReactNode',
      description: 'Optional preview media or thumbnail slot.',
    },
    {
      name: 'compact',
      type: 'boolean',
      description: 'Reduces padding for dense settings layouts.',
      default: 'false',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'Disables interaction and reduces contrast.',
      default: 'false',
    },
    {
      name: 'hideIndicator',
      type: 'boolean',
      description: 'Hides the trailing check mark indicator slot.',
      default: 'false',
    },
    {
      name: 'onClick',
      type: 'MouseEventHandler<HTMLButtonElement>',
      description: 'Click handler toggling or selecting the card.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-choice-card.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Optional custom content rendered below the description.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'ChoiceCard',
  displayName: 'ChoiceCard 极简选择卡片',
  usage: {
    description:
      '统一全站单一极简选中态的选择卡片：中性选中底（--surface-selected-bg）、主文本加粗、预留槽位的 currentColor 细勾标记，杜绝紫环描边与反色大黑块。',
    bestPractices: [
      {
        guidance: true,
        description:
          '单选组使用 role="radio"，多选场景使用 role="checkbox"。',
      },
      {
        guidance: true,
        description:
          '默认保留细勾槽位，避免切换选中态时产生布局抖动。',
      },
    ],
  },
  propDescriptions: {
    role: '按钮对应的 ARIA 选择角色，默认 radio。',
    selected: '是否处于选中态。',
    label: '卡片主标题。',
    description: '可选副说明文案。',
    media: '可选视觉预览或缩略图槽位。',
    compact: '紧凑密度模式。',
    disabled: '禁用状态。',
    hideIndicator: '隐藏右侧预留的细勾槽位。',
    onClick: '点击回调。',
    className: '附加 CSS 类名。',
    children: '附加内容节点。',
  },
};
