// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'ViewMorph',
  displayName: 'View Morph',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: ['motion', 'view-transition', 'startViewTransition', 'shared-element', 'lightbox', 'card'],
  usage: {
    description:
      'Declarative wrapper around native document.startViewTransition with graceful reduced-motion and unsupported-browser fallback. Companion helper startViewMorph triggers seamless card-to-workbench or thumbnail-to-lightbox morphs.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Ensure only one visible element holds a given view-transition-name at a time by toggling active.',
      },
    ],
  },
  props: [
    {
      name: 'name',
      type: 'string',
      required: true,
      description: 'Unique view-transition-name connecting source and target views.',
    },
    {
      name: 'active',
      type: 'boolean',
      description: 'When false, omits viewTransitionName to avoid duplicate-name collisions.',
      default: 'true',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Element content participating in the view transition.',
    },
  ],
};
