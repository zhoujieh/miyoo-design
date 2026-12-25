// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'FluidContent',
  displayName: 'Fluid Content',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: ['motion', 'height', 'tab', 'transition', 'adaptive', 'blur', 'presence'],
  usage: {
    description:
      'Adaptive-height content switcher for tabs, inline hints, and conversational states. Smoothly animates container height via ResizeObserver while cross-fading keyed content with optional subtle directional offset and blur.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep lockInitialHeight enabled so first paint settles cleanly without animating from 0.',
      },
      {
        guidance: true,
        description:
          'Limit optional blur to 2–4px on small inline content swaps only.',
      },
    ],
  },
  props: [
    {
      name: 'contentKey',
      type: 'string | number',
      required: true,
      description: 'Key identifying the current content view.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Content displayed inside the adaptive container.',
    },
    {
      name: 'direction',
      type: "'none' | 'x' | 'y'",
      description: 'Axis used for subtle enter/exit offset.',
      default: "'y'",
    },
    {
      name: 'directionSign',
      type: '1 | -1',
      description: 'Travel sign for forward (1) or backward (-1) navigation.',
      default: '1',
    },
    {
      name: 'offset',
      type: 'number',
      description: 'Slide offset distance in px.',
      default: '6',
    },
    {
      name: 'blur',
      type: 'number | boolean',
      description: 'Optional exit/enter blur clamped to 0–4px.',
      default: 'false',
    },
    {
      name: 'animateHeight',
      type: 'boolean',
      description: 'Whether to animate outer container height smoothly.',
      default: 'true',
    },
    {
      name: 'lockInitialHeight',
      type: 'boolean',
      description: 'Lock first-frame height without animating from 0.',
      default: 'true',
    },
    {
      name: 'mode',
      type: "'popLayout' | 'wait' | 'sync'",
      description: 'AnimatePresence mode coordinating entering and exiting content.',
      default: "'popLayout'",
    },
    {
      name: 'transition',
      type: 'Transition',
      description: 'Spring transition preset for outer height and content motion.',
      default: 'springMorph',
    },
  ],
};
