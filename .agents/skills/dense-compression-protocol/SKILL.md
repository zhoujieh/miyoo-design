---
name: dense-compression-protocol
description: 为组件编写或维护 docsDense 压缩文案时使用，保留原协议的完整性与语义约束。
---

# dense-compression-protocol

读取根目录及目标目录的 `AGENTS.md`，再读取[MiYoo 开发说明](../../../docs/development.md)。以下路径以仓库根目录为基准。

本技能是 Codex 入口。执行前读取[原 Astryx 协议](../../../.claude/skills/dense-compression-protocol.md)；该文件保留原文，未来随上游更新，不在此复制一份。

逐项保留原协议的数量、条件、约束、跨组件引用、必需标记及子组件要求。Core 的覆盖要求仍按原协议执行；不要把本次任务扩大为无关组件的批量翻译。

命令使用根 `package.json` 的固定 pnpm 版本；当前为 `npx --yes pnpm@11.10.0`。验证与交付遵循开发说明，不自动发布或推送。
