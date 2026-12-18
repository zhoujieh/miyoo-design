// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'ToolCapsule',
  displayName: 'Tool Capsule',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Navigation',
  keywords: ['toolbar', 'capsule', 'dock', 'tools', 'workbench', 'group'],
  usage: {
    description:
      'Grouped floating toolbar capsule that renders labeled ARIA role="group" clusters inside a ui-tool-capsule container.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Give each group a stable id and clear accessible label so assistive technologies announce toolbar sections distinctly.',
      },
    ],
  },
  props: [
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-tool-capsule.',
    },
    {
      name: 'groups',
      type: 'ReadonlyArray<ToolCapsuleGroup>',
      required: true,
      description: 'Ordered toolbar action groups, each with id, label, and actions.',
    },
  ],
};
