// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ReferenceDoc} */
export const docs = {
  name: 'miyoo-integration',
  title: 'Use MiYoo Design',
  category: 'guide',
  keywords: ['MiYoo', 'integration', 'theme', 'provider', 'React'],
  description:
    'Install and use the MiYoo Astryx integration and the user-provided MiYoo Album theme.',
  sections: [
    {
      id: 'install',
      title: 'Install and apply the provider',
      content: [
        {
          type: 'code',
          lang: 'bash',
          code: '{@pm install /path/to/zhoujieh-miyoo-design-0.1.0-alpha.2.tgz}',
        },
        {
          type: 'code',
          lang: 'tsx',
          code: "import '@astryxdesign/core/astryx.css';\nimport '@zhoujieh/miyoo-design/theme.css';\nimport {MiYooProvider} from '@zhoujieh/miyoo-design';\n\nexport function App() {\n  return <MiYooProvider mode=\"system\"><YourApp /></MiYooProvider>;\n}",
        },
        {
          type: 'prose',
          text: 'Install the private integration from its locally built tarball during validation; this package is not published for public npm installation. Import Core styles and the package theme stylesheet from the application stylesheet entry. The provider accepts light, dark, or system mode and defaults to system.',
        },
      ],
    },
    {
      id: 'album-theme',
      title: 'Theme status',
      content: [
        {
          type: 'prose',
          text: 'The packaged theme uses the user-provided miyoo-theme.ts for MiYoo Album. Explicit tokens and component overrides are preserved; unspecified foundation defaults inherit from Astryx Neutral. Edit only themes/miyoo/miyooTheme.ts, then rebuild and version the package before updating consumers. The provider defaults to system color mode.',
        },
      ],
    },
  ],
};
