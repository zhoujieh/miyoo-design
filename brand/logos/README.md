# 标识与字标场景（`brand/logos/`）

本目录归档 **MiYoo｜米由** 母品牌及旗下全线产品（米由设计 `MiYoo Canvas`、米由设计系统 `MiYoo Design`、米由相册 `MiYoo Album`、米由妙记 `MiYoo Memo`）的核心图形标识、分层母版、封闭容器光学上提图标套件，以及定制中英文品牌字标与全场景组合资产。

- **双层造字与扩展强制基准**：详见 [TYPOGRAPHY-CONSTRUCTION-SPEC.md](TYPOGRAPHY-CONSTRUCTION-SPEC.md)（锁定「GF 0011-2009 国标新字形 1000 UPM 骨架 × C1 雕版骨力人文体 910u 八项母尺」与「`Plus Jakarta Sans Bold (-0.05em)` 纯矢量轮廓」双轨规范）。

## 一、纯图形母版与封闭容器图标套件（阶段一 · Issue #1 · 已验收同步线上）

- `source/miyoo-mark.svg`：**已定稿原始图形标识基准**（保持原文件零改动）。
- `masters/`：**纯图形三层语义矢量母版套件**（`viewBox="0 0 227 223"`，轮廓最大 Alpha 偏差 `0/255`）：
  - `miyoo-mark-layered.svg`：3 层独立语义母版（`#layer-1-capsule-body` + `#layer-2-viewports` + `#layer-3-yoo-accent`）。
  - `miyoo-mark-plum.svg`（梅墨黑 `#302833`）、`miyoo-mark-reverse.svg`（纯白反白 `#FFFFFF`）、`miyoo-mark-mono-black.svg`（纯黑单色 `#000000`）。
- `containers/`：**封闭容器光学上提图标套件（默认 `+7%` 黄金光学上提档位）**
  - `app-icon/`：方形圆角与满铺直角应用图标（`18%` 安全边距，`+7%` 上提，含 `512 / 192 / 180` PNG 导出）。
  - `avatar/`：圆形社交头像（`20.5%` 安全边距，`+7%` 上提并左移 `0.8%` 避让圆弧顶角）。
  - `favicon/`：明暗自适应 `favicon-adaptive-mark.svg`、带底圆角徽章 `favicon-badge-lavender.svg`、`64 / 32 / 16` PNG 及多尺寸复合 `favicon.ico`。

## 二、定制中英文品牌字标与全生态组合套件（v1.2 全生态扩展定稿）

遵循「图形略圆润、文字专业利落」与「中英文严格独立成套、严禁混拼」两大核心纪律：中文品牌字标统一采用 **C1 雕版骨力人文体**（基于《通用规范汉字表》千分网格骨架 + `1:1.80` 刚性横竖比 + `±4.2u` 微喇收腰 + `-4.6°` 斜切柱头 + `8°` 雕版微顿折肩 + `+38u` 折脚模数 + 零自交单轮廓）；英文品牌字标统一采用开源 **`Plus Jakarta Sans Bold (700)`**（SIL OFL 1.1，`letter-spacing: -0.05em` 收紧转纯矢量 `<path>`；带业务后缀的产品组合一律使用无声标 `MiYoo`）。每款均提供梅墨黑 `plum` `#302833`、纯白反白 `reverse` `#FFFFFF`、纯黑单色 `mono-black` `#000000` 三种标准色 SVG 及高清透明 PNG：

### 1. 品牌与产品独立字标（`wordmarks/` · 共 11 类 / 34 个 SVG + 11 张透明 PNG）

适用于页面已有独立图形头像/背景符号、极窄顶栏、页脚署名、开源文档标题等纯文字识别触点：

