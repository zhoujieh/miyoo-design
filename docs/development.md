# MiYoo 开发与上游兼容

MiYoo 在固定 Astryx 版本上维护开源 integration（`packages/miyoo-design/`，Apache-2.0 许可；上游保留 MIT 许可）。上游技术协议、工具和测试仍随源码保留；日常自有资产的工作方式由根 `AGENTS.md` 和本文说明。上游版本与升级步骤见 [UPSTREAM.md](../UPSTREAM.md)。

## 开始开发

使用根 `.nvmrc` 指定的 Node 和 `package.json` 固定的包管理器；当前为 Node 24.22.1、pnpm 11.10.0。从仓库根目录执行：

```sh
npx --yes pnpm@11.10.0 install --frozen-lockfile
npx --yes pnpm@11.10.0 miyoo:build
npx --yes pnpm@11.10.0 miyoo:check
npx --yes pnpm@11.10.0 miyoo:site
```

`miyoo:site` 固定读取本仓库 workspace。开发服务和生产构建共用 `.next`，不要同时运行。生产构建用 `miyoo:site:build`；它保留完整的预览资产构建链。部署和访问配置见[部署与访问](部署与访问.md)。

## 修改与验证

| 修改范围                      | 开发要求                                                                           | 必要验证                                                                                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| MiYoo 组件、主题、模板        | 优先复用；写入 `packages/miyoo-design/`，由 integration 描述发现                   | 受影响测试、包构建、`miyoo:check`；主题检查浅/深色及状态                                                                                         |
| 新组件或行为变化              | 明确 API、默认值、加载/禁用/错误等适用状态、键盘与焦点行为；补必要测试和可运行示例 | 组件行为测试；交互/可访问性变化时运行对应浏览器检查，分别报告代码验证与视觉验收                                                                  |
| 文档发现、网站或预览          | 沿用 `.doc.mjs` 和 CLI；生成文件不手工维护                                         | 先 `DOCSITE_TARGET=canary npx --yes pnpm@11.10.0 --filter @astryxdesign/docsite generate`，再运行该包 `test` 和 `miyoo:site:build`，检查实际页面 |
| Core、CLI、构建工具、官方主题 | 先查适用的规格、架构和组件约定，沿用上游技术协议；记录补丁原因                     | 受影响的上游测试及构建；公共 API 变化检查类型/导出和消费者；按需运行原 lint、仓库检查与浏览器套件                                                |
| 上游版本升级                  | 固定目标版本和完整 SHA，核对 MiYoo 差异、迁移和许可                                | 全 workspace 构建、`miyoo:check`、原 `test` 与 `lint`、网站生成/测试/构建、产品消费者验收                                                        |

不能以跳过失败测试、删除功能或关闭校验来完成升级。无关的既有失败也要记录触发条件和影响，不能把零测试、跳过或未运行写为通过。普通自有资产任务不要求重建整套上游贡献审批流程；修改上游技术行为时仍须遵守相应技术约束。

## AI 技能与文档

- `.claude/commands/`、`.claude/skills/` 保留原 Astryx 内容，随上游对照更新。
- `.agents/skills/<name>/SKILL.md` 是 Codex 薄入口，读取原协议及本文，不复制或重写一套上游正文。Claude 也读取根 `AGENTS.md`，因此共用 MiYoo 的目录、验证和交付规则。
- Core 文档的 dense 覆盖与压缩完整性沿用原 `dense-compression-protocol.md`。MiYoo 新增资产必须有英文 `docs`，中文与 dense 覆盖可以按实际使用补齐；一旦提供翻译，就保留原协议的语义、数量和结构要求。两者的范围在此明确，不通过工具迁移改变上游规则。
- Codex 技能结构和本地引用可以检查；技能列表的自动发现需在加载该 checkout 的新会话确认，不把目录存在等同于发现已验证。

## 自动检查与交付

`.github/workflows/miyoo-check.yml` 在 `main` 推送、面向 `main` 的 PR 和手动操作时执行，只检查代码，不发布包。它构建 workspace、检查 MiYoo integration，先生成再运行完整网站测试，运行 Vitest 能关联到本次改动的 workspace 测试，再构建设计站并运行页脚的 Chromium 交互回归测试。仅文档等改动可能没有关联测试，此情况明确报告为无关联测试；不代表全量测试已运行。升级上游或改变测试发现、依赖、构建配置时，另外执行上表中的完整验证。

自动事件始终构建设计站；手动操作可以关闭网站构建。这个基础 CI 不代替上游完整的视觉、可访问性、性能和平台测试，也不会恢复归档的 npm 发布、翻译或定时任务。GitHub 分支保护在仓库设置中管理，国内云主机（`miyoo-cloud`）线上发布统一由维护者显式执行 `pnpm deploy:home` / `pnpm deploy:design` / `pnpm deploy:all`，工作流文件不自动触发部署。

Git 提交钩子继续执行 `lint-staged` 和完整 `check:repo`。其中视觉工作流归属检查在活动 `ci.yml` 缺席时读取明确的上游归档，核验保留协议；不会执行归档 CI，也不会接受缺失/无效 owner 或重复的活动视觉任务。

MiYoo 组件包通过 `miyoo:pack` 生成可分发的 `.tgz` 产物（`private: false`，Apache-2.0 许可），交付或发布时记录版本、来源提交和 SHA-256。设计站部署、共享包交付和产品发布分别验收和授权。未经任务授权不推送、部署或发布。
