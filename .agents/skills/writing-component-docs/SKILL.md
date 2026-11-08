---
name: writing-component-docs
description: 编写组件 .doc.mjs、ComponentDoc、示例或翻译时使用。
---

# writing-component-docs

读取根目录及目标目录的 `AGENTS.md`，再读取[MiYoo 开发说明](../../../docs/development.md)。以下路径以仓库根目录为基准。

本技能是 Codex 入口。执行前读取[原 Astryx 协议](../../../.claude/skills/writing-component-docs.md)；该文件保留原文，未来随上游更新，不在此复制一份。

沿用原文的结构化文档、英文源文案和翻译覆盖机制。自有组件按 integration 配置放置同名描述文件；面向使用组件的人编写，不加入内部开发流程。dense 翻译的覆盖范围见开发说明，不在适配层另改协议。

命令使用根 `package.json` 的固定 pnpm 版本；当前为 `npx --yes pnpm@11.10.0`。验证与交付遵循开发说明，不自动发布或推送。
