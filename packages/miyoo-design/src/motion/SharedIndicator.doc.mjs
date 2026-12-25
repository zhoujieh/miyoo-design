// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'SharedIndicator',
  displayName: 'Shared Indicator',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: ['motion', 'layoutId', 'indicator', 'tab', 'segmented', 'active', 'highlight'],
  usage: {
    description:
      'Mercury-smooth shared-element active highlight powered by motion layoutId. Interruptible on rapid clicks and automatically simplified under reduced motion.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Place inside a relatively positioned button, tab, or menu item and keep the item label at zIndex: 1.',
      },
      {
        guidance: true,
        description:
          'Use a unique layoutId per independent control group to prevent cross-group flights.',
      },
    ],
  },
  props: [
    {
      name: 'layoutId',
      type: 'string',
      required: true,
      description: 'Shared layout identifier coordinating the sliding highlight.',
    },
    {
      name: 'as',
      type: "'span' | 'div'",
      description: 'Rendered HTML tag.',
      default: "'span'",
    },
    {
      name: 'transition',
      type: 'Transition',
      description: 'Motion transition preset.',
      default: 'springSnappy',
    },
    {
      name: 'borderRadius',
      type: 'number | string',
      description: 'Corner radius matching the parent item.',
    },
  ],
};
