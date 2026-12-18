// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'PanelBody',
  displayName: 'Panel Body',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Layout',
  keywords: ['panel', 'body', 'scroll', 'workbench', 'data-panel-scrolled'],
  usage: {
    description:
      'Scrollable content area for workbench panels. Automatically toggles data-panel-scrolled on its parent container when scrolled past the top.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Prefer PanelShell for standard header-plus-body panels; use PanelBody directly only when composing custom panel layouts.',
      },
    ],
  },
  props: [
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-panel-body.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Scrollable panel content.',
    },
  ],
};
