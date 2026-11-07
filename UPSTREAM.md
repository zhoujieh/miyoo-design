# Astryx 来源与维护边界

- 来源：https://github.com/meta/astryx
- 基线：`v0.7.11`
- 固定提交：`df8a86a3ae9d0b2d6337c5cf3369488a6f5ac838`
- 基线 tree：`128ab42f1943d5372d02b6fa0f192eddaed8f34c`
- Core / CLI / 官方主题版本：`0.7.11`
- 引入方式：GitHub 独立 Private 仓库导入，保留上游历史；MiYoo 初始源码固定到上述已发布基线，不自动追随 main。
- 上游许可证保留在根 `LICENSE`；原入门和 Agent 指引保留在 `docs/upstream/`。

## 修改归属

MiYoo 自有资产位于 `packages/miyoo-design/`；网站品牌与自有资产发现位于 `apps/docsite/`；本仓库入口文档和 MiYoo 工具属于项目配置。Core/CLI 的运行实现保持发布基线。

后续更新时，从只读 upstream 获取明确版本，检查 API/主题/浏览器支持变化，整合并重建 MiYoo 包及网站，验证产品使用方，再升级产品包和来源记录。不要用无版本的 main 自动覆盖本地修改。

若修改 Core，必须分配可区分的派生版本并让产品消费该构建，不能让网站使用本地补丁而产品仍使用同版本号的官方包。

## 许可与外部服务

MIT 来源内容继续按原许可使用；保留版权与许可文本。字体、图标及示例素材遵循各自许可。上游工作流存档在 `.github/upstream-workflows/`，原发布/外部服务配置不自动成为 MiYoo 配置。当前网站默认不启用上游 Vercel 访问分析。
