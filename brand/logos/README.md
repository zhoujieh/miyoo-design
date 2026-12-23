# 标识与字标场景（`brand/logos/`）

本目录归档 **MiYoo｜米由设计** 的核心图形标识、分层母版、封闭容器光学上提图标套件，以及定制中英文品牌字标与全场景组合资产。

## 一、纯图形母版与封闭容器图标套件（阶段一 · Issue #1 · 已验收同步线上）

- `source/miyoo-mark.svg`：**已定稿原始图形标识基准**（保持原文件零改动）。
- `masters/`：**纯图形三层语义矢量母版套件**（`viewBox="0 0 227 223"`，轮廓最大 Alpha 偏差 `0/255`）：
  - `miyoo-mark-layered.svg`：3 层独立语义母版（`#layer-1-capsule-body` + `#layer-2-viewports` + `#layer-3-yoo-accent`）。
  - `miyoo-mark-plum.svg`（梅墨黑 `#302833`）、`miyoo-mark-reverse.svg`（纯白反白 `#FFFFFF`）、`miyoo-mark-mono-black.svg`（纯黑单色 `#000000`）。
- `containers/`：**封闭容器光学上提图标套件（默认 `+7%` 黄金光学上提档位）**
  - `app-icon/`：方形圆角与满铺直角应用图标（`18%` 安全边距，`+7%` 上提，含 `512 / 192 / 180` PNG 导出）。
  - `avatar/`：圆形社交头像（`20.5%` 安全边距，`+7%` 上提并左移 `0.8%` 避让圆弧顶角）。
  - `favicon/`：明暗自适应 `favicon-adaptive-mark.svg`、带底圆角徽章 `favicon-badge-lavender.svg`、`64 / 32 / 16` PNG 及多尺寸复合 `favicon.ico`。

## 二、定制中英文品牌字标与全场景组合套件（阶段二 · Issue #2）

遵循「图形略圆润、文字专业利落」与「中英文严格独立成套、不锁死混排」两大核心原则：中文品牌字标沿用定制 **C1 雕版骨力人文体（`1:1.80` 稳健横竖比 · 全笔画微喇收腰 · `8°` 雕版微顿折肩）**；英文品牌字标全面定稿为开源 **`Plus Jakarta Sans Bold (700)`**（SIL OFL 1.1，`letter-spacing: -0.05em` 收紧，几何平顶 `M`、方形点 `i`、宽张 `Y`、几何圆 `o` 与锐利斜切重音 `ó`）。全套中英文字标均以 **100% 纯矢量 `<path>` 轮廓**交付（零外部字体依赖、零位图嵌入、支持 Figma / Illustrator `Cmd+Y` 节点级无损编辑；每款均提供梅墨黑 `plum` `#302833`、纯白反白 `reverse` `#FFFFFF`、纯黑单色 `mono-black` `#000000` 三种标准色 SVG 及高清透明 PNG）：

### 1. 品牌字体独立场景（`wordmarks/` · 共 5 类 / 16 个 SVG + 5 张透明 PNG）

适用于页面已有独立图形头像/背景符号、不便重复出现图形标，或极窄顶栏、长文署名、页脚版权、开源文档标题等纯文字识别触点：

- `wordmark-zh-full-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**中文全称独立字标（`米由设计`）**。`1:1.80` 摩登人文宋黑骨架，微喇收腰梁柱与 `8°` 雕版顿肩，由字带落地双柱脚，全字集经 de Casteljau 解析分割合并为零交叉单轮廓；最小使用高度 `16px`。
- `wordmark-zh-short-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**中文简称独立字标（`米由`）**。移动端极窄顶栏、角标印章与紧凑标签；最小使用高度 `14px`。
- `wordmark-en-studio-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**英文视觉独立主字标（`MiYoó`）**。采用 `Plus Jakarta Sans Bold (700)` + `-0.05em` 字距收紧转纯矢量 `<path>`，保留原生锐利斜切重音 `ó` 与几何平顶 `M`；最小使用高度 `15px`。
- `wordmark-en-plain-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**英文无声标极简独立字标（`MiYoo`）**。`Plus Jakarta Sans Bold (700)` 纯矢量轮廓，适用于小于 `15px` 极小铭牌与技术文档页眉；最小使用高度 `13px`。
- `wordmark-en-system-{plum,reverse,mono-black}.svg`（+ `-plum.png` 及对照款 `wordmark-en-system-accented-plum.svg`）：**设计系统英文全称独立字标（`MiYoo Design` / `MiYoó Design`）**。全套采用 `Plus Jakarta Sans Bold (700)` 统一轮廓化交付；最小使用高度 `15px`。

