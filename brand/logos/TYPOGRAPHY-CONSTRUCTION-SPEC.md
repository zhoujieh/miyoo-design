# 米由定制中英文字标造字与全生态扩展规范（`TYPOGRAPHY-CONSTRUCTION-SPEC.md`）

**状态**：v2.1 正式定稿（全生态强制基准）  
**唯一生成源**：`scripts/generate-brand-wordmarks.swift`（macOS CoreText 纯矢量输出，零手绘走形、零外部字体运行时依赖）  
**适用范围**：母品牌「米由 / MiYoo」及旗下全部产品线（米由 设计系统 `MiYoo Design`、米由 设计 `MiYoo Canvas`、米由 相册 `MiYoo Album`、米由 妙记 `MiYoo Memo`、米由 工具箱 `MiYoo ToolHub` 与后续新增产品）的所有官方字标、图文组合与品牌动态识别。

## 一、 对外命名与排版两条硬纪律

1. **中英文严格独立成套，严禁混拼**：中文场景只使用纯中文标识（如 `图形 + 米由 设计`、`图形 + 米由 设计系统`、`图形 + 米由 相册`、`图形 + 米由 妙记`、`图形 + 米由 工具箱`）；英文场景只使用纯英文标识（如 `图形 + MiYoo Design`、`图形 + MiYoo Canvas`、`图形 + MiYoo Album`、`图形 + MiYoo Memo`、`图形 + MiYoo ToolHub`）。严禁在同一标题、组合标或按钮中拼出中英混锁形态。
2. **严禁出现任何个人姓名**：所有对外网站、规范看板、页脚版权与传播物料统一以独立品牌主体「米由 / MiYoo」发声，交付格式一律为 **100% 纯矢量 `<path>` 轮廓**（零外部字体依赖、零位图嵌入、零圆角斜切hack）。

## 二、 中文字标定制规范（思源黑体 CN · Google 双阶双色 G1）

- **开源基底**：本机官方开源 **思源黑体 CN**（`Source Han Sans CN Medium 500` / `Bold 700` / `Regular 400`，SIL OFL 1.1）。
- **母品牌「米由」**：
  - **~560 精确字重微提**：通过 Medium (500) 向 Bold (700) 执行 `t = 0.30` 拓扑顶点精确插值（锐利直角零圆角、天然交叉减重防糊怀、纯填充 `<path>` 无描边依赖）。
  - **削平封闭框底部突脚并齐平基线**：自动检测并消除「由」外框底部多余双突脚，在保持全部横竖画厚度绝对不变形的前提下，将底边平齐下沉至与「米」底基线 **`miBottomY = -81.7u`** 严格齐平（误差 `< 0.01u`），均匀分配增量至「田」字上下两排内宫；「相 / 箱 / 目」同步削脚沉底对齐本字偏旁/原足底（`相: -71.0u`、`箱: -76.0u`、`目: -71.0u`）。
  - **建筑轻修身与紧字距**：水平轻修身 **`0.95×`**，光学紧字距 **`-22u`**（1000 UPM）。
- **产品后缀（`设计系统` / `设计` / `相册` / `妙记` / `工具箱`）**：
  - **Google 双阶双色（G1）**：降阶至 **`Regular (400)`** + 削平「相 / 箱 / 目」封闭框底部突脚 + 同步 `0.95×` 修身与 `-22u` 内字距 + 与「米由」留出 **`0.24em`（`240u`）**清晰呼吸间距。
  - **色彩规范**：`plum` 浅色版 `#5E5368`（母品牌 `#302833`），`reverse` 深色版 `#B8AEBF`（母品牌 `#FFFFFF`），`mono-black` 单色版统一 `#000000`（纯靠字重落差区分）。

## 三、 英文字标定制规范（Plus Jakarta Sans Bold 700 · Google 双阶双色 G1）

- **开源基底**：官方开源 **Plus Jakarta Sans**（`Bold 700` 与 `Regular 400`，SIL OFL 1.1）。
- **母品牌 `MiYoo`（独立文字标 `MiYoó`）**：
  - 统一采用 **Bold (700)**（与中文 ~560 墨重均衡齐平，**不用 800 ExtraBold**）。
  - 在原生 OpenType GPOS 字距基础上叠加精密光学字距：`i-Y` **`-12u`**、`Y-o` **`-30u`**、`o-o` **`-24u`**。
