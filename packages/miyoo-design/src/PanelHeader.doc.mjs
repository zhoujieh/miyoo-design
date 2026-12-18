// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'PanelHeader',
  displayName: 'Panel Header',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Layout',
  keywords: ['panel', 'header', 'title', 'close', 'workbench'],
  usage: {
    description:
      'Standard workbench panel header with a title, optional badge and monospace subtitle, action slot, and close button controlled via onClose or PanelClose context.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Pass renderCloseButton to supply a custom icon button while keeping PanelClose context and dialog-title autofocus semantics intact.',
      },
      {
        guidance: true,
        description:
          'Pass onClose={null} to suppress an inherited PanelClose control inside confirmation or alert dialogs.',
      },
    ],
  },
  props: [
    {
      name: 'as',
      type: 'ElementType',
      description: 'Heading element tag rendered for the title.',
      default: "'h2'",
    },
    {
      name: 'title',
      type: 'string',
      description: 'Primary panel title displayed in the heading slot.',
    },
    {
      name: 'badge',
      type: 'ReactNode',
      description: 'Optional status or count badge rendered next to the title.',
    },
    {
      name: 'subtitle',
      type: 'string',
      description: 'Optional monospace subtitle rendered beside the title.',
    },
    {
      name: 'actions',
      type: 'ReactNode',
      description: 'Action controls rendered at the trailing end of the header.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class names appended to ui-panel-header.',
    },
    {
      name: 'titleClassName',
      type: 'string',
      description: 'Additional CSS class names appended to ui-panel-title.',
    },
    {
      name: 'titleId',
      type: 'string',
      description: 'Optional DOM id applied to the title element for aria-labelledby.',
    },
    {
      name: 'onClose',
      type: '(() => void) | null',
      description:
        'Close handler. Omit to inherit from PanelClose context; pass null to suppress the close control.',
    },
    {
      name: 'closeLabel',
      type: 'string',
      description: 'Accessible label for the fallback close button when renderCloseButton is omitted.',
      default: "'Close'",
    },
    {
      name: 'renderCloseButton',
      type: '(onClose: () => void) => ReactNode',
      description: 'Custom renderer for the close button when onClose is provided.',
    },
  ],
};
