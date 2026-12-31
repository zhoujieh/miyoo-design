// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'Segmented',
  displayName: 'Segmented',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Form Controls',
  keywords: ['segmented', 'radiogroup', 'switch', 'toggle', 'workbench', 'inspector'],
  usage: {
    description:
      'Compact radiogroup segmented switch that tracks active thumb offset and width via CSS variables (--segment-count, --segment-selected, --segment-thumb-offset, --segment-thumb-width) with full arrow, Home, and End keyboard navigation.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Pass renderIcon when options provide icon keys or custom icon tokens instead of rendered React nodes.',
      },
      {
        guidance: true,
        description:
          'Always provide a concise accessible label describing the choice group.',
      },
    ],
  },
  props: [
    {
      name: 'label',
      type: 'string',
      required: true,
      description: 'Accessible label applied to the radiogroup container via aria-label.',
    },
    {
      name: 'options',
      type: 'ReadonlyArray<SegmentedOption>',
      required: true,
      description: 'Ordered list of selectable options with value, label, and optional icon.',
    },
    {
      name: 'value',
      type: 'string',
      required: true,
      description: 'Currently selected option value.',
    },
    {
      name: 'onChange',
      type: '(value: string) => void',
      required: true,
      description: 'Called with the newly selected option value on click or keyboard navigation.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      description: 'Disables all radio buttons and suppresses keyboard selection.',
    },
    {
      name: 'layout',
      type: 'string',
      description: 'Layout mode exposed via data-layout (for example "fill").',
    },
    {
      name: 'shape',
      type: "'rounded' | 'pill'",
      description:
        'Corner shape mode exposed via data-shape. Defaults to "rounded" (inherits --control-radius with concentric inner radius); "pill" uses --control-radius-pill (9999px).',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-segmented.',
    },
    {
      name: 'renderIcon',
      type: '(icon: ReactNode, option: SegmentedOption) => ReactNode',
      description: 'Custom renderer for option.icon values.',
    },
  ],
};