- **单声标焦点规则（全场景统一几何基准）**：
  - 英文品牌文字**只有在「单独存在（无图形标）」时才带 40° 声标 `MiYoó`**；凡与图形标组合（横排组合、竖排组合、产品横排组合）或带产品后缀，一律使用无声标 `MiYoo`，避免与图形标自带 40° 声标造成双声标视觉打架。
  - 独立 `MiYoó` 以首页 `apps/miyoox-home/src/components/OpticalLensCanvas.tsx` 的光学 `oó` 图形为**全场景唯一基准**，采用上下边严格水平的 40° 平行四边形声标（`w : h : dx = 0.088 : 0.092 : 0.112`，倾角 `atan2(0.092, 0.112) = 39.4° ≈ 40°`，零圆角），并同步对齐 `SG-02`（`supergraphic-02-slash-anchors.svg`）。
  - **无量纲统一比例公式**（相对目标字母 `o` 外框 `W × H`、中心 `cx`、顶缘 `maxY`）：
    - 水平中心偏移：`centerX = cx + 0.1846 × W`（约 `+18.5%W`，偏右上方）
    - 底边距 `o` 顶缘净空：`bottomY = maxY + 0.0615 × H`（约 `+6.2%H`）
    - 声标垂直高度：`height = 0.2359 × H`（约 `23.6%H`；`w = height × 0.088/0.092`，`dx = height × 0.112/0.092`）
  - 色彩：`plum` 版品牌鸢尾紫 **`#764FD1`**，`reverse` 版柔雾鸢尾紫 **`#B091E2`**，`mono-black` 版纯黑 **`#000000`**。
  - **所有图文组合与带后缀产品组合一律使用无声标 `MiYoo`**，严禁把声标错标在字母 `i` 上，严禁出现 `图形标 + MiYoó` 双声标重复。
- **产品后缀（`Design` / `Design System` / `Canvas` / `Album` / `Memo` / `ToolHub`）**：
  - 降阶至 **`Regular (400)`**，与 `MiYoo` 留出 **`0.24em`（`240u`）**呼吸间距，颜色与中文后缀严格统一（`#5E5368` / `#B8AEBF` / `#000000`）。

## 四、 图形母版与组合光学锁定参数

- **图形母版 100% 严守不动**：`brand/logos/source/miyoo-mark.svg` 及全部封闭容器图标（`favicon.*` / `apple-touch-icon.png` / `icon-192.png` / `brand-icon.svg` / `miyoo-social.png`）严禁改动。
- **横排锁排**（基准图形 `x=[2.00, 228.80]`, `y=[2.00, 224.39]`, `h=222.39`）：
  - 光学重心对齐：`cy = 132.5`（59.4% 图形总高）。
  - 图文净空：`0.26H`（字标起点 `x = 287.30`）。
  - 字高比例：中文全系与短英文（`MiYoó` / `MiYoo`）为 `0.67H`；带后缀英文（含 `MiYoo ToolHub`）为 `0.64H`（基线 `y = 203.67`）。
- **竖排锁排**：
  - 图形居中对齐字标中轴（`cx = 115.399`），图文净空严格 **`0.25H`（`55.60u`）**。
  - 中文竖排 `lockup-zh-vertical` 为「图形居中在上 + 纯母品牌「米由」居中在下」；英文竖排 `lockup-en-vertical` 仅保留无声标 `MiYoo` 款（单声标焦点规则）。

## 五、 一键重新生成命令

```bash
gh api -H "Accept: application/vnd.github.raw" repos/tokotype/PlusJakartaSans/contents/fonts/ttf/PlusJakartaSans-Bold.ttf > /tmp/miyoo-v2-fonts/PlusJakartaSans-Bold.ttf
gh api -H "Accept: application/vnd.github.raw" repos/tokotype/PlusJakartaSans/contents/fonts/ttf/PlusJakartaSans-Regular.ttf > /tmp/miyoo-v2-fonts/PlusJakartaSans-Regular.ttf
swift scripts/generate-brand-wordmarks.swift
rm -rf /tmp/miyoo-v2-fonts
```
