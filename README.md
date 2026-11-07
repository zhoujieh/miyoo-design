# MiYoo Design（米由设计）

微柚相册的私有设计系统，基于 Astryx `v0.7.11` 二次开发。保留上游完整组件、Templates、主题编辑工具、CLI 和文档网站；自有主题、组件与模板逐步沉淀在 `packages/miyoo-design/`。

- 产品：[微柚相册](https://github.com/zhoujieh/miyoo-album)
- Agent 入口：[AGENTS.md](AGENTS.md)
- 上游基线与许可：[UPSTREAM.md](UPSTREAM.md)、[LICENSE](LICENSE)、[MIYOO-NOTICE.md](MIYOO-NOTICE.md)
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

默认本地入口为 `http://localhost:3000`。首次启动前需完成上面的 workspace build；网站会读取同一源码基线的组件、主题、模板和文档。MiYoo 网站脚本固定读取本仓库源码，避免正式构建切换到上游公开包快照而遗漏私有资产。当前没有自动部署或绑定生产域名。

## 在产品中使用

产品仓库已保存带版本的 MiYoo 联调包，克隆产品后可独立安装和运行，无需额外配置私有 registry 凭证。

修改共享资产时，在本仓库提升包版本并构建检查，再执行：

```sh
npx --yes pnpm@11.10.0 miyoo:pack
```

产物在 `artifacts/`。把新 tgz 交付到产品 `vendor/miyoo-design/`，同步产品依赖、lockfile 与来源记录，重新构建验收。该目录只存产物，自有源码仍在本仓库。

## 主题状态

当前 `miyoo` 主题继承 Astryx Neutral，用于接入验证。用户上传的分享链接解析为页面示例，未包含主题参数，因此品牌主题尚未确认。后续把主题工具导出的主题定义合入唯一源 `packages/miyoo-design/themes/miyoo/miyooTheme.ts`，再运行构建；产品和网站消费同一生成结果。

## 工作约定

直接提出自然语言需求即可，不要求迭代编号、Issue、PR 或完整设计文档。共享资产在设计库维护，真实业务在产品库维护。先复用、按需抽象，保留必要的可访问状态与交互反馈；代码验证和用户体验验收分别记录。

原 WEUX 项目保持现状。历史 Astryx 贡献流程位于 `docs/upstream/`，上游自动化配置存档在 `.github/upstream-workflows/`，不自动执行。上游原始介绍见 [README.astryx.md](docs/upstream/README.astryx.md)。
