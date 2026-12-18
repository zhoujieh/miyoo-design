// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ReferenceDoc} */
export const docs = {
  name: 'miyoo-adoption',
  title: 'Adopt MiYoo Design in Downstream Projects',
  category: 'guide',
  keywords: [
    'MiYoo',
    'adoption',
    'install',
    'themes',
    'studio',
    'CLI',
    'canvas',
    'workbench',
  ],
  description:
    'On-demand adoption guide for downstream projects: pinning Astryx and MiYoo packages, picking built-in or derived themes, and querying assets with the CLI.',
  sections: [
    {
      id: 'pin-versions',
      title: '1. Pin exact package versions',
      content: [
        {
          type: 'prose',
          text: 'Adopt @zhoujieh/miyoo-design alongside exact matching versions of @astryxdesign/core, @astryxdesign/theme-neutral, and @astryxdesign/cli. Existing projects with their own established component libraries are not required to adopt this package. React 19 (react and react-dom) is provided by the consuming application.',
        },
        {
          type: 'code',
          lang: 'bash',
          code: '{@pm install @astryxdesign/core@0.7.28 @astryxdesign/theme-neutral@0.7.28 @zhoujieh/miyoo-design}\n{@pm install @astryxdesign/cli@0.7.28 --dev}',
        },
        {
          type: 'prose',
          text: '@zhoujieh/miyoo-design is licensed under Apache-2.0 (aligned with downstream MiYoo repositories), while @astryxdesign/* peer packages retain their upstream MIT licenses and notices (see LICENSE.astryx). Register @zhoujieh/miyoo-design inside astryx.config.mjs so the CLI discovers its themes, components, templates, and docs automatically.',
        },
        {
          type: 'code',
          lang: 'js',
          code: "export default {\n  integrations: ['@zhoujieh/miyoo-design'],\n};",
        },
      ],
    },
    {
      id: 'select-or-derive-theme',
      title: '2. Choose a built-in theme or derive a new one',
      content: [
        {
          type: 'prose',
          text: 'Two built-in themes ship inside @zhoujieh/miyoo-design: miyoo (the default MiYoo Album brand theme) and studio (a compact neutral workbench theme suited to canvas editors and default tooling apps). Import the Core stylesheet and the matching theme stylesheet once in your app entry.',
        },
        {
          type: 'code',
          lang: 'tsx',
          code: "// Default brand theme (miyoo)\nimport '@astryxdesign/core/astryx.css';\nimport '@zhoujieh/miyoo-design/themes/miyoo.css';\nimport {MiYooProvider} from '@zhoujieh/miyoo-design';\n\nexport function BrandApp() {\n  return <MiYooProvider mode=\"system\"><YourApp /></MiYooProvider>;\n}",
        },
        {
          type: 'code',
          lang: 'tsx',
          code: "// Compact neutral workbench theme (studio)\nimport '@astryxdesign/core/astryx.css';\nimport '@zhoujieh/miyoo-design/themes/studio.css';\nimport {MiYooProvider} from '@zhoujieh/miyoo-design';\nimport {studioTheme} from '@zhoujieh/miyoo-design/themes/studio';\n\nexport function WorkbenchApp() {\n  return (\n    <MiYooProvider theme={studioTheme} mode=\"system\">\n      <YourWorkbench />\n    </MiYooProvider>\n  );\n}",
        },
        {
          type: 'prose',
          text: 'To derive a project-specific theme, extend neutralTheme, miyooTheme, or studioTheme with defineTheme() and compile it with the pinned CLI (astryx theme build <path>). Override semantic radius tokens rather than blanket component borderRadius rules so Core keeps ownership of connected edges and conditional corners.',
        },
      ],
    },
    {
      id: 'cli-discovery',
      title: '3. Discover components, templates, and docs via CLI',
      content: [
        {
          type: 'prose',
          text: 'Use the pinned @astryxdesign/cli directly instead of guessing component APIs. The integration preserves native Astryx package names and .astryx-* class names, so --zh, --dense, and --json flags work out of the box.',
        },
        {
          type: 'code',
          lang: 'bash',
          code: '{@command search miyoo --json}\n{@command theme list --json}\n{@command component Button --zh --dense}\n{@command template list --json}\n{@command docs miyoo-adoption}',
        },
      ],
    },
  ],
};
