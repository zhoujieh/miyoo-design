# 对外立体 IP 与真 3D 动态表情包场景（`brand/ip-and-stickers/`）

本目录归档 **MiYoo｜米由设计** 面向对外品牌传播、社媒互动与周边延展的**双系列立体 IP 设定、Blender 3D 工程源文件与全 8 款 24fps 真 3D 物理渲染动态表情包资产**（**v2.0 Blender Cycles 真 3D 定稿版**），与对内产品 UI 的二维灰阶 AI 形象（`../product-illustrations/`）严格双轨分流。

## 一、双系列定位

- **系列 B · 贴近 Logo 立体本体（`logo-buddy/`，主选 · Blender 3.4 Cycles 真 3D 成品）**：直接将已定稿图形 Logo（横向微倾深梅椭圆体 + 左低右高双大圆白眼视窗 + 45° 上扬声调短撇）立体化。采用 Blender 真实 3D 软胶绑定模型（温柔大瞳孔眼神光、流畅圆润短臂、1.7× 舒展双腿、头顶实时紫/青绿反光），以 **Cycles 原生透明 Alpha 通道渲染 28 帧 24fps 零鬼影动画**，彻底告别 2D 位移与光流补帧。
- **系列 A · 直立立体胶囊人偶（`turnaround/` & `stickers/`，完整保留归档）**：基于概念参考图 `references/capsule-mascot-concept-ref.jpg` 深化，适合潮玩周边、大屏宣传与剧情延展。

## 二、已交付资产清单（Stage 5 · Issue #5）

### 1. 系列 B · 贴近 Logo 立体本体（`logo-buddy/`）

- **可复用 3D 工程源文件（`logo-buddy/3d-source/`）**：
  - `miyoo-logo-buddy.blend`：Blender 3.4+ 完整绑定与打光工程文件，可随时新增动作或换材质。
  - `miyoo-logo-buddy.glb`：标准 glTF 2.0 二进制 3D 模型，供官网 Three.js / React Three Fiber 交互或 3D 打印手办直接复用。
- **8 款 24fps 真 3D 动态表情包（28 帧无缝循环，原生透明通道，开箱可用）**：
  - 高清全透明 **Animated WebP**（`340×340`，`159–197KB`，适配飞书 / Slack / Discord / 官网）：`logo-buddy/animated/webp/logo-buddy-01..08-*.webp`
  - 微信表情标准 **Animated GIF**（`240×240`，全员 `370–424KB < 500KB` 达标）：`logo-buddy/animated/gif/logo-buddy-01..08-*.gif`
- **标准四视图设定板与静态母版**：
  - `logo-buddy/turnaround/logo-buddy-turnaround.jpg`
  - `logo-buddy/stickers/logo-buddy-01..08-*.png`（`1024×1024` 高清透明静态原图）
  - `logo-buddy/spritesheets/logo-buddy-01..08-*-spritesheet.jpg`（2×2 动作分镜参考归档）

### 2. 系列 A · 直立立体胶囊人偶（保留归档）

- **标准四视图设定板**：`turnaround/capsule-mascot-turnaround.jpg`
- **8 款静态高清透明 PNG**（`1024×1024`）：`stickers/sticker-01..08-*.png`

## 三、永久沉淀双系列动态验收看板（`previews/`）

- `previews/ip-and-stickers-spec.html`：零外部依赖离线规范验收页（默认实时播放全部 8 枚 Blender 24fps 真 3D 透明 WebP，支持动态/静态切换、系列 B/A 切换与 4 种聊天底色检验原生透明边缘）。
