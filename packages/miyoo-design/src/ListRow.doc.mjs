// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'ListRow',
  displayName: 'List Row',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Navigation',
  keywords: ['list', 'row', 'navigation', 'sidebar', 'workbench', 'item'],
  usage: {
    description:
      'Selectable workbench list row button with optional leading icon, inline or stacked metadata, Astryx Tooltip support, and trailing action controls.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use selected to set both aria-current and data-selected for active navigation items.',
      },
      {
        guidance: true,
        description:
          'Pass tooltip for dense navigation items whose labels may truncate.',
      },
    ],
  },
  props: [
    {
      name: 'text',
      type: 'ReactNode',
      required: true,
      description: 'Primary row label rendered inside ui-list-text.',
    },
    {
      name: 'icon',
      type: 'ReactNode',
      description: 'Optional decorative leading icon rendered inside ui-list-icon.',
    },
    {
      name: 'meta',
      type: 'ReactNode',
      description: 'Optional secondary metadata rendered inline or stacked below text.',
    },
    {
      name: 'stacked',
      type: 'boolean',
      description: 'Stacks text and meta vertically inside ui-list-stack.',
    },
    {
      name: 'actions',
      type: 'ReactNode',
      description: 'Optional trailing action controls rendered beside the row button.',
    },
    {
      name: 'selected',
      type: 'boolean',
      description: 'Marks the row as currently active via aria-current and data-selected.',
    },
    {
      name: 'compact',
      type: 'boolean',
      description: 'Applies compact row density via data-compact.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-list-row.',
    },
    {
      name: 'tooltip',
      type: 'string',
      description: 'Optional tooltip text shown via Astryx Tooltip at placement="end".',
    },
    {
      name: 'containerProps',
      type: 'HTMLAttributes<HTMLDivElement>',
      description: 'Additional attributes spread onto the outer ui-list-with-actions wrapper when actions are present.',
    },
  ],
};
