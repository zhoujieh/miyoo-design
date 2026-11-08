---
title: '谁还需要一套 Figma 组件库？'
description: '介绍 Astryx Figma 组件库：由自动化 Night Watch 构建并维护，在每次版本发布时与代码保持同步。'
coverAlt: 'Figma 画布中选中的 Astryx Button 组件：深色圆角按钮包含 Astryx 标志、文字和下拉箭头，光标悬停在箭头上'
tags:
  - 'Figma'
  - 'AI'
  - '版本发布'
---

我们已经准备好了！[点击这里查看 Astryx Figma 组件库](https://www.figma.com/community/file/1659998707120781098)。

我们其实认真讨论了很久：现在还需要一套 Figma 组件库吗？在 Meta 内部，我们观察到组件每周插入次数锐减了 95%。周围越来越多设计师直接通过代码而非画布完成设计，我们不禁重新思考 Figma 在工作流里的位置。

最终让我们决定尝试的，是发现自己仍会在某些情况下回到 Figma。快速探索设计方向、制作视觉资产时，它依然是效率最高的工具之一。虽然我们不再主要依靠它编写规范或交付开发，但它仍然是很好的草图工具。社区迅速推出的 Figma 组件库也鼓舞了我们。（特别感谢 [Lee](https://www.figma.com/community/file/1655939158795671259/astryx-for-figma) 和 [Adrian](https://www.figma.com/community/file/1661363854016665156/astryx-design-system-for-figma-v0-1)，也欢迎查看他们的作品！）

我们决定：如果能基本实现组件库的自动构建与维护，就值得推出。因此，我们把 [Astryx Figma 组件库](https://www.figma.com/community/file/1659998707120781098) 作为一项实验，试着回答两个问题：

1. Figma 组件库在今天的设计师工作流中，是否仍有位置？
2. 能否通过自动化，让维护成本与获得的价值相匹配？

## Figma 图书管理员 Night Watch

这套 Astryx Figma 组件库主要由名为 [Figma Librarian](https://github.com/meta/astryx/wiki/Night-Watch-Figma-Librarian) 的自动化 Night Watch（Astryx 定时任务）构建并持续维护。它连接了 [Figma MCP](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server)，并具备一组用于构建组件的技能，包括我们自己的实现偏好，例如“代码中出现 React 节点时，应在组件中对应使用插槽能力”。每次小版本发布时，它都会检查设计系统的相关变更并自动更新 Figma 组件库，使设计资产与代码持续保持同步。
