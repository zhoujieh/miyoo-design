// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'SelectableRow',
  displayName: 'Selectable Row',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Form Controls',
  keywords: ['selectable', 'row', 'radio', 'option', 'listbox', 'minimal'],
  usage: {
    description:
      'Minimalist selectable row sharing the single neutral MiYoo selection language with ChoiceCard. Switches ARIA state between aria-checked (radio) and aria-selected (option).',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use role="radio" in radiogroups and role="option" inside listboxes.',
      },
      {
        guidance: true,
        description:
          'Keep rows separated by gap spacing inside SettingsGroup instead of divider lines.',
      },
    ],
  },
  props: [
    {
      name: 'role',
      type: "'radio' | 'option'",
      description: 'ARIA selection role applied to the button.',
      default: "'radio'",
    },
    {
      name: 'selected',
      type: 'boolean',
      description: 'Whether the row is currently selected.',
      default: 'false',
    },
    {
      name: 'label',
      type: 'ReactNode',
      required: true,
      description: 'Primary row label.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      description: 'Optional secondary caption below the label.',
    },
    {
      name: 'leading',
      type: 'ReactNode',
      description: 'Optional leading icon, swatch, or preview slot.',
    },
    {
      name: 'meta',
      type: 'ReactNode',
      description: 'Optional trailing metadata displayed before the check indicator.',
    },
    {
      name: 'compact',
      type: 'boolean',
      description: 'Reduces row height and padding.',
      default: 'false',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'Disables interaction.',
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
      description: 'Click handler selecting the row.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-selectable-row.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'SelectableRow',
  displayName: 'SelectableRow 极简选择行',
  usage: {
    description:
      '与 ChoiceCard 共享单一极简选中态的选择行原语，按 role 自动切换 aria-checked（radio）与 aria-selected（option）。',
    bestPractices: [
      {
        guidance: true,
        description:
          '在 radiogroup 中使用 role="radio"，在 listbox 中使用 role="option"。',
      },
      {
        guidance: true,
        description:
          '行间优先以间距留白分隔，不要添加硬分割线。',
      },
    ],
  },
  propDescriptions: {
    role: '按钮对应的 ARIA 选择角色，默认 radio。',
    selected: '是否处于选中态。',
    label: '行主标签。',
    description: '可选副说明文案。',
    leading: '可选前置图标或色块槽位。',
    meta: '可选尾部元信息，位于细勾标记之前。',
    compact: '紧凑密度模式。',
    disabled: '禁用状态。',
    hideIndicator: '隐藏右侧预留的细勾槽位。',
    onClick: '点击回调。',
    className: '附加 CSS 类名。',
  },
};
