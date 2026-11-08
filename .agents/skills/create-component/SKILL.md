---
name: create-component
description: 为 MiYoo Design 创建或扩展共享组件时使用，沿用 Astryx 的组件开发协议。
---

# create-component

读取根目录及目标目录的 `AGENTS.md`，再读取[MiYoo 开发说明](../../../docs/development.md)。以下路径以仓库根目录为基准。

本技能是 Codex 入口。执行前读取[原 Astryx 协议](../../../.claude/commands/create-component.md)；该文件保留原文，未来随上游更新，不在此复制一份。

先查已有组件及本地 CLI 的真实 API，再确定实现、状态、测试、文档和展示。自有资产默认位于 `packages/miyoo-design/`；仅明确的底层修改进入 Core。原命令中的组件名由当前请求提供。模板参考路径为 `packages/cli/assets/templates/blocks/components/`，自有模板路径以 integration 为准。

命令使用根 `package.json` 的固定 pnpm 版本；当前为 `npx --yes pnpm@11.10.0`。验证与交付遵循开发说明，不自动发布或推送。
