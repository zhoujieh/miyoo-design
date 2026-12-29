// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'MiYooProvider',
  displayName: 'MiYoo Provider',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Content',
  keywords: ['theme', 'provider', 'MiYoo', 'color mode', 'i18n', 'locale'],
  usage: {
    description:
      'Applies the MiYoo theme, Chinese-default internationalization context (zh-CN), and MotionConfig to an application subtree. Explicit theme values override Astryx Neutral foundation defaults, with light, dark and system modes.',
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
      {
        guidance: true,
        description:
          'MiYooProvider defaults to locale="zh-CN" with the built-in zh-CN catalog (e.g. Required renders as 必填). Pass overrides to customize individual labels or locale="en" to switch back to English.',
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
    {
      name: 'theme',
      type: 'DefinedTheme',
      description:
        'Theme object applied to this subtree. Defaults to miyooTheme; pass canvasTheme or a custom theme to override.',
      default: 'miyooTheme',
    },
    {
      name: 'reducedMotion',
      type: "'user' | 'always' | 'never'",
      description:
        'Global reduced-motion policy forwarded to MotionConfig. Defaults to user preference.',
      default: "'user'",
    },
    {
      name: 'locale',
      type: 'Locale',
      description:
        'BCP 47 locale tag passed to InternationalizationProvider. Defaults to zh-CN.',
      default: "'zh-CN'",
    },
    {
      name: 'messages',
      type: 'ProviderMessagesByLocale',
      description:
        'Additional message catalogs merged with the built-in zh-CN catalog. Consumer entries take precedence.',
    },
    {
      name: 'overrides',
      type: 'Overrides',
      description:
        'Sparse per-locale message overrides (for example {\'zh-CN\': {\'@astryx.field.required\': \'必选\'}}).',
    },
    {
      name: 'dir',
      type: "'ltr' | 'rtl'",
      description:
        'Optional explicit text direction override forwarded to InternationalizationProvider.',
    },
    {
      name: 'calendar',
      type: 'CalendarSystem',
      description:
        'Optional calendar system forwarded to InternationalizationProvider.',
    },
  ],
};
