// Copyright (c) Meta Platforms, Inc. and affiliates.

/** @type {import('@astryxdesign/cli/authoring').ReferenceTranslationDoc} */

export const docsZh = {
  description: '如何使用和创建主题：请参阅"使用主题"了解如何应用主题，参阅"创作主题"了解如何创建和自定义主题。',
  sections: [
    {
      section: 'Wrap your app in a theme',
      title: '为应用添加主题',
      content: [
        {
          type: 'prose',
          text: "安装主题包，用 `<Theme>`（`import {Theme} from '@astryxdesign/core/theme'`）包裹应用，选择浅色或深色模式。完整指南——可用主题、集成主题、深色模式、嵌套主题和生产构建——请参阅 [使用主题](/docs/use-a-theme)。",
        },
      ],
    },
    {
      section: 'Create a custom theme',
      title: '创建自定义主题',
      content: [
        {
          type: 'prose',
          text: '通过 defineTheme 覆盖设计令牌、比例设置和组件样式。调色板生成、主题继承、设备适配、自定义变体与生产构建的完整说明请参阅 [创建主题](/docs/author-a-theme)。',
        },
        null,
        {
          type: 'prose',
          text: '如需生成协调统一的新颜色系统，可运行 astryx theme palette generate palette.config.json --out palette.generated.ts，审核并提交调色板模块及生成记录。导入 palette 后，让语义令牌引用 palette.neutral.light[100]、palette.neutral.dark[15] 等稳定色阶。重新生成已接受的调色板会同步更新这些令牌；生成操作不会自动修改主题。',
        },
        null,
      ],
    },
    {
      section: 'Icon sizes',
      title: '图标尺寸',
      content: [
        {
          type: 'prose',
          text: "主题在样式表中设置每个 Icon 尺寸的大小：在 `components.icon['size:sm']`（或 `xsm`、`md`、`lg`）上设置 `width` 和 `height`，即可调整该尺寸的图标，语义图标名称和直接传给 `Icon` 的 SVG 组件都适用。请使用 `px` 或 `rem` 设置尺寸：语义图标会据此设置自身的字号，因此 `em` 值也会放大它的外框。主题未设置的尺寸在 16px 根字号下保持 12、16、20 或 24px（`xsm`、`sm`、`md`、`lg`），并随根字号缩放；`rem` 可保留这种缩放。四个尺寸名称是固定的。",
        },
        null,
      ],
    },
    {
      section: 'Integration themes',
      title: '集成包主题',
      content: [
        {type: 'prose', text: '安装集成包后，Astryx 会自动发现其中提供的主题。可以通过 theme add <名称> --package <集成包> 导入。只有需要独立维护的源码副本时才使用 theme eject。完整说明参见 [使用主题](/docs/use-a-theme)。'},
      ],
    },
    {
      section: 'Dark mode',
      title: '深色模式',
      content: [
        {
          type: 'prose',
          text: '在令牌值中使用 [浅色, 深色] 元组来自动切换模式。在 Theme 上使用 mode=\'system\'（默认）来跟随操作系统偏好。完整指南：[使用主题](/docs/use-a-theme)。',
        },
      ],
    },
  ],
};
