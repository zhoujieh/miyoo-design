// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'MiYooProvider',
  displayName: 'MiYoo Provider',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Content',
  keywords: ['theme', 'provider', 'MiYoo', 'color mode'],
  usage: {
    description:
      'Applies the MiYoo integration theme to an application subtree. The current theme extends Astryx Neutral as a temporary baseline while MiYoo design tokens remain pending.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Import @astryxdesign/core/astryx.css and @zhoujieh/miyoo-design/theme.css in the application stylesheet.',
      },
      {
        guidance: true,
        description:
          'Place one MiYooProvider near the application root and pass mode="light", mode="dark", or mode="system" as needed.',
      },
    ],
  },
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Application content rendered inside the theme provider.',
    },
    {
      name: 'mode',
      type: "'light' | 'dark' | 'system'",
      description:
        'Color mode applied to this subtree. Defaults to system preference.',
      default: "'system'",
    },
  ],
};
