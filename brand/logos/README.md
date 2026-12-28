# 标识与字标场景（`brand/logos/`）

本目录归档 **MiYoo｜米由** 母品牌及旗下全线产品（米由 设计系统 `MiYoo Design`、米由 设计 `MiYoo Canvas`、米由 相册 `MiYoo Album`、米由 妙记 `MiYoo Memo`、米由 工具箱 `MiYoo ToolHub`）的核心图形标识、分层母版、封闭容器光学上提图标套件，以及 v2.1 Google 双阶双色定制中英文品牌字标与全场景组合资产。

- **唯一生成源与强制基准**：详见 [TYPOGRAPHY-CONSTRUCTION-SPEC.md](TYPOGRAPHY-CONSTRUCTION-SPEC.md) 与 `scripts/generate-brand-wordmarks.swift`（锁定「思源黑体 CN `~560` / `Regular 400` 双阶双色 + 削平封闭框突脚并齐平「米」底基线 + `0.95×` 修身 `-22u`」与「`Plus Jakarta Sans Bold 700` / `Regular 400` 双阶双色 + `SG-02` 上下水平边平行四边形鸢尾紫声标」双轨规范）。

## 一、纯图形母版与封闭容器图标套件（阶段一 · Issue #1 · 已验收同步线上）

- `source/miyoo-mark.svg`：**已定稿原始图形标识基准**（保持原文件零改动）。
- `masters/`：**纯图形三层语义矢量母版套件**（`viewBox="0 0 227 223"`，轮廓最大 Alpha 偏差 `0/255`）：
  - `miyoo-mark-layered.svg`：3 层独立语义母版（`#layer-1-capsule-body` + `#layer-2-viewports` + `#layer-3-yoo-accent`）。
  - `miyoo-mark-plum.svg`（梅墨黑 `#302833`）、`miyoo-mark-reverse.svg`（纯白反白 `#FFFFFF`）、`miyoo-mark-mono-black.svg`（纯黑单色 `#000000`）。
- `containers/`：**封闭容器光学上提图标套件（默认 `+7%` 黄金光学上提档位）**
  - `app-icon/`：方形圆角与满铺直角应用图标（`18%` 安全边距，`+7%` 上提，含 `512 / 192 / 180` PNG 导出）。
  - `avatar/`：圆形社交头像（`20.5%` 安全边距，`+7%` 上提并左移 `0.8%` 避让圆弧顶角）。
  - `favicon/`：明暗自适应 `favicon-adaptive-mark.svg`、带底圆角徽章 `favicon-badge-lavender.svg`、`64 / 32 / 16` PNG 及多尺寸复合 `favicon.ico`。

## 二、定制中英文品牌字标与全生态组合套件（v2.1 Google 双阶双色定稿）

遵循「图形母版 100% 不动、字标零圆角零斜切、中英文严格独立成套」三大核心纪律：中文由 `scripts/generate-brand-wordmarks.swift` 基于 **思源黑体 CN** 生成（母品牌「米由」`Medium 500` 精确插值 `~560`、削平封闭框突脚并齐平「米」底基线 `miBottomY = -81.7u`、`0.95×` 修身、`-22u` 紧字距；后缀降阶 `Regular 400`、`#5E5368 / #B8AEBF / #000000`）；英文基于 **Plus Jakarta Sans** 生成（`MiYoo / MiYoó` 取 `Bold 700`、`i-Y -12u / Y-o -30u / o-o -24u`；仅 `MiYoó / MiYóo` 带 `SG-02` 上下水平边平行四边形鸢尾紫声标 `#764FD1 / #B091E2 / #000000`；全系产品后缀含 `ToolHub` 统一降阶 `Regular 400` 双色区隔）。每款均提供 `plum`、`reverse`、`mono-black` 3 色 SVG 及 `plum` 透明 PNG，完整覆盖 **`toolhub`（米由 工具箱 / MiYoo ToolHub）**：

### 1. 品牌与产品独立字标（`wordmarks/` · 共 13 款 × 3 色 = 39 个 SVG + 13 张透明 PNG，另保留历史对照 `wordmark-en-system-accented-plum.svg`）

适用于页面已有独立图形头像/背景符号、极窄顶栏、页脚署名、开源文档标题等纯文字识别触点：

- `wordmark-zh-short`（`米由`）、`wordmark-zh-system`（`米由 设计系统`）、`wordmark-zh-full`（`米由 设计`）、`wordmark-zh-album`（`米由 相册`）、`wordmark-zh-memo`（`米由 妙记`）、`wordmark-zh-toolhub`（`米由 工具箱`）
- `wordmark-en-studio`（`MiYoó` 鸢尾声标）、`wordmark-en-plain`（`MiYoo`）、`wordmark-en-system`（`MiYoo Design`）、`wordmark-en-canvas`（`MiYoo Canvas`）、`wordmark-en-album`（`MiYoo Album`）、`wordmark-en-memo`（`MiYoo Memo`）、`wordmark-en-toolhub`（`MiYoo ToolHub`）

