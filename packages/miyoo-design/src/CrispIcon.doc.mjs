// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'CrispIcon',
  displayName: 'Crisp Icon',
  import: '@zhoujieh/miyoo-design',
  group: 'MiYoo Design',
  category: 'Utility',
  keywords: ['icon', 'svg', 'crisp', 'size', 'slot', 'scale'],
  usage: {
    description:
      'Fixed-pixel icon slot that controls icon dimensions via explicit width and height instead of CSS transform: scale(), keeping SVG strokes crisp.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Pass integer pixel sizes via the size prop instead of applying CSS scale() transforms to icon elements.',
      },
      {
        guidance: true,
        description:
          'Provide aria-label for standalone meaningful icons; leave decorative icons hidden from screen readers by default.',
      },
    ],
  },
  props: [
    {
      name: 'size',
      type: 'number',
      description: 'Explicit square pixel size applied to width, height, and --miyoo-icon-size.',
      default: '16',
    },
    {
      name: 'decorative',
      type: 'boolean',
      description: 'When true, sets aria-hidden on the icon slot unless aria-label is provided.',
      default: 'true',
    },
    {
      name: 'children',
      type: 'ReactNode',
      required: true,
      description: 'Icon SVG or glyph rendered inside the fixed pixel slot.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'CrispIcon',
  displayName: 'CrispIcon 等比像素图标槽',
  usage: {
    description:
      '通过显式像素 width / height 而非 CSS transform: scale() 控制图标尺寸的固定槽位原语，防止矢量图标描边被拉粗或发虚。',
    bestPractices: [
      {
        guidance: true,
        description:
          '统一通过 size 属性传入整像素尺寸，不要对图标使用 CSS scale() 缩放。',
      },
      {
        guidance: true,
        description:
          '独立表意图标请提供 aria-label；纯装饰性图标默认对读屏隐藏。',
      },
    ],
  },
  propDescriptions: {
    size: '同时应用于宽高与 --miyoo-icon-size 的显式正方形像素尺寸。',
    decorative: '未提供 aria-label 时，默认设为 true 以对辅助技术隐藏。',
    children: '渲染在固定像素槽位内的 SVG 或图标元素。',
  },
};
