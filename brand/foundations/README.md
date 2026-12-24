# 基础视觉规范场景（`brand/foundations/`）

本目录归档 **MiYoo｜米由设计** 母品牌级基础视觉系统规范（**v1.1 定稿版**），与设计系统包内具体业务产品主题严格解耦。

## 一、核心规范与设计令牌（阶段三 · Issue #3）

- `brand-tokens.json`：**母品牌结构化视觉令牌源**，包含已锁定的中间档位 **Iris Balanced 灵动鸢尾紫** 核心色板（梅墨黑 `#302833`、灵动鸢尾紫 `#B091E2`、鸢尾主紫 `#764FD1`、暖米宣纸白 `#F7F3EE`、深梅暗底 `#221C26`）、鸢尾紫（`iris-50..900`）与中性梅灰（`neutralPlum-0..950`）双色阶、10 组明暗配色实测 WCAG 2.1 对比度记录（全部达到 AA / AAA）、排版字体栈与字阶、曲率层级原则，以及阶段一/二已定稿光学常数（`+7%H` 容器上提、`0.67H` 横排占比、`cy = 132.5` 上提中轴、`-44.6° / 3.85:1` 尾 `o` 声标）。
- `brand-tokens.css`：**开箱即用的 CSS 自定义属性文件**，内含 `:root`（浅色暖米宣纸默认模式）与 `[data-theme="dark"]` / `prefers-color-scheme: dark`（深梅暗底模式）双套语义令牌。
- **主题解耦边界**：本目录令牌仅服务母品牌识别、官网、传播物料与设计系统文档；`packages/miyoo-design/themes/miyoo/miyooTheme.ts`（微柚相册主题）与 `canvasTheme.ts`（画布工作台双主题）各自服务对应产品语义，互不覆盖。

## 二、`oó` 极简辅助图形母版（`supergraphics/` · v2.1 极简克制版）

**职责边界**：主 Logo（`brand/logos/`）保持原样不变；辅助图形严格遵循**「一图一元素、零阴影、零虚线杂物、零装饰角标」**原则，仅保留 3 套纯粹用法：

- `supergraphic-01-cropped-mark-bleed.svg`：**SG-01 `oó` 极简巨幅出血** — 纯暖纸底 + 单枚低透 `oó` 大尺度裁切出血 + 单枚 `40°` 鸢尾紫声标，适配海报、PPT 封面与展板。
- `supergraphic-02-slash-anchors.svg`：**SG-02 `40°` 极简声标锚点** — 纯暗梅底 + 单枚柔和鸢尾紫斜撇 + 大面积负空间，适配 PPT 章节页、名片压角与扉页留白焦点。
- `supergraphic-03-viewport-mask.svg`：**SG-03 `oó` 纯净双视窗蒙版** — 纯灰梅底 + 两个干净的 `<clipPath>` 圆形视窗 + 右上 `40°` 声标，直接装入真实摄影图或明暗界面，无多余外环与装饰线。

## 三、实际物料场景落地

1. **品牌海报（3:4）**：纯暗梅底 `#110E15` + 右下 `SG-01` 巨幅出血 + 左上极简字排，无多余装饰。
2. **提案 PPT（16:9）**：封面用暖纸 + `SG-01` 出血，章节页用暗梅底 + `SG-02` 单枚声标。
3. **品牌名片**：正面暖纸极简信息，背面暗梅底只放单枚出血 `oó`。
4. **帆布袋 / 周边**：大面积素色材质中央仅落一枚干净的 `oó` 超级符号，不做满屏花哨平铺。

## 四、正式绘制规范与可视化验收看板（`previews/`）

- `COLLATERAL-AND-ILLUSTRATION-GUIDELINES.md`：**MiYoo 物料、辅助图形与插画绘制规范（v2.1 · 去 AI 味儿定稿版）**，明确主 Logo 与 `oó` 边界、3 种纯净用法及 4 条去 AI 味儿硬红线（零阴影、容器 ≤ 1 层、90/8/2 色彩纪律、一图一语言）。
- `previews/oo-supergraphics-spec.html`（及 `oo-supergraphics-spec-sheet.png`）：**v2.1 `oó` 极简辅助图形与 4 大物料场景规范看板**。
- `previews/anti-ai-visual-guidelines-proposals.html`（及 `anti-ai-visual-guidelines-sheet.png`）：去 AI 味儿红线反例对照与三风格方案图。
- `previews/foundations-spec.html`（及 `foundations-spec-sheet.png`）：母品牌基础色彩/对比度/字阶综合规范页。
