# MiYoo Design · Git 分支治理、上游同步与里程碑协作规范

本文档定义 `zhoujieh/miyoo-design` 的远端分支管理规则、GitHub Milestones / Issues 任务流转方式，以及与上游 `meta/astryx` 同步时的物理防污染机制（配合根目录 [UPSTREAM.md](../UPSTREAM.md) 的 4 步升级守则执行）。

## 一、分支模型与生命周期（单主干轻量分支制）

1. **唯一常驻主分支：`main`**
   - 仓库仅保留 `main` 作为长期常驻分支；禁止向 `main` 强推（Force Push）或直接删除。
   - 合并至 `main` 前须通过 `.github/workflows/miyoo-check.yml`（`MiYoo foundation check`）校验。
   - 推送至 `main` 仅同步源码并运行 `.github/workflows/miyoo-check.yml` 校验，不自动触发线上部署；生产发布统一显式执行 `pnpm deploy:home` / `pnpm deploy:design` / `pnpm deploy:all`（详见 [部署与访问](部署与访问.md) 与 [deploy/README.md](../deploy/README.md)）。

2. **短生命周期任务分支命名规范（合入即删）**
   - `brand/<topic>`：品牌 VI 资产设计与规范落地（改动范围集中在 `brand/` 或经确认后同步至 `apps/docsite/public/`）。
   - `feat/<topic>`：设计系统自有包（`packages/miyoo-design/`）或设计网站（`apps/docsite/`）新增能力与视觉重构。
   - `fix/<topic>`：缺陷修复、门禁修复与样式校准。
   - `docs/<topic>`：开发规范、品牌文档与维护说明更新。
   - `upstream/astryx-v<x.y.z>`：**唯一允许接入上游 Astryx 版本升级的隔离分支**。

3. **合并与自动清理规则**
   - GitHub 仓库开启 **`Automatically delete head branches`**（PR 合并后自动删除远端源分支，本地定期执行 `git fetch --prune origin` 清理失效远端引用）。
   - 常规任务分支默认使用 **Squash and merge** 并关联对应 Issue 编号（如 `(#15)`），保持 `main` 提交历史线性清晰；`upstream/astryx-v<x.y.z>` 升级分支保留完整基线核验信息并合入后立即删除临时分支。

## 二、上游 Astryx 同步与防污染四条铁律

历史上建库导入时曾将上游数百个开发分支与标签带入 `origin`。为彻底杜绝上游开发分支再次污染本仓库，执行以下物理隔离规则：

1. **本地只读无通配符 `upstream` 远端配置**
   本地固定按以下方式维护 `upstream`，禁止设置 `+refs/heads/*:refs/remotes/upstream/*` 通配拉取，并将 `pushurl` 锁死为 `DISABLE`：

   ```sh
   git remote add upstream https://github.com/meta/astryx.git
   git remote set-url --push upstream DISABLE
   git config remote.upstream.tagOpt --no-tags
   git config --unset-all remote.upstream.fetch
   ```

   这样即便执行 `git fetch --all`，也不会将上游的数百个日常开发分支或标签拉入本地，更无法误推到 `upstream` 或转推至 `origin`。

2. **仅按明确发布的 Release Tag / 固定 SHA 单点抓取**
   - 日常开发不追随上游浮动 `main`。
   - 确需升级基线时，从干净 `main` 切出 `upstream/astryx-v<目标版本>`，仅显式抓取目标版本提交：
     ```sh
     git fetch --no-tags upstream refs/tags/v<目标版本>
     ```
   - 严格按 [UPSTREAM.md](../UPSTREAM.md) 比对 `<旧基线SHA>` 与 `<目标SHA>` 的树差异并做三方合并，绝不整目录覆盖。

3. **四区资产隔离消化边界**
   - **MiYoo 纯自有隔离区（上游升级零覆盖）**：`brand/`（全场景品牌资产）、`packages/miyoo-design/`（仅同步对齐 `peerDependencies` 版本）、`apps/docsite/src/lib/miyooBrand.ts` 及米由专属网站主题与 `/brand` 页面。
   - **上游文档与工作流归档区（只归档不激活）**：上游对根 `README.md`、`AGENTS.md`、`.github/workflows/` 的变更仅归档至 `docs/upstream/` 与 `.github/upstream-workflows/`，不覆盖本仓库入口及 `miyoo-check.yml`。
   - **必查下游工具补丁（每次升级复核）**：
     1. `internal/eslint-plugin-astryx/copyright-header.js` 与 `eslint.config.mjs` 中的 `Copyright (c) MiYoo.` 自有路径规则；
     2. `scripts/check-visual-workflow-owner.mjs` 对 `.github/upstream-workflows/ci.yml` 的归档识别。

4. **全门禁通过后更新基线锚点**
   依次通过 `pnpm miyoo:build`、`pnpm miyoo:check`、`pnpm check:repo` 与 `pnpm miyoo:site:build`，在同一分支内更新 `UPSTREAM.md` 的基线 Tag / Commit SHA / Tree SHA 后合入 `main`，并立即删除 `upstream/astryx-v<目标版本>` 分支。

## 三、任务节奏管理：GitHub Milestones + Issues

`brand/` 等资产目录内部**一律按应用场景归档**（`logos/`、`foundations/`、`product-illustrations/`、`ip-and-stickers/`、`posters-and-social/`、`website-visual/`），不使用阶段序号命名文件夹。阶段推进与验收统一在 GitHub Issues 与 Milestones 中管理：

- **Milestone 1：`Brand VI System v1.0`**（承接标识容器光学上提、中英文品牌字体重设计与组合占比、母品牌色板、对内平面标签微插画、对外立体胶囊 IP 与动态表情包、四类传播海报母版共 6 项独立 Issue）。
- **Milestone 2：`Website Visual Refactor v1.0`**（承接官网去 Meta 化视觉交互原型、`/brand` 品牌资源中心页与 `Motion + Lenis` 丝滑动效落地共 2 项独立 Issue）。
- 每项 Issue 对应一个独立 `brand/<topic>` 或 `feat/<topic>` 分支，单项视觉验收通过后合入 `main` 并关闭对应 Issue，再开启下一项。
