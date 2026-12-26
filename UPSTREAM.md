# Astryx 来源与维护边界

- 来源：https://github.com/meta/astryx
- 当前基线：`v0.7.28`
- 固定提交：`c657c3c67b5361fa3ab3b28b1fbdf794c6911fc6`
- 基线 tree：`a78be1ce2853e697128ea4cf25ebba10e209265c`
- Core / CLI / 官方主题版本：`0.7.28`
- 上一基线记录：`v0.7.11`（commit `df8a86a3ae9d0b2d6337c5cf3369488a6f5ac838`，tree `128ab42f1943d5372d02b6fa0f192eddaed8f34c`）
- 引入方式：独立仓库导入并保留上游历史；公开开源维护（本仓库整体与 MiYoo 自有扩展包 `packages/miyoo-design/` 按 Apache-2.0 开源分发，所含上游 Astryx 内容保留原 MIT 许可）。MiYoo 源码始终固定到已发布基线，不自动追随浮动 `main`。
- 仓库根目录 `LICENSE` 为 Apache-2.0；上游 Astryx 原 MIT 许可证完整保留在根目录 `LICENSE.astryx` 及各上游子包声明中；原入门和 Agent 指引存档在 `docs/upstream/`。

## 修改归属

MiYoo 自有资产位于 `packages/miyoo-design/`；网站品牌与自有资产发现位于 `apps/docsite/`；本仓库入口文档和 MiYoo 工具属于项目配置。Core/CLI 的运行实现保持发布基线，不做包壳重命名转发，也不修改 `.astryx-*` 类名。中文文档覆盖、自有 integration、品牌与部署适配是下游差异；更新时单独核对，不将其误认为上游修改。

若修改 Core，必须分配可区分的派生版本并让产品消费该构建，不能让网站使用本地补丁而产品仍使用同版本号的官方包。

## 许可与外部服务

本仓库整体与 `packages/miyoo-design/` 按 Apache-2.0 许可开源分发（见根 `LICENSE`、`packages/miyoo-design/LICENSE` 与 `MIYOO-NOTICE.md`）。上游 MIT 来源内容继续按原许可使用，完整保留版权与许可文本（见 `LICENSE.astryx` 及各上游子包 `package.json`）。字体、图标及示例素材遵循各自许可。上游工作流与第三方云平台配置存档在 `.github/upstream-workflows/`，不自动成为 MiYoo 配置；当前门户（`miyoox.com`）与米由设计系统文档站（`design.miyoox.com`）完全部署在国内自管云主机（`miyoo-cloud` · Caddy + `systemd` + `/srv/`），默认不启用上游第三方统计分析服务。

## 下游工具补丁

- `internal/eslint-plugin-astryx/copyright-header.js`：增加可选的版权声明配置，默认仍严格检查 Meta 原声明。`eslint.config.mjs`（上游于 `v0.7.28` 由 `eslint.config.js` 重命名）仅对明确的 MiYoo 自有路径选择 `Copyright (c) MiYoo.`；不关闭版权检查、不改写上游署名。原默认行为和可配置行为都有测试。升级至 `v0.7.28` 时已核对上游尚无等价能力，继续保留。
- `scripts/check-visual-workflow-owner.mjs`：在活动 `ci.yml` 不存在时，核验 `.github/upstream-workflows/ci.yml` 中保留的 canonical visual owner，适配 MiYoo 的上游 CI 归档方式；不启用归档工作流。活动 CI 优先，缺失/无效的 owner 和活动目录中的重复视觉任务仍失败，并有对应回归测试。升级至 `v0.7.28` 时已核对上游尚无等价能力，继续保留。

## 4 步升级守则

面向对象为公开开源扩展架构；所有升级操作在干净的独立更新分支中进行，不直接修改 `main` 也不拉取未知浮动快照。

### 第 1 步：日常锁死精确基线

日常开发与发布不追随上游浮动 `main` 或在线 canary。本仓库 `packages/miyoo-design/package.json` 的 `peerDependencies` 以及下游画布、业务项目均同步锁定精确基础包版本（如 `@astryxdesign/core` 与 `@astryxdesign/theme-neutral` 精确锁死 `0.7.28`）。