- `wordmark-zh-full-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**画布工作台中文独立字标（`米由设计`，对应 `MiYoo Canvas`）**，最小高度 `16px`。
- `wordmark-zh-system-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**设计系统中文独立字标（`米由设计系统`，对应 `MiYoo Design`）**，沿用原版 `米由设计` 轮廓并按国标骨架与 C1 八项母尺精雕「系统」二字，最小高度 `16px`。
- `wordmark-zh-short-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**母品牌中文简称独立字标（`米由`）**，最小高度 `14px`。
- `wordmark-zh-album-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**米由相册中文独立字标（`米由相册`）**，单轮廓左木右目与双门框 `2:1` 渐收竖撇，最小高度 `16px`。
- `wordmark-zh-memo-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**米由妙记中文独立字标（`米由妙记`）**，国标无钩直竖「少」、左伸右敛「女」旁与 `1:2.07` 上紧下舒「己」，最小高度 `16px`。
- `wordmark-en-studio-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**母品牌英文视觉主字标（`MiYoó`）**，保留尾音二声斜切声标，最小高度 `15px`。
- `wordmark-en-plain-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**母品牌英文无声标字标（`MiYoo`）**，最小高度 `13px`。
- `wordmark-en-canvas-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**米由设计英文独立字标（`MiYoo Canvas`）**，最小高度 `15px`。
- `wordmark-en-system-{plum,reverse,mono-black}.svg`（+ `-plum.png` 及对照款 `wordmark-en-system-accented-plum.svg`）：**设计系统英文独立字标（`MiYoo Design`）**，最小高度 `15px`。
- `wordmark-en-album-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**米由相册英文独立字标（`MiYoo Album`）**，最小高度 `15px`。
- `wordmark-en-memo-{plum,reverse,mono-black}.svg`（+ `-plum.png`）：**米由妙记英文独立字标（`MiYoo Memo`）**，最小高度 `15px`。

### 2. 横向图文组合场景（`lockups-horizontal/` · 共 11 款 × 3 色 = 33 个 SVG + 11 张透明 PNG）

统一以图形总高 `59.4%` 位置（`227×226.387` 坐标系下 **`cy = 132.5`**）对齐右侧字标中宫重心，中文与短英文锁定 **`0.67H`** 字高占比，带长后缀英文锁定 **`0.64H`**，图文净空 `0.26H–0.27H`：

- `lockup-zh-horizontal-{plum,reverse,mono-black}.svg`：**米由设计中文横排（`图形 + 米由设计`，画布工作台，对应 `MiYoo Canvas`）**，最小高度 `24px`。
- `lockup-zh-system-{plum,reverse,mono-black}.svg`：**米由设计系统中文横排（`图形 + 米由设计系统`，开源设计系统，对应 `MiYoo Design`）**，最小高度 `24px`。
- `lockup-zh-compact-{plum,reverse,mono-black}.svg`：**母品牌中文紧凑横排（`图形 + 米由`）**，最小高度 `20px`。
- `lockup-zh-album-{plum,reverse,mono-black}.svg`：**米由相册中文横排（`图形 + 米由相册`）**，最小高度 `24px`。
- `lockup-zh-memo-{plum,reverse,mono-black}.svg`：**米由妙记中文横排（`图形 + 米由妙记`）**，最小高度 `24px`。
- `lockup-en-horizontal-accented-{plum,reverse,mono-black}.svg`：**母品牌英文带声标横排（`图形 + MiYoó`）**，最小高度 `22px`。
- `lockup-en-horizontal-{plum,reverse,mono-black}.svg`：**母品牌英文无声标横排（`图形 + MiYoo`）**，最小高度 `20px`。
- `lockup-en-canvas-{plum,reverse,mono-black}.svg`：**米由设计英文横排（`图形 + MiYoo Canvas`）**，最小高度 `22px`。
- `lockup-en-system-{plum,reverse,mono-black}.svg`：**设计系统英文横排（`图形 + MiYoo Design`）**，最小高度 `22px`。
- `lockup-en-album-{plum,reverse,mono-black}.svg`：**米由相册英文横排（`图形 + MiYoo Album`）**，最小高度 `22px`。
- `lockup-en-memo-{plum,reverse,mono-black}.svg`：**米由妙记英文横排（`图形 + MiYoo Memo`）**，最小高度 `22px`。

### 3. 纵向叠排与中轴陈列场景（`lockups-vertical/` · 共 3 款 × 3 色 = 9 个 SVG + 3 张透明 PNG）

统一以图形**胶囊主体水平视觉中心**（`cx = 113.41`）严格对齐下方字标中轴线，字高 `0.54H–0.56H`，上下间距 `0.24H–0.28H`，最小总高 `44px`：

- `lockup-zh-vertical-{plum,reverse,mono-black}.svg`：**中文标准竖排组合（`上图形 + 下米由设计`）**。
- `lockup-en-vertical-{plum,reverse,mono-black}.svg`：**英文去双撇竖排组合（`上图形 + 下 MiYoo`）**。
- `lockup-en-vertical-accented-{plum,reverse,mono-black}.svg`：**英文带声标竖排组合（`上图形 + 下 MiYóo`）**。

### 4. 下游产品背书、技术署名与外部联名场景（`endorsements/` · 共 7 个 SVG + 2 张透明 PNG）

服务于米由相册（`miyoo-album`）、米由设计（`miyoo-canvas`）等独立产品页脚署名及对外合作联名，最小高度 `22px`：

- `endorsement-zh-studio-{plum,reverse,mono-black}.svg`：**中文官方出品背书标（`图形 + 米由设计 · 出品`）**。
- `endorsement-en-powered-{plum,reverse,mono-black}.svg`：**英文设计系统驱动背书标（`图形 + Powered by MiYoo Design`）**。
- `cobranding-lockup-guide.svg`：**外部联名与独立产品并置比例标尺矢量图**（`主标 + 0.55H 净空 + 1px 细竖线 + 0.55H 净空 + 合作方标识`，四周严守 `0.5H` 最小安全净空）。

## 三、永久沉淀可视化验收与规范看板（`previews/`）

- `previews/c1-typography-extension-spec.html`（及 `-sheet.png`）：**v1.2 中英文字标双层造字母尺、国标千分网格叠合与全生态 7 款组合暗底像素压测看板（正式定稿）**。
- `previews/brand-kinetic-identity-spec.html`（及 `-sheet.png`）：**Google Design 扁平几何动态识别系统离线交互舞台与 8 帧分镜看板（驱动官网 `/` 与 `/brand` 双坑位）**。
- `previews/container-optical-calibration.html`（及 `-sheet.png`）：阶段一封闭容器 `+7%` 光学上提离线自包含规范页。
- `previews/logotypes-and-lockups-spec.html`（及 `-sheet.png`）：阶段二初版中英文字标、`0.64H / 0.67H / 0.70H` 三档占比对照与 12 类基础场景组合规范页。
- `previews/c1-vs-c2-refinement.html`（及 `-sheet.png`）与 `previews/font-styles-comparison.html`（及 `-sheet.png`）：历史字体选型与深化拍板档案。
- `baseline/`：从 `apps/docsite/public/` 归档的旧版 `v0` 对比基线。
