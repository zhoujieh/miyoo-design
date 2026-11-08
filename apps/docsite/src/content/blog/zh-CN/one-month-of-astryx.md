---
title: 'Astryx 开源一个月：进展与下一步'
description: '开源一个月后，回顾 Astryx 的现状以及未来方向。'
dek: '[2026 年 6 月 18 日发布](/blog/introducing-astryx)。一个月后，回顾 Astryx 的现状以及未来方向。'
coverAlt: 'Astryx 一个月纪念视觉：1 month 字样周围排列着产品界面截图'
tags:
  - 'Astryx'
  - '设计系统'
  - '开源'
---

一个月前，我们开源了 **Astryx**：一套以代码为中心、面向 AI 协作，基于 React 与 StyleX 构建的设计系统，历经 Meta 内部八年的开发与打磨。我们的目标是让每一位构建者——无论是人还是智能体——都能获得完整可定制、达到生产质量标准，并能被当下编写大部分界面代码的工具准确理解的设计系统。一个月过去，初步反馈表明这一方向得到了认可。

## 第一个月的数据

- **GitHub：** 获得 10.3K 星标、758 次 Fork；发布当周在 GitHub 全站热门仓库中最高排名第 2
- **npm：** @astryxdesign/core 下载量 190K、CLI 下载量 126K、7 套主题累计下载量 480K
- **[astryx.atmeta.com](http://astryx.atmeta.com/)：** 224K 访客、179 万次页面浏览
- **社区贡献：** 87 人提交 PR，61 位作者在所有分支累计提交 815 次 Commit

## 用 Astryx 构建的产品

开源首月便有真实产品基于 Astryx 上线，其中包括一家在发布后数小时内[重建整个网站的公司](https://moonveil.ai/)，以及越来越多已经投入生产使用的社区网站。

![使用 Astryx 构建的网站与产品界面拼贴](/blog/one-month-of-astryx/community-showcase.png)

## 社区告诉了我们什么

讨论主要聚焦在 Astryx 不同于其他设计系统的地方：CLI、MCP 服务与智能体优先的架构。

- Chromatic 和 Storybook 创始人 Dominic Nguyen 在一篇文章中称 Astryx 是**“面向智能体生成绝大多数界面的世界而建立的基础设施”**，这也成为 Astryx 全网互动量最高的提及之一（[原文](https://www.linkedin.com/posts/domyen_meta-just-open-sourced-a-design-system-theyve-share-7478518968098529280-R3p4/)）。
- React / Vercel 工程师 Aurora Scharff 分析 Astryx 网站，通过迁移至 Cache Components，使导航体验**接近即时响应，最高提速约 3 倍**（[原文](https://x.com/aurorascharff/status/2078110561640845708)）。
- GreatFrontEnd 联合创始人 Yangshun Tay 将其称为**“正确发挥设计令牌极致价值的做法”**，赞赏丰富的组件（包括智能体界面）、灵活的 CSS 变量主题能力与 AI 友好的 CLI（[原文](https://www.linkedin.com/posts/yangshun_meta-just-released-a-new-frontend-open-source-ugcPost-7477245799542837248-pcwN/)）。
- 发布数日内，[日本](https://x.com/wataryooou/status/2070445582993244377)、[韩国](https://x.com/ngnicky/status/2074380595078258779)和[中国](https://m.sohu.com/a/1042830838_120333371)开发者社区便自发出现了深入源码的分析文章。
- 社区正在积极回馈，从 Figma 组件映射，到共同研究 MCP 内部实现；社区主导主题和翻译的势头也在增长。

## 接下来要做什么

发布只是开始，不是终点。现在我们更加关注质量与深度，包括强化组件稳定性、扩展主题和模板、完善 AI 编写流程（例如体验测试与设计质量评估），并让外部贡献者更容易加入。社区贡献将成为未来开发的重要输入。

## 感谢

感谢每一位点星、分享、提交问题和贡献 PR 的朋友。Astryx 因你们而更好，而我们才刚刚开始。

## 展示你的作品

我们正在收集使用 Astryx 构建的优秀案例。如果你已经上线或正在开发，希望分享自己的成果，请把网站链接或截图发送至 **astryxdesign@meta.com**。入选项目将有机会展示在 [**astryx.atmeta.com**](http://astryx.atmeta.com)，我们还会赠送一份 Astryx 周边礼物以表谢意。
