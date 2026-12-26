# 官网视觉重构原型与 `/brand` 品牌资源中心规范（Stage 7 · Softfocus 柔焦色块与交互架构）

本目录沉淀 **Milestone 2 · 阶段 7（Issue #7）** 的官网视觉重构蓝图、可交互高保真离线原型，以及面向阶段 8（`apps/docsite/` 工程落地）的资产替换与动效实施清单。

## 一、交付物清单

- **可交互零依赖高保真视觉原型（对标 `rbp-softfocus-template` 交互动效与信息组织，双击离线查阅）**：[previews/website-visual-prototype.html](previews/website-visual-prototype.html)
  - **零生硬 1px 线框与反圆角切口（Notched Tonal Surfaces）**：采用 Warm Paper `#F7F3EE` / Tonal Muted `#ECE6DF`（深色 `#110E15` / `#1C1722`）纯色阶层叠，配合精确 SVG `clip-path` 反圆角内凹切口卡片（左下角数据胶囊切口、右下角进度条与 `45°` 旋转圆钮切口、右上角品牌定稿徽章切口）；
  - **Softfocus 标志性交互动效体系**：
    1. **满版大圆角流体柔焦 Hero + 右下叠层预览卡**：光标速度驱动流体光斑与 `-44.6°` 折射光带，双色阶标题逐字/逐词从 `blur(11px)` 柔焦升起定焦，右下角悬浮叠层卡片悬停微沉展开；
    2. **双色阶巨幅宣言 + 内嵌柔焦胶囊 + 4 列错落视差立柱（`#system`）**：偶数列下沉错位排布，支持鼠标 3D 微倾景深；
    3. **扇形堆叠可拖拽主题卡片组（`#themes`）**：搭配跟随光标的悬浮 `Drag` 胶囊指针与圆形翻页钮，真实展示 **米由相册（`miyooTheme` 明/暗）**、**MiYoo Canvas（`canvasTheme` 明/暗）**、**对内 5 阶灰阶 `MiyooAvatar`** 与 **母品牌 `Iris Balanced` 外壳** 共 6 张真实界面卡；
    4. **`270svh` 黏性滚动三步由虚入实聚焦舞台（`#workflow`）**：随页面滚动（或点击步骤），左侧未激活步骤自动柔化虚焦（`blur(1.15px)`），右侧切口预览台从 `blur(14px)` 逐步清晰定焦至 `0px`，同步驱动代码片段与右下切口进度条（`1..3 of 3`）；
    5. **`40px` 大圆角工作台原语横向拖拽轨道（`#tools`）**：展示 `@zhoujieh/miyoo-design` 真实导出的 `Segmented`、`PanelShell & PanelHeader`、`ToolCapsule`、`ListRow & SectionHeader` 与 `MiyooAvatar`；
    6. **三列巨型柔焦标题 + 多层指针视差拼贴（`#decoupling`）**：`Brand. / Product. / Motion.` 阐明母品牌识别、对内克制工具与对外 Blender 24fps 真 3D 精灵的边界；
    7. **切口式 `/brand` 品牌资源中心 + 旋转切口 FAQ + 满版收官舞台**：一站式收口阶段 1–6 定稿 C1 字标、10 组 WCAG 色盘一键复制、纯灰阶 AI 头像与 24fps 真 3D 贴纸，并内置 `Stage 8 工程清单` 弹窗与 `prefers-reduced-motion` 一键无障碍降级验证。
- **工程替换机器清单**：[asset-migration-manifest.json](asset-migration-manifest.json)
- **官网身份去 Meta 化与国际化规则**：[site-identity-rollout.md](site-identity-rollout.md)

## 二、基于 MiYoo Design 项目事实的信息模块映射

全部文案、数字与代码示例严格依据仓库真实事实（零虚构指标）：

| 官网模块（对标 Softfocus 节奏）           | 承载的 MiYoo Design 真实项目事实                                                                                                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 悬浮胶囊导航栏（Floating Glass Header）   | 中文独立展示 `米由设计` 横排标，英文独立切换 `MiYoó` 横排标（绝不混排），集成 Paper / Plum 明暗切换与快速接入入口                                                                                             |
| 01 · 满版流体柔焦 Hero + 右下叠层卡       | `@zhoujieh/miyoo-design v0.2.0`（Apache-2.0 · React 19），连接 **米由相册**（`miyooTheme`）与 **MiYoo Canvas**（`canvasTheme`）                                                                               |
| 02 · 品牌宣言 + 4 列错落立柱（`#system`） | `2` 套生产级自有主题、`110+` `@astryxdesign/core` 可主题化组件 + `8` 个解耦工作台原语、双轨品牌 VI、`astryx.integration.mjs` CLI / MCP 文档集成                                                               |
| 03 · 扇形拖拽卡片组（`#themes`）          | 清理原上游 6 套无关主题（`butter/gothic/matcha/neutral/stone/y2k`），聚焦 **米由相册**（`#3e481d / #f0f0e0` 及深色 `#c0cba9 / #12140e`）与 **MiYoo Canvas**（`#18181B / #F2F2F4` 及深色 `#F4F4F5 / #0E0E10`） |
| 04 · 黏性滚动三步聚焦（`#workflow`）      | `01` `defineTheme` + `astryx theme build` 静态编译 → `02` `MiYooProvider` 挂载 → `03` 工作台原语与 AI 文档协同交付                                                                                            |
| 05 · 原语横向拖拽轨道（`#tools`）         | 真实映射 `packages/miyoo-design/src/`：`Segmented`、`PanelShell`、`PanelHeader`、`PanelBody`、`PanelClose`、`ToolCapsule`、`ListRow`、`SectionHeader` + `MiyooAvatar`                                         |
| 06 · 三列视差拼贴（`#decoupling`）        | `Brand.`（C1 字标 + `+7%` 光学上提 + 鸢尾紫） vs `Product.`（业务主题零串色 + 纯灰阶无四肢头像） vs `Motion.`（对外 Blender Cycles 24fps 真 3D 精灵）                                                         |
| 07 · `/brand` 资源中心（`#brand`）        | 右上反圆角切口主卡（`0/255` 轮廓精度 SVG 下载）、`10 组` WCAG AA/AAA 色卡一键复制、5 款灰阶 AI 头像弹簧预览、24fps 真 3D WebP/GIF/GLB 与红线规范                                                              |
| 08 · 问答与切口联系卡（`#faq`）           | 阐明母品牌与业务产品解耦、保留 `@astryxdesign/*` 真实包名与 `/legal` 诚实致谢、内外插画双轨分流，以及 `AST-094` `prefers-reduced-motion` 合规机制                                                             |

## 三、阶段 8（`apps/docsite/`）工程落地边界

- 重构 `apps/docsite/src/themes/astryxTheme.ts` 与 `src/constants.ts`：替换为米由 Warm Paper / Obsidian Plum / Tonal Muted / Iris Balanced 色阶，清除全部 `astryxdesign` 社交账号链接，仅保留 GitHub `zhoujieh/miyoo-design` 与官方微信公众号二维码弹窗。
- 引入 `motion` 与 `lenis`，实现逐词柔焦显露、SVG 反圆角切口容器、扇形拖拽卡片组与三步滚动聚焦，确保通过 `check:motion-roles`（`AST-094`）及 `prefers-reduced-motion` 自动静态降级。
- 保留 `@astryxdesign/*` 真实包名、`LICENSE`、`LICENSE.astryx`、`UPSTREAM.md`、`MIYOO-NOTICE.md` 与 `/legal` 页面。
