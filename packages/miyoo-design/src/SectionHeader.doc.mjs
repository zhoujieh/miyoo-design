// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'SectionHeader',
  displayName: 'Section Header',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Navigation',
  keywords: ['section', 'header', 'collapsible', 'disclosure', 'inspector', 'group'],
  usage: {
    description:
      'Collapsible or static section heading for inspector property groups and navigation lists. Renders a static heading when onToggle is omitted, or a disclosure button with aria-expanded and aria-controls when interactive.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Pass renderChevron to render an animated or theme-specific disclosure icon.',
      },
      {
        guidance: true,
        description:
          'Provide controls matching the controlled region id whenever onToggle is set.',
      },
    ],
  },
  props: [
    {
      name: 'title',
      type: 'ReactNode',
      required: true,
      description: 'Section label rendered inside ui-section-title.',
    },
    {
      name: 'count',
      type: 'ReactNode',
      description: 'Optional item count displayed with tabular numerals.',
    },
    {
      name: 'expanded',
      type: 'boolean',
      description: 'Current disclosure state reflected on aria-expanded when onToggle is provided.',
    },
    {
      name: 'controls',
      type: 'string',
      description: 'DOM id of the controlled section body for aria-controls.',
    },
    {
      name: 'onToggle',
      type: '() => void',
      description: 'Toggle handler. When provided, renders a button; when omitted, renders a static h3.',
    },
    {
      name: 'trailingChevron',
      type: 'boolean',
      description: 'Places the disclosure chevron after the title and count instead of before them.',
    },
    {
      name: 'chevron',
      type: 'ReactNode',
      description: 'Static custom chevron node used when renderChevron is not provided.',
    },
    {
      name: 'renderChevron',
      type: '(expanded: boolean) => ReactNode',
      description: 'Render function receiving expanded state to produce the disclosure chevron.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-section-header.',
    },
  ],
};
