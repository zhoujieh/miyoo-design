---
name: create-component
description: 为 MiYoo Design 创建或扩展共享 React 组件、公开入口和展示文档；当用户要求新增设计系统组件时使用。
---

# 创建 MiYoo 组件

先读取仓库根目录和目标目录的 `AGENTS.md`、`UPSTREAM.md`，并检查已有改动。所有命令从仓库根目录执行，使用 Node `.nvmrc` 和 `npx --yes pnpm@11.10.0`。

1. 从用户请求确定组件名、用途、状态和交互。先查看 `packages/miyoo-design/` 和同类 Astryx 组件；通过本工作区 CLI 查询真实 API：`npx --yes pnpm@11.10.0 astryx component Button`。按需替换组件名，不凭记忆添加属性。
2. 自有组件默认放在 `packages/miyoo-design/src/`。读取该包 `package.json`、`astryx.integration.mjs` 和现有组件，沿用其目录、导出和文档发现约定。只有任务明确需要底层补丁时才调整 `packages/core`，并记录影响；不要默认新建上游包。
3. 创建组件、必要的状态或交互测试、同名 `.doc.mjs` 描述文件及公开导出。类型以 `@astryxdesign/cli/authoring` 为准，编写文档时使用相邻的 `writing-component-docs` 技能。
4. 需要示例或 showcase 时，检查 integration 中实际配置的模板目录。上游参考模板位于 `packages/cli/assets/templates/blocks/components/`。遵循同类描述文件中的 `isShowcase`、`componentsUsed` 等字段；不要使用旧的 `packages/cli/templates/` 路径或另建手工注册表。
5. 优先组合既有组件，使用现有 token、可访问语义、键盘和焦点模式。悬停样式考虑 `@media (hover: hover)`；对外组件设置清晰的 `displayName`，主题目标遵循同类组件约定。
6. 验证受影响测试、`npx --yes pnpm@11.10.0 --filter @zhoujieh/miyoo-design build` 和 `npx --yes pnpm@11.10.0 miyoo:check`。首次开发先按 README 完成 `miyoo:build`。涉及网站生成或资产发现时，再执行 `miyoo:site:build`，且不要与开发服务同时运行。
7. 汇报实现、验证和未验证项。公共包交付时按 README 打包；不要自动发布、推送或修改产品仓库。

本技能的组件名和需求来自当前对话；不使用 Claude 的 `$ARGUMENTS` 占位符。上游生命周期文档仅作按需参考，不额外引入 Issue、PR 或固定文档门槛。
