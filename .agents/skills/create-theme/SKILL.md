---
name: create-theme
description: 在 MiYoo Design 中创建或调整主题、token、组件样式覆盖及主题构建；当用户要求新增主题或修改设计系统主题时使用。
---

# 创建或调整 MiYoo 主题

先读取根目录及目标目录的 `AGENTS.md`、`UPSTREAM.md`、`packages/miyoo-design/package.json` 和 `astryx.integration.mjs`。命令从仓库根目录执行，使用 `.nvmrc` 指定的 Node 和 `npx --yes pnpm@11.10.0`。

## 确定修改位置

- 调整现有微柚主题时，唯一 authoring 源是 `packages/miyoo-design/themes/miyoo/miyooTheme.ts`。保留用户已提供的显式参数，不从 Playground 的临时状态推断新设计决定。
- 新主题优先放进 `packages/miyoo-design/themes/<slug>/`，依照现有 integration 的发现规则和同名描述文件约定接入。读取相邻主题后确定实际导出，不自动创建公开的 `@astryxdesign/theme-*` 包。
- 只有任务明确要求独立主题包时才建立新包；沿用本仓库私有发布、公共 JS/types/CSS 和许可证约定，不把源码路径当作发布入口。

## 查询真实主题接口

先读取 `packages/cli/assets/theme.template.ts`。它是当前版本主题字段、token 和覆盖语法的参考；按其指引使用本地 CLI 获取相关文档：

```sh
npx --yes pnpm@11.10.0 astryx theme --help
npx --yes pnpm@11.10.0 astryx docs theme
```

同时查看现有 `miyooTheme.ts`，以及 `packages/themes/neutral/src/neutralTheme.ts` 和适用的兄弟主题。采用 `defineTheme`、继承和覆盖时，以当前类型及实现为准，不复制旧的占位 token 或虚构属性。浅色、深色和字体加载分别检查；构建生成的 CSS 不手工维护。

## 验证与交付

1. 运行 `npx --yes pnpm@11.10.0 --filter @zhoujieh/miyoo-design build`，由固定版本 CLI 生成主题 JS/CSS 和类型。首次开发先按 README 完成 `miyoo:build`。
2. 运行 `npx --yes pnpm@11.10.0 miyoo:check`，核对 integration、token 覆盖和半径级联。
3. 涉及网站发现或预览时执行 `npx --yes pnpm@11.10.0 miyoo:site:build`，不要同时运行 Next 开发服务；在浏览器中检查浅色、深色及关键组件状态。构建成功与视觉验收分别报告。
4. 仅在交付包需要时按 README 执行 `miyoo:pack`；不自动发布到 npm、同步产品或部署网站。

主题名和设计参数从当前对话获取；必要时询问不能推断的设计要求，不使用 Claude 的 `$ARGUMENTS` 占位符。
