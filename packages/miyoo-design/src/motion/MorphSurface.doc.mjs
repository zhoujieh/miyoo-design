// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'MorphSurface',
  displayName: 'Morph Surface',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: ['motion', 'morph', 'dynamic island', 'popover', 'surface', 'spring'],
  usage: {
    description:
      'Single-container polymorphic surface that smoothly morphs dimensions, corner radius, and elevation across 2–3+ states with concentric overflow:hidden clipping, anchor-pinned auto-flipping expansion, constant backdrop-filter, and unstretched inner content.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep backdropFilter constant across states instead of interpolating blur radius during morphs.',
      },
      {
        guidance: true,
        description:
          'Wrap children as a single outer surface rather than swapping disconnected popovers.',
      },
    ],
  },
  props: [
    {
      name: 'state',
      type: 'string',
      required: true,
      description: 'Active state key driving the single-container morph.',
    },
    {
      name: 'states',
      type: 'Partial<Record<S, MorphStateConfig>>',
      description: 'Per-state borderRadius, width, height, boxShadow, style, and className overrides.',
    },
    {
      name: 'anchor',
      type: "'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'",
      description: 'Pinned anchor corner kept stationary during expansion and collapse.',
      default: "'bottom-left'",
    },
    {
      name: 'expandDirection',
      type: "'auto' | 'right-down' | 'right-up' | 'left-down' | 'left-up'",
      description: 'Expansion direction; auto flips horizontally or vertically when viewport space is tight.',
      default: "'auto'",
    },
    {
      name: 'transition',
      type: 'Transition',
      description: 'Motion transition preset for the outer shell.',
      default: 'springMorph',
    },
    {
      name: 'backdropFilter',
      type: 'string',
      description: 'Optional constant backdrop-filter applied without animating blur radius.',
    },
    {
      name: 'viewportPadding',
      type: 'number',
      description: 'Fallback viewport padding in px used for auto-flip checks.',
      default: '16',
    },
    {
      name: 'layoutId',
      type: 'string',
      description: 'Unique layout group key for nested layout projection isolation.',
    },
    {
      name: 'role',
      type: 'string',
      description: 'Accessible role for the outer container.',
    },
    {
      name: 'aria-label',
      type: 'string',
      description: 'Accessible label for the outer container.',
    },
    {
      name: 'children',
      type: 'ReactNode | ((state: S) => ReactNode)',
      required: true,
      description: 'Content rendered inside the unstretched layout="position" inner layer.',
    },
  ],
};
