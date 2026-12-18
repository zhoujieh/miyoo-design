// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'PanelShell',
  displayName: 'Panel Shell',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Layout',
  keywords: ['panel', 'shell', 'workbench', 'inspector', 'sidebar', 'drawer'],
  usage: {
    description:
      'Workbench panel container pairing an optional PanelHeader slot with a scrollable PanelBody and data-design-panel styling hooks.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Pass a PanelHeader element via the header prop so scroll state toggles data-panel-scrolled on the panel root.',
      },
      {
        guidance: true,
        description:
          'Use PanelClose.Provider around PanelShell subtrees when a parent drawer or container owns the panel close control.',
      },
    ],
  },
  props: [
    {
      name: 'as',
      type: 'ElementType',
      description: 'Root HTML element or component tag rendered for the panel container.',
      default: "'section'",
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-panel.',
    },
    {
      name: 'header',
      type: 'ReactNode',
      description: 'Optional header element rendered above the scrollable PanelBody.',
    },
    {
      name: 'bodyClassName',
      type: 'string',
      description: 'Additional CSS class names forwarded to the inner PanelBody.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Panel body content.',
    },
  ],
};
