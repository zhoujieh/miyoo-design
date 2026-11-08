---
name: create-theme
description: 创建或调整 MiYoo 主题、token、组件覆盖时使用，沿用当前版本的主题 authoring 接口。
---

# create-theme

读取根目录及目标目录的 `AGENTS.md`，再读取[MiYoo 开发说明](../../../docs/development.md)。以下路径以仓库根目录为基准。

本技能是 Codex 入口。执行前读取[原 Astryx 协议](../../../.claude/commands/create-theme.md)；该文件保留原文，未来随上游更新，不在此复制一份。

先读 `packages/cli/assets/theme.template.ts` 和现有主题。调整微柚主题时只维护 `packages/miyoo-design/themes/miyoo/miyooTheme.ts`；新主题优先通过私有 integration 扩展。原示例中的公开包名、版本和占位 token 不直接复制；独立建包须符合当前任务和私有交付约定。

命令使用根 `package.json` 的固定 pnpm 版本；当前为 `npx --yes pnpm@11.10.0`。验证与交付遵循开发说明，不自动发布或推送。