### 2. 横向图文组合场景（`lockups-horizontal/` · 共 13 款 × 3 色 = 39 个 SVG + 13 张透明 PNG）

统一以图形总高 `59.4%` 位置（`cy = 132.5`）对齐右侧字标光学重心，中文与短英文锁定 `0.67H`，带后缀英文（含 `MiYoo ToolHub`）锁定 `0.64H`，图文净空 `0.26H`：

- 中文 6 款：`lockup-zh-compact`（母品牌 `米由`）、`lockup-zh-system`、`lockup-zh-horizontal`、`lockup-zh-album`、`lockup-zh-memo`、`lockup-zh-toolhub`
- 英文 7 款：`lockup-en-horizontal-accented`（母品牌 `MiYoó` 鸢尾声标）、`lockup-en-horizontal`（`MiYoo`）、`lockup-en-system`（`MiYoo Design`）、`lockup-en-canvas`、`lockup-en-album`、`lockup-en-memo`、`lockup-en-toolhub`（`MiYoo ToolHub`）

### 3. 纵向叠排与中轴陈列场景（`lockups-vertical/` · 共 3 款 × 3 色 = 9 个 SVG + 3 张透明 PNG）

统一以图形主体中轴对齐下方字标，上下净空严格 **`0.25H`（`55.60u`）**：

- `lockup-zh-vertical-{plum,reverse,mono-black}.svg`：**中文母品牌竖排（`上图形 + 下纯母品牌「米由」`）**。
- `lockup-en-vertical-accented-{plum,reverse,mono-black}.svg`：**英文带鸢尾声标竖排（`上图形 + 下 MiYóo`）**。
- `lockup-en-vertical-{plum,reverse,mono-black}.svg`：**英文极简竖排（`上图形 + 下 MiYoo`）**。

### 4. 下游产品背书、技术署名与外部联名场景（`endorsements/` · 共 16 个 v2.1 SVG）

服务于米由相册（`miyoo-album`）、米由设计（`miyoo-canvas`）等独立产品页脚署名及对外合作联名，全部由 `scripts/generate-brand-wordmarks.swift` 统一生成并带有 `data-miyoo-generator="v2.1"` 签名，最小高度 `22px`：

- `endorsement-zh-studio-{plum,reverse,mono-black}.svg`：**中文官方出品背书标（`图形 + 米由 · 出品`）**。
- `endorsement-zh-powered-{plum,reverse,mono-black}.svg`：**中文设计系统驱动背书标（`图形 + 米由设计系统 · 驱动`）**。
- `cobranding-lockup-guide-zh-{plum,reverse}.svg`：**中文外部联名并置比例标尺矢量图**（`主标 + 0.55H 净空 + 细竖线 + 0.55H 净空 + 合作方标识`，四周 `0.5H` 安全净空）。
- `endorsement-en-studio-{plum,reverse,mono-black}.svg`：**英文官方出品背书标（`Mark + Crafted by MiYoo`）**。
- `endorsement-en-powered-{plum,reverse,mono-black}.svg`：**英文设计系统驱动背书标（`Mark + Powered by MiYoo Design`）**。
- `cobranding-lockup-guide-en-{plum,reverse}.svg`：**英文外部联名并置比例标尺矢量图**（`Mark + MiYoo + 0.55H + divider + 0.55H + Partner Mark`，四周 `0.5H` 安全净空）。

## 三、永久沉淀可视化验收与规范看板（`previews/`）

- `previews/c1-typography-extension-spec.html`（及 `-sheet.png`）：**v1.2 中英文字标双层造字母尺、国标千分网格叠合与全生态 7 款组合暗底像素压测看板（正式定稿）**。
- `previews/brand-kinetic-identity-spec.html`（及 `-sheet.png`）：**Google Design 扁平几何动态识别系统离线交互舞台与 8 帧分镜看板（驱动官网 `/` 与 `/brand` 双坑位）**。
- `previews/container-optical-calibration.html`（及 `-sheet.png`）：阶段一封闭容器 `+7%` 光学上提离线自包含规范页。
- `previews/logotypes-and-lockups-spec.html`（及 `-sheet.png`）：阶段二初版中英文字标、`0.64H / 0.67H / 0.70H` 三档占比对照与 12 类基础场景组合规范页。
- `previews/c1-vs-c2-refinement.html`（及 `-sheet.png`）与 `previews/font-styles-comparison.html`（及 `-sheet.png`）：历史字体选型与深化拍板档案。
- `baseline/`：从 `apps/docsite/public/` 归档的旧版 `v0` 对比基线。
