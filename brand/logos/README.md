# 标识与字标场景（`brand/logos/`）

本目录归档 **MiYoo｜米由设计** 的核心图形标识、分层母版、封闭容器光学上提图标套件及后续定制中英文字标。

## 一、目录结构与阶段一（Issue #1）已交付资产

- `source/miyoo-mark.svg`：**已定稿原始图形标识基准**（保持原文件零改动）。
- `masters/`：**纯图形三层语义矢量母版套件**（`viewBox="0 0 227 223"`，已烘焙消除旧版 `scale(0.25)` 嵌套，经像素级光栅比对轮廓最大 Alpha 偏差为 `0/255`）：
  - `miyoo-mark-layered.svg`：3 层独立语义母版（`#layer-1-capsule-body` 胶囊轮廓 + `#layer-2-viewports` 双视窗透明遮罩 + `#layer-3-yoo-accent` 二声调悬浮短撇）。
  - `miyoo-mark-plum.svg`：梅墨黑正式版（`#302833`）。
  - `miyoo-mark-reverse.svg`：纯白反白正式版（`#FFFFFF`）。
  - `miyoo-mark-mono-black.svg`：纯黑单色版（`#000000`）。
- `containers/`：**封闭容器光学上提图标套件（默认采用 `+7%` 黄金光学上提档位）**
  - `app-icon/`（方形圆角与满铺直角应用图标，18% 安全边距 / 图形宽占 `64%`，整体上提 `+7%`，全图形墨色重心由旧版 `56.3%` 校准至 `51.3%`）：
    - 矢量母版：`app-icon-lavender.svg`（主色：烟紫 `#BCAAD2` + 梅墨黑 `#302833`）、`app-icon-lavender-fullbleed.svg`（系统级遮罩满铺母版）、`app-icon-warm-paper.svg`（暖米白 `#F7F3EE` + 梅墨黑）、`app-icon-dark-plum.svg`（深梅暗底 `#221C26` + 暖白 `#F7F3EE`）。
    - 位图导出：`icon-512.png`（`512×512`）、`icon-192.png`（`192×192`）、`apple-touch-icon.png`（`180×180`）及三色圆角 `512px` 预览图。
  - `avatar/`（圆形社交头像，针对右上 `45°` 圆弧边界收至 `20.5%` 安全边距 / 图形宽 `59%`，整体上提 `+7%` 并左向微调 `0.8%`）：
    - `avatar-lavender.svg` / `-512.png`、`avatar-warm-paper.svg` / `-512.png`、`avatar-dark-plum.svg` / `-512.png`。
  - `favicon/`（官网标签页与书签图标套件）：
    - `favicon-adaptive-mark.svg`（支持 `prefers-color-scheme` 明暗自适应 `#302833` / `#F7F3EE` 纯图形版）。
    - `favicon-badge-lavender.svg`（带底圆角徽章版，`+7%` 光学上提）。
    - `favicon-64.png`、`favicon-32.png`、`favicon-16.png` 及内嵌 `16×16 + 32×32 + 48×48` 多尺寸复合 `favicon.ico`。
- `previews/`：**阶段一视觉验收对比文件**
  - `container-optical-calibration-sheet.png`：一图流高清对比板（旧版 `v0` vs `+6% / +7% / +8%` 三档、三容器 × 三配色矩阵、`16–64px` 浅深背景实寸清晰度）。
  - `container-optical-calibration.html`：离线自包含矢量对比网页（可直接用浏览器打开 1:1 检验矢量细节）。
- `baseline/`：从 `apps/docsite/public/` 归档的旧版 `v0` 对比基线。

## 二、后续待落地项（阶段二 · Issue #2）

- 定制设计专业利落的中文 `米由设计` 与英文视觉字标 `MiYóo`（声标严格落于第一个 `o` 上方），将横/竖排组合视觉占比校准至 `0.64H–0.70H` 均衡区间。
