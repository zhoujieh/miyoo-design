# MiYoo Design（米由设计）

本仓库是 `zhoujieh/miyoo-design`，公开开源维护（本仓库整体与 MiYoo 自有扩展包 `packages/miyoo-design/` 按 Apache-2.0 开源分发；所含上游 Astryx 及第三方来源内容保留其原有 MIT 等许可证与版权声明，见 `LICENSE.astryx` 及各子包声明）。基于 Astryx 已发布源码，保留其组件、CLI、Templates、主题工具和文档网站。产品仓库是 `zhoujieh/miyoo-album`（米由相册）及米由妙记、下游画布/工作台等项目；原 `zhoujieh/WEUX` 保持原状。全程中文，按自然语言需求直接推进，不要求迭代编号、Issue、PR、固定文档套件或独立验收会话。

## 从这里开始

- 检查工作区、已有改动、当前分支与远端；只处理本任务的文件，保护其他会话成果。
- 读取 `UPSTREAM.md`、本次涉及包的 manifest/描述文件；需要查组件或模板时使用本工作区固定版本的 CLI，不凭记忆编造 API。
- 自有资产写入 `packages/miyoo-design/`；网站在 `apps/docsite/`。产品接口、账号和业务跳转留在产品仓库。
- 优先复用已有 MiYoo 资产，再用 Astryx，再组合；确认复用价值后新增通用组件。不要为每个业务页面提前设计一套组件体系。

## 项目技能

Codex 项目技能位于 `.agents/skills/<name>/SKILL.md`，包含 `name` 与 `description` 元数据，按任务需要读取：

- `create-component`：创建或扩展 MiYoo 共享组件。
- `create-theme`：创建或调整主题、token 和样式覆盖。
- `writing-component-docs`：编写组件描述文件、示例与翻译。
- `dense-compression-protocol`：按请求压缩组件文案为 `docsDense`。

Codex 技能引用原 Claude 协议，原文随上游保留；MiYoo 的范围和验证规则见 [开发说明](docs/development.md)。新增技能可能需要新建会话才能出现在技能列表中。

## 资产与版本

- `packages/core`、`packages/cli` 和上游主题等保留上游实现。先用 integration 扩展主题/组件/模板/文档；确需改 Core 时明确记录补丁，并让网站和产品消费同一派生版本。
- 每个主题只有一个 authoring 源（如 `packages/miyoo-design/themes/miyoo/miyooTheme.ts`、`packages/miyoo-design/themes/canvas/canvasTheme.ts`）。生成的 JS/CSS 由脚本产出；网站和 `MiYooProvider` 消费同一构建主题。
- 米由相册主题已接入用户提供的 `miyoo-theme.ts`。保留其显式参数，未覆盖的基础值继承 Neutral；后续修改继续维护唯一主题源，不从 Playground 选择状态推断新的设计决定。
- 可发现资产使用 Astryx 规定的同名 `.doc.mjs` 和对应类型；manifest 定位目录，不另建一份手工资产目录。
- 主题、公共组件和模板要包含适用说明及必要状态。模板复制进产品后由产品维护；共享组件依赖通过包版本升级生效。
- 包必须带公共 JS/types/CSS，消费者不得引用本机路径或 workspace 内部文件。React/ReactDOM 由消费者提供，限定 React 19，避免重复运行时。
- 产品使用带版本的构建包并记录 source commit 和 SHA-256。自有源码只在这里维护；产品 vendor 中的 tgz 是交付产物。
- `packages/miyoo-design` 采用 Apache-2.0 许可开源（`private: false`），支持公开发布或通过带版本的 `.tgz` 交付；不把任何 token 写入仓库。
- 保留上游 MIT LICENSE、版权和第三方许可。MiYoo 新增内容的范围见 `MIYOO-NOTICE.md`。

## 简洁的工作与验证

