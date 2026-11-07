// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ReferenceDoc} */
export const docs = {
  name: 'miyoo-integration',
  title: 'Use MiYoo Design',
  category: 'guide',
  keywords: ['MiYoo', 'integration', 'theme', 'provider', 'React'],
  description:
    'Install and use the MiYoo Astryx integration, including its temporary theme baseline.',
  sections: [
    {
      id: 'install',
      title: 'Install and apply the provider',
      content: [
        {
          type: 'code',
          lang: 'bash',
          code: '{@pm install /path/to/zhoujieh-miyoo-design-0.1.0-alpha.1.tgz}',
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
      id: 'pending-theme',
      title: 'Theme status',
      content: [
        {
          type: 'prose',
          text: 'The packaged theme currently extends Astryx Neutral as an integration baseline. MiYoo-specific design tokens have not been supplied or approved. The neutral theme picker tab in a playground is not a selection. Replace the extension only after the MiYoo visual direction and tokens are approved.',
        },
      ],
    },
  ],
};
