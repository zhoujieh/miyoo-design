# 对内产品 AI 形象与空状态微动效场景（`brand/product-illustrations/`）

本目录归档用于产品与设计系统界面内部的**极简灰度层级 AI 形象与页面空状态组件资产**（**v1.3 Motion 弹簧过渡版**），与对外传播的立体胶囊人偶 IP（`../ip-and-stickers/`）严格区分。

## 一、定位与设计准则

- **双重场景统一载体**：既作为产品内的**极简 AI 助手形象**（覆盖待机聆听、思考推理、流式输出、通过开心、温和提醒、休眠暂离等连续表情切换），也直接服务**页面空状态与版本更新徽章**。
- **Neutral Plum 5 档中性梅灰阶（G1–G5）**：保留无四肢、无冗余外环、透明画布的克制二维平面形态，不与任何业务产品主题色冲突，视觉焦点让位于页面内容与主操作按钮。
- **Motion 物理弹簧自然过渡**：同一几何母体在不同表情之间通过二阶弹簧物理参数（`stiffness: 220–320, damping: 22–26, mass: 0.7–0.9`）连续形变过渡，拒绝生硬切换；**默认不循环播**，仅 `thinking` / `speaking` 持续进行态在 `playMode="auto"` 下保持低频呼吸，自动响应 `prefers-reduced-motion`。

## 二、交付资产清单（Stage 4 · Issue #4）

### 1. Motion（`motion/react`）工程组件原型（`motion/`）

- `motion/MiyooAvatar.tsx`：开箱即用的 React + Motion 统一组件，支持 8 种表情（`idle` / `empty` / `thinking` / `speaking` / `happy` / `warning` / `release` / `sleep`）、明暗灰阶切换（`theme="light" | "dark"`）与按场景控制播放模式（`playMode="auto" | "once" | "loop" | "static"`）。
- `motion/motion-presets.ts`：完整弹簧参数、5 档中性梅灰阶令牌、精确母版 SVG 路径与 8 表情姿态配置表。

### 2. 独立纯矢量 SVG 资产（`light/` · `dark/`）

保留 5 组高频静态/轻 CSS 场景纯 SVG（`240×180` 透明画布，内置 `--miyoo-play-count` / `--miyoo-play-state` 变量），供纯文档、邮件或非 React 场景直接引用：

- `illus-01-empty-state-{light,dark}.svg`
- `illus-02-thinking-loading-{light,dark}.svg`
- `illus-03-verified-passed-{light,dark}.svg`
- `illus-04-gentle-warning-{light,dark}.svg`
- `illus-05-release-tag-{light,dark}.svg`

## 三、永久沉淀可视化交互验收页（`previews/`）

- `previews/product-illustrations-spec.html`：离线自包含交互式物理弹簧原型验收页（内置 8 表情实时点击切换、「AI 完整交互流程一键演示」、明暗模式切换与播放模式切换）。
- `previews/product-illustrations-spec-sheet.png`：一图流高清静态灰阶与场景总览图。
