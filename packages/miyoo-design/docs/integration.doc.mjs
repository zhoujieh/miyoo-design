// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ReferenceDoc} */
export const docs = {
  name: 'miyoo-integration',
  title: 'Use MiYoo Design',
  category: 'guide',
  keywords: ['MiYoo', 'integration', 'theme', 'provider', 'React'],
  description:
    'Install and use the MiYoo Astryx integration and its built-in miyoo and canvas themes.',
  sections: [
    {
      id: 'install',
      title: 'Install and apply the provider',
      content: [
        {
          type: 'code',
          lang: 'bash',
          code: '{@pm install https://github.com/zhoujieh/miyoo-design/releases/download/miyoo-design-v0.2.0/zhoujieh-miyoo-design-0.2.0.tgz}',
        },
        {
          type: 'code',
          lang: 'tsx',
          code: "import '@astryxdesign/core/astryx.css';\nimport '@zhoujieh/miyoo-design/theme.css';\nimport {MiYooProvider} from '@zhoujieh/miyoo-design';\n\nexport function App() {\n  return <MiYooProvider mode=\"system\"><YourApp /></MiYooProvider>;\n}",
        },
        {
          type: 'prose',
          text: 'Install the Apache-2.0-licensed integration package from a registry or a locally packed tarball alongside pinned MIT-licensed @astryxdesign/core and @astryxdesign/theme-neutral peers. Import Core styles and the chosen theme stylesheet from the application entry. MiYooProvider defaults to miyooTheme and accepts theme, plus mode="light" | "dark" | "system" (defaulting to system).',
        },
      ],
    },
    {
      id: 'album-theme',
      title: 'Theme status',
      content: [
        {
          type: 'prose',
          text: 'This integration ships two themes: miyoo (themes/miyoo/miyooTheme.ts, the MiYoo Album brand theme) and canvas (themes/canvas/canvasTheme.ts, a compact dual-mode workbench theme). Both inherit unspecified foundation defaults from Astryx Neutral and compile via astryx theme build. Edit only the theme authoring source, then rebuild and version the package before updating consumers.',
        },
      ],
    },
  ],
};
