# MiYoo Design（米由设计）

MiYoo 开源设计系统，基于 Astryx `v0.7.28` 维护。保留上游完整组件、Templates、主题编辑工具、CLI 和文档网站；本仓库整体与自有扩展包 `packages/miyoo-design/` 按 Apache-2.0 开源分发（见 `LICENSE`），所含上游 Astryx 内容保留其原有 MIT 许可与版权声明（见 `LICENSE.astryx` 及各子包声明）。

- 产品：[米由相册](https://github.com/zhoujieh/miyoo-album)
- Agent 入口：[AGENTS.md](AGENTS.md)
- 品牌定位与视觉资产库：[brand/README.md](brand/README.md)
- 上游基线与许可：[UPSTREAM.md](UPSTREAM.md)、[LICENSE](LICENSE)、[LICENSE.astryx](LICENSE.astryx)、[MIYOO-NOTICE.md](MIYOO-NOTICE.md)
- 自有包：[packages/miyoo-design](packages/miyoo-design)
- 网站源码：[apps/docsite](apps/docsite)

## 开始开发

使用 Node 24，在仓库根目录执行：

```sh
npx --yes pnpm@11.10.0 install --frozen-lockfile
npx --yes pnpm@11.10.0 miyoo:build
npx --yes pnpm@11.10.0 miyoo:check
```

启动独立设计网站：

```sh
npx --yes pnpm@11.10.0 miyoo:site
```

默认本地入口为 `http://localhost:3000`。首次启动前需完成上面的 workspace build；网站会读取同一源码基线的组件、主题、模板和文档。MiYoo 网站脚本固定读取本仓库源码，避免正式构建切换到上游公开包快照而遗漏自有资产。推送代码仅同步仓库与执行 CI 检查，线上双站（`miyoox.com` 与 `design.miyoox.com`）统一通过国内云主机 `miyoo-cloud` 显式执行 `pnpm deploy:home` / `pnpm deploy:design` / `pnpm deploy:all` 发布，详见 [部署与访问](docs/部署与访问.md) 与 [deploy/README.md](deploy/README.md)。

开发验证、CI 范围和 AI 技能约定见 [开发说明](docs/development.md)；分支治理与里程碑规则见 [Git 分支与上游治理规范](docs/git-and-upstream-governance.md)；跟进 Astryx 版本见 [上游更新步骤](UPSTREAM.md#更新步骤)。

## 在产品中使用

下游项目可通过 npm 或带版本的 `.tgz` 包引入 `@zhoujieh/miyoo-design`，并与固定精确版本的 `@astryxdesign/core`、`@astryxdesign/cli`、`@astryxdesign/theme-neutral` 配套使用。

修改共享资产时，在本仓库提升包版本并构建检查，再执行：

```sh
npx --yes pnpm@11.10.0 miyoo:pack
```

产物在 `artifacts/`。可通过发布或将新 `.tgz` 交付到下游项目，同步依赖、lockfile 与来源记录，重新构建验收。自有源码统一在本仓库维护。

## 主题状态

- `miyoo`（默认）：延续用户提供的 `miyoo-theme.ts` 作为米由相册品牌主题。浅色、深色、字体、阴影、动效与组件覆盖均保留导出值；未覆盖的基础参数继承 Astryx Neutral。唯一源为 `packages/miyoo-design/themes/miyoo/miyooTheme.ts`。
- `canvas`：面向 MiYoo 画布工作台的紧凑双主题，继承 Astryx Neutral 并配置画布浅/深核心语义色、语义圆角与紧凑容器内边距。唯一源为 `packages/miyoo-design/themes/canvas/canvasTheme.ts`。

JS/CSS 由同版本 CLI 构建。产品通过 `MiYooProvider` 应用主题（默认使用 `miyooTheme`，支持通过 `theme` prop 传入 `canvasTheme` 等主题），默认跟随系统，也支持显式浅色或深色。主题包可供设计网站引用；网站自身的界面主题配置独立维护。

`@zhoujieh/miyoo-design` 采用 Apache-2.0 许可开源，保留圆角级联修复：保留语义 radius token，由 Core 控制组合组件边缘及条件圆角。构建和自动检查不代替产品视觉验收。

## 工作约定

直接提出自然语言需求即可，不要求迭代编号、Issue、PR 或完整设计文档。共享资产在设计库维护，真实业务在产品库维护。先复用、按需抽象，保留必要的可访问状态与交互反馈；代码验证和用户体验验收分别记录。

原 WEUX 项目保持现状。历史 Astryx 贡献流程位于 `docs/upstream/`，上游自动化配置存档在 `.github/upstream-workflows/`，不自动执行。上游原始介绍见 [README.astryx.md](docs/upstream/README.astryx.md)。