### 2. 横向图文组合场景（`lockups-horizontal/` · 共 5 款 × 3 色 = 15 个 SVG + 5 张透明 PNG）

统一以图形总高 `59.4%` 位置（`227×223` 坐标系下 **`cy = 132.5`**，较初版 `146.4` 上提 `+6.2%H` 消除右侧下坠感）对齐右侧字标中宫重心，默认锁定 **`0.67H`** 黄金字高占比（设计系统长后缀款收敛至 `0.64H`），图文净空 `0.26H–0.27H`：

- `lockup-zh-horizontal-{plum,reverse,mono-black}.svg`：**中文标准横排主组合（`图形 + 米由设计`）**，最小高度 `24px`（官网导航栏标准高度 `28px`）。
- `lockup-en-horizontal-accented-{plum,reverse,mono-black}.svg`：**英文标准横排最终主组合（`图形 + MiYoó`）**，双右上短撇形成首尾呼应的独特品牌韵律，最小高度 `22px`。
- `lockup-en-horizontal-{plum,reverse,mono-black}.svg`：**英文横排去双撇备用款（`图形 + MiYoo`）**，极小尺寸或需单声源极致克制时选用，最小高度 `20px`。
- `lockup-zh-compact-{plum,reverse,mono-black}.svg`：**中文紧凑简称横排（`图形 + 米由`）**，移动端窄顶栏、折叠侧边栏左上角，最小高度 `20px`。
- `lockup-en-system-{plum,reverse,mono-black}.svg`：**设计系统英文全称横排（`图形 + MiYoo Design`）**，开源设计系统官网 Hero、GitHub Social Preview、文档封面，最小高度 `22px`。

### 3. 纵向叠排与中轴陈列场景（`lockups-vertical/` · 共 3 款 × 3 色 = 9 个 SVG + 3 张透明 PNG）

统一以图形**胶囊主体水平视觉中心**（`cx = 113.41`，修正右上悬浮短撇悬挑带来的几何外框偏移）严格对齐下方字标中轴线，字高 `0.54H–0.56H`，上下间距 `0.24H–0.28H`，最小总高 `44px`：

- `lockup-zh-vertical-{plum,reverse,mono-black}.svg`：**中文标准竖排组合（`上图形 + 下米由设计`）**。
- `lockup-en-vertical-{plum,reverse,mono-black}.svg`：**英文去双撇竖排组合（`上图形 + 下 MiYoo`）**。
- `lockup-en-vertical-accented-{plum,reverse,mono-black}.svg`：**英文带声标竖排组合（`上图形 + 下 MiYóo`）**。

### 4. 下游产品背书、技术署名与外部联名场景（`endorsements/` · 共 7 个 SVG + 2 张透明 PNG）

服务于微柚相册（`miyoo-album`）、`MiYoo UX Canvas` 等保持独立产品品牌的下游业务页脚署名及对外合作联名，最小高度 `22px`：

- `endorsement-zh-studio-{plum,reverse,mono-black}.svg`：**中文官方出品背书标（`图形 + 米由设计 · 出品`）**。
- `endorsement-en-powered-{plum,reverse,mono-black}.svg`：**英文设计系统驱动背书标（`图形 + Powered by MiYoo Design`）**。
- `cobranding-lockup-guide.svg`：**外部联名与独立产品并置比例标尺矢量图**（`主标 + 0.55H 净空 + 1px 细竖线 + 0.55H 净空 + 合作方标识`，四周严守 `0.5H` 最小安全净空）。

## 三、永久沉淀可视化验收与规范看板（`previews/`）

- `previews/container-optical-calibration.html`（及 `-sheet.png`）：阶段一封闭容器 `+7%` 光学上提离线自包含规范页（已验收定稿）。
- `previews/logotypes-and-lockups-spec.html`（及 `-sheet.png`）：阶段二定制中英文字标、`0.64H / 0.67H / 0.70H` 三档占比对照与 12 类全场景组合离线自包含规范页（零外部依赖，双击随时查阅）。
- `baseline/`：从 `apps/docsite/public/` 归档的旧版 `v0` 对比基线。