1. 核对需求和实际资产，确定共享影响范围。
2. 修改自有资产；涉及网站发现/预览时同步接入。
3. 按 [开发说明](docs/development.md) 运行受影响测试、包构建和 `integration check --strict`；新组件覆盖适用状态、键盘和焦点并提供可运行示例。公共入口或打包变化时验证外部消费者。网站变化先生成数据，再运行网站测试与构建。
4. 汇报改动、必要验证和未验证项。产品视觉与交互由用户验收，构建成功不代替验收。

上游完整贡献流程保留在 `docs/upstream/AGENTS.astryx.md` 供追溯，不作为 MiYoo 的每次迭代门槛。修改底层组件时按实际影响读取它的技术规格与测试，避免机械全量检查。新增流程只有在解决可复现问题时才沉淀。

## Git、网站与协作

- `origin` 是 MiYoo 维护仓库；`upstream` 是只读 Astryx。禁止向上游推送。
- 复用匹配分支；需隔离时使用清楚的主题名，不要求编号。Git 写操作串行，不强推或覆盖其他成果。按当前授权提交/同步，PR 按需。
- 上游自动发布、外部服务和定时工作流已移到 `.github/upstream-workflows/`，不自动执行；MiYoo 基础 CI 在主分支推送、PR 和手动操作时检查构建与测试，不发布包。
- 门户（`miyoox.com` / `miyoox.com/brand`）与米由设计系统文档站（`design.miyoox.com`）统一部署在国内自管云主机 `miyoo-cloud`（`43.138.152.12` · Caddy 自动 HTTPS + `systemd` + `/srv/`）。向 `main` 推送仅同步源码并触发 `.github/workflows/miyoo-check.yml` 校验，绝不自动部署线上；仅在用户明确要求发布时显式执行 `pnpm deploy:home`、`pnpm deploy:design` 或 `pnpm deploy:all`。严守双备案红线（两站页脚必须保留 `湘ICP备2026024787号-2`、`湘公网安备43072602000277号` 与警徽图标 `mps-beian.png`）与环回端口隔离红线（`miyoo-docsite.service` 仅监听 `127.0.0.1:3100`，严禁直出公网）。不误操作旧 WEUX 或产品站点。
- 文档站使用 `miyoo:site` / `miyoo:site:build` 固定读取本仓库 workspace 资产，不切到上游 `latest` 公开包快照。域名分流、发布命令、验收清单与应急回滚见 `docs/部署与访问.md` 与 `deploy/README.md`。设计站发布与产品组件包升级、产品发布分别执行。
- 子代理默认 Luna（`gpt-6-luna`），显式推理等级、任务自包含、按文件职责分工；主代理复核后统一同步。
- Issue 与看板约定（仅在使用 Issue/里程碑时遵守，不强制日常小改建单）：沿用 MiYoo 统一 9 个全中文标签（`需求`/`缺陷`、`已排期`、`待开发`/`开发中`/`评审中`/`待验收`、`高优先`/`阻塞`）；挂入 Milestone 同步加 `已排期`、移出版本同步摘掉，正常关单保留作记录。
- 对应看板：GitHub Project #2「MiYoo Design」（`PVT_kwHOALfIWM4BwuPW`，Status 字段 `PVTSSF_lAHOALfIWM4BwuPWzhupZE0`：`待定池=2c6dac9b`、`待开发=257e8f4d`、`开发中=e64d7ad4`、`评审中=5c074457`、`待验收=f91ad870`、`已完成=9380835a`）。
- 切换状态时同步更新互斥标签、看板列与 Orca 工作区状态（`开发中`/`in-progress`、`评审中`/`in-review`、`待验收`/`in-review --unread`、`已完成`/`completed`）。
- **分支与提交规范（MiYoo 全线统一）**：唯一常驻主干 `main`（禁强推）；任务切短分支（`version/v<x.y.z>`、`hotfix/v<x.y.z>`、`feat|fix|refactor|brand|docs/<topic>`，上游升级专用 `upstream/astryx-v<x.y.z>`）且合入即删，编码 Worker 严禁直推 `main`；提交格式 `<type>(<scope>): <中文简述> (Refs #<n>)`（`type` 限于 `feat/fix/perf/refactor/style/docs/test/chore`，过程提交禁写 `Closes/Fixes #n`）。
