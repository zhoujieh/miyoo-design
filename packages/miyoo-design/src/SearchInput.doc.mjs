// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'SearchInput',
  displayName: 'Search Input',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Form Controls',
  keywords: ['search', 'input', 'filter', 'workbench', 'pill', 'clear'],
  usage: {
    description:
      'Standardized workbench search field built on @astryxdesign/core/TextInput. Supports rounded (inherits --control-radius) and pill (9999px) shapes, defaults to hasClear=true with a crisp search startIcon, and attaches .ui-input and .ui-search-input to the control wrapper.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep shape="rounded" inside compact inspectors and popovers so the field inherits --control-radius automatically.',
      },
      {
        guidance: true,
        description:
          'Use shape="pill" in top toolbars and bars paired with circular action buttons.',
      },
    ],
  },
  props: [
    {
      name: 'label',
      type: 'string',
      description: 'Accessible label for the search field. Defaults to "Search".',
    },
    {
      name: 'isLabelHidden',
      type: 'boolean',
      description: 'Visually hides the label while keeping it accessible. Defaults to true.',
    },
    {
      name: 'value',
      type: 'string',
      required: true,
      description: 'Current search query value.',
    },
    {
      name: 'onChange',
      type: '(value: string, e: ChangeEvent<HTMLInputElement>) => void',
      description: 'Called when the search query changes.',
    },
    {
      name: 'shape',
      type: "'rounded' | 'pill'",
      description:
        'Corner shape mode: "rounded" inherits --control-radius (default), "pill" uses --control-radius-pill (9999px).',
    },
    {
      name: 'hasClear',
      type: 'boolean',
      description: 'Displays a clear button when the query is non-empty. Defaults to true.',
    },
    {
      name: 'startIcon',
      type: 'ReactNode | IconType',
      description:
        'Leading icon slot. Defaults to a crisp 14px magnifying glass; pass null to hide.',
    },
    {
      name: 'controlClassName',
      type: 'string',
      description: 'Extra class names merged onto the input wrapper alongside .ui-input and .ui-search-input.',
    },
    {
      name: 'type',
      type: "TextInputProps['type']",
      description: 'HTML input type. Defaults to "search".',
    },
  ],
};