### 第 2 步：独立分支按 Tag 试升

仅在确需上游新能力或修复时单开分支，显式 fetch 旧基线与目标 Tag 对应提交并核验精确 commit SHA 与 tree SHA：

```sh
git fetch --no-tags https://github.com/meta/astryx.git c657c3c67b5361fa3ab3b28b1fbdf794c6911fc6 <目标SHA>
git show -s --format='%H %T %s' c657c3c67b5361fa3ab3b28b1fbdf794c6911fc6
git show -s --format='%H %T %s' <目标SHA>
```

当前基线 tree 应为 `a78be1ce2853e697128ea4cf25ebba10e209265c`。本仓库以内容快照引入发布版本，发布提交不是当前 HEAD 的祖先；查看下游差异用 `git diff <旧基线SHA> HEAD`，查看版本变化用 `git diff <旧基线SHA> <目标SHA>`（不要用三点 diff 代替版本比较，也不要为了满足 ancestry 检查而重置或强推）。

先审阅版本变化，再基于旧/新基线做三方应用，冲突时保留双方意图，绝不整目录覆盖下游源码：

| 范围                                                             | 更新方式                                                                                                                                                    |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core、CLI、构建工具、官方主题、依赖和锁文件                      | 接入目标版本配套变更，检查 API、浏览器兼容性和 codemod，不只改版本号                                                                                        |
| `AGENTS.md`、`README.md`、`.github/workflows/`                   | 同步存档到 `docs/upstream/` 与 `.github/upstream-workflows/`；保留 MiYoo 入口和 `.github/workflows/miyoo-check.yml`，**绝不启用**上游发布、翻译或定时自动化 |
| `.claude/commands/`、`.claude/skills/`                           | 合并原协议的新内容，复核 Codex 薄入口指向；不要把 MiYoo 策略写回原协议                                                                                      |
| `packages/miyoo-design/`、中文文档、网站品牌/主题发现/受保护预览 | 保留扩展与自有资产，对齐 peer 版本，用目标版本公开接口适配；检查包入口、中文内容、多主题和预览仍可发现                                                      |

### 第 3 步：仓内全量校验与兼容消化

依照目标 `.nvmrc` 和 `packageManager` 准备工具并刷新 `pnpm-lock.yaml`，再跑通完整升级校验：

1. 全 workspace 构建与扩展包构建（`pnpm miyoo:build`）；
2. 严格校验（`pnpm miyoo:check`，含 `check-miyoo-theme-radius.mjs` 与 `astryx integration check --strict`）；
3. 仓库级检查（`pnpm check:repo`）与受影响的 Vitest 单测；
4. 设计站生成、测试与构建（`DOCSITE_TARGET=canary pnpm --filter @astryxdesign/docsite generate`、docsite `test`、`pnpm miyoo:site:build`）；
5. CLI `upgrade` codemod 核验（仅在明确指向干净消费者目录时按目标 CLI 文档运行，不在设计库里盲目执行消费者迁移）。

测试失败先定位修复，不通过降低断言、跳过校验或关闭访问保护来完成升级。

### 第 4 步：发布新版扩展包，下游自愿按节奏升级

1. 执行 `pnpm miyoo:pack` 生成 `.tgz` 产物（或按授权发布至 registry），并在隔离临时目录配合同版本 Core / CLI 实测主题与文档发现；记录包版本、来源提交和 SHA-256。
2. 在同一变更中更新本文的当前基线 tag、固定提交、基线 tree、上一基线记录、旧基线核验命令示例及下游补丁核对记录。
3. 下游各项目（画布工作台、米由相册、米由妙记等）按自身版本节奏自愿升级，互不强绑；设计站发布与扩展包升级分别验收。

日常验证和自动 CI 的覆盖范围见 [开发说明](docs/development.md)。配置或流程调整本身不自动推送、发布包或触发产品升级。
