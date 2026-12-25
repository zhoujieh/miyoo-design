// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'AnimatedNumber',
  displayName: 'Animated Number',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: ['motion', 'number', 'counter', 'rolling', 'badge', 'zoom', 'status'],
  usage: {
    description:
      'Zero-reflow rolling number wheel with tabular-nums and compositor-only vertical digit transitions. Includes MorphStatusLabel for smooth button/status text morphing (e.g. 发送 → 发送中 → 已完成).',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use the format prop for zoom percentages, currency, or clamped unread badges (e.g. 99+).',
      },
    ],
  },
  props: [
    {
      name: 'value',
      type: 'number',
      required: true,
      description: 'Numeric value rendered with per-digit spring rolling.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      description: 'Custom formatter for display output.',
    },
    {
      name: 'prefix',
      type: 'string',
      description: 'Static prefix before digits.',
    },
    {
      name: 'suffix',
      type: 'string',
      description: 'Static suffix after digits.',
    },
    {
      name: 'transition',
      type: 'Transition',
      description: 'Spring transition preset.',
      default: 'springSnappy',
    },
    {
      name: 'aria-label',
      type: 'string',
      description: 'Optional accessible label override for the rendered value.',
    },
  ],
};
