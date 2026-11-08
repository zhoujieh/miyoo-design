---
title: 'Astryx v0.6.0：响应式主题与自适应组件'
description: '新增响应式主题规则、可根据设备选择展示方式的 Selector、全新 Neutral 视觉、六套模板，以及基于正式规范走向 v1 的建设方式。'
tags:
  - '版本发布'
  - '主题'
  - '组件'
  - '无障碍'
---

Astryx v0.6.0 为产品开发带来了响应式主题规则、自适应选择组件，以及更加明确的 Neutral 配色体系。

首先记录当前项目使用的版本，把所有稳定 Astryx 软件包统一更新到 `0.6.0`，然后使用新版 CLI 升级项目：

```bash
OLD_VERSION=0.5.4 # replace with the Core version your project uses today
npm i @astryxdesign/core@0.6.0 @astryxdesign/cli@0.6.0 @astryxdesign/theme-neutral@0.6.0
npx @astryxdesign/cli upgrade --from "$OLD_VERSION" --apply
```

这里以 Neutral 主题为例；项目中使用的其他稳定 Astryx 主题也应在同一次安装操作中升级。

## 主题现在能够通过 CSS 响应环境变化

主题可以根据具名屏幕宽度、指针精度、对比度偏好和减少动态效果偏好，调整设计令牌、组件样式、文字排版、颜色、圆角与动效。

```ts
defineTheme({
  name: 'acme',
  adaptations: {
    widthBreakpoints: {sm: 640, md: 768, lg: 1024},
    rules: [
      {
        when: {width: {below: 'md'}, pointer: 'coarse'},
        value: {
          tokens: {'--size-element-md': '44px'},
          components: {
            button: {base: {fontWeight: 'var(--font-weight-bold)'}},
          },
        },
      },
      {
        when: {motion: 'reduce'},
        value: {tokens: {'--duration-medium': '0ms'}},
      },
    ],
  },
});
```

同一条主题规则可以同时判断多个条件，例如较窄屏幕加上触摸指针。规则重叠时，靠后的规则优先生效。由于最终结果是 CSS，浏览器能够立即适配，而无需等待 JavaScript 布局循环。

![同一套 Astryx 主题下，两种宽度的评审卡片：宽屏版使用蓝色强调、紧凑控件和较小圆角；窄屏版根据响应规则改用洋红色、更大的控件、更粗的按钮字重和更圆润的角。](/blog/astryx-v0-6-0/responsive-theme.png)

`AppShell` 也使用主题提供的屏幕宽度映射管理移动端导航断点，并新增 `xl` 和 `2xl`。主题家族还可以定义局部令牌，而无需让每个特定主题的概念都进入永久性的 Core 令牌清单。

## Selector 可自行调整呈现方式

响应式设计不只是间距变化。在紧凑界面上，同样的选择操作可能更适合使用模态底部面板和适合触摸的列表行；在宽屏上，它又适合保持为锚定触发器的 Popover。`Selector` 与 `MultiSelector` 在 v0.6.0 中通过 `presentation="adaptive"` 提供这一能力，并保留相同的选项与已选值。

它们还支持可被辅助技术朗读的空状态，以及 `isReadOnly`。只读值仍然可以聚焦并参与表单提交，但不会暴露编辑控制。

![紧凑的项目表单：打开 Owning team Selector 时，自适应底部面板滑入，随后关闭；Reviewers MultiSelector 保持显示在同一页面中。](/blog/astryx-v0-6-0/adaptive-inputs.webp)

## 六个新的页面起点

Astryx 0.6 增加五种向导模板和一套工作项详情页。它们分别解决不同类型的产品流程：

- [结算向导](/templates/checkout-wizard)：分步结算与实时订单摘要。
- [分步表单](/templates/form-wizard)：整页流程，每一步都拥有完整的内容宽度。
- [对话框向导](/templates/form-wizard-dialog)：保留底层页面的简短引导流程。
- [内嵌向导](/templates/form-wizard-inline)：已完成步骤收起、当前步骤展开的折叠式流程。
- [纵向向导](/templates/form-wizard-vertical)：持续显示进度和上下文说明的较长表单。
- [工作项详情](/templates/work-item-detail)：包含子任务、属性、附件与活动记录的任务页面。

每套模板都可以在对应页面中预览或打开 Playground，也可以通过 `astryx template <name>` 添加到项目。

## Neutral 主题的视觉更新

Neutral 主题围绕可重复生成的 OKLCH 调色板重新构建。语义色、代码高亮色和分类色现在引用命名的色阶位置，让调色板来源、生成结果、运行时主题以及 CLI 模板能够一起审查。

可见的改动均经过有意识的调整：浅色模式使用更深的前景色阶；深色彩色阶的暗部更加克制；危险操作按钮使用调色板驱动的红色交互色；深色状态表面更加稳定；信息横幅则采用更柔和的蓝色。Badge、StatusDot、Stepper 指示器和 ProgressBar 的语义状态填充也共享 Neutral 自己的局部令牌。

![当前颜色模式下，同一套发布准备界面在 Neutral 更新前后的对比，包含 info、success、warning、error 状态的横幅、徽标、状态点、进度条、复选框以及主要、次要和危险操作。](/blog/astryx-v0-6-0/neutral-makeover.png)

对于主题开发者，0.6 还加入构建阶段的 OKLCH 调色板生成器，支持终端和 HTML 预览、带类型的输出、自定义色阶、可重复的生成记录和覆盖保护。

## 以规范为基础迈向 v1

除了这些可见改动，Astryx 正在为组件及共享系统编写长期维护的规格文档，向 v1 的稳定性目标迈进。这些记录明确每个组件负责的范围，包括公开 API、行为、无障碍要求、结构、主题作用目标、状态表示方式和允许的变体。

审核通过且标记为当前版本的规范，是所涉及行为的权威依据；仍在草稿阶段或尚未定论的设计，需要继续由人审查。正式规范还为智能体提供具体的验证目标：可以对照已接受的契约检查实现、测试和文档中的偏差，并区分缺陷修复与新的系统级决定。

实际目标是提高一致性与效率：减少组件之间互相矛盾的处理方式，让代码评审反馈更明确，并通过已确定的规范快速响应社区贡献。人仍然负责新设计和 API 方向，智能体则帮助实施结果与既定方向保持一致。

## 迁移到 0.6.0

请按照文章开头所示的顺序：先安装，再升级。先安装 `0.6.0` 尤其重要，因为 CLI 会从项目已安装的 Core 版本推断升级目标。如果 Core 仍在 `0.5.x`，CLI 会误以为项目已经是当前版本，从而跳过 v0.6 的迁移。

代码迁移工具会处理常见的焦点 Hook、IME 导入、Resizable 和 Astryx 选择器迁移。主要的 CSS 改变是：视觉属性和状态现在通过反映到 DOM 的 `data-*` 属性表示，而不是只依赖独立类名。

```css
.astryx-button.primary
/* becomes */
.astryx-button:is(.primary, [data-variant='primary'])
```

运行迁移后，请重点检查：

- 未限定作用范围的选择器、自定义选择器，以及保存在 JavaScript 或 TypeScript 中的选择器；
- 动态构造的焦点 Hook 与 Resizable 配置对象、对象展开及计算属性；
- 对 `isImeKeyEvent` 的非标准导入，它现在来自 `@astryxdesign/core/utils`；
- 自定义 Stepper 集成：`minimumStepWidth` 是像素数，`registerStep` 接受 `{getIsDisabled}`，紧凑布局的内部实现不再公开；
- 读取生成选择器的自定义主题工具；
- 已预编译的自定义主题，需要与 Core 0.6.0 一起重新构建并部署。

在 `AppShell` 的移动端断点处，恰好等于断点的宽度现在属于宽屏布局；只有更窄时才进入移动模式。主题开发者也应注意：无效的自适应值和可触达的循环令牌引用，会在 CSS 生成前报错。

## 本次版本的其他更新

- CheckboxListItem 和 RadioListItem 的富文本标签及描述现在能生成正确的无障碍名称与说明。
- TextInput 和 TextArea 会转发 `autoComplete`。
- Popover 的焦点管理以及同一次手势重复打开保护覆盖全部入口。
- 选项列表在指针静止时不会因为悬停高亮反复自动滚动。
- Carousel 的边缘渐隐效果会在 RTL 模式下镜像。
- CLI 集成可以添加受管理的智能体指引，`doctor integration` 会检查其结构和冲突。
- 调试记录现在统一包含 `resultCount`、`emptyResult`、`resultKind`、`directMatch`，并采用 `schemaVersion: 3`。
- `withAstryx()` 遇到 Turbopack 配置时会明确拒绝，而不是产生缺失样式的构建结果。

## 致谢

感谢参与本次改动的贡献者：[@AKnassa](https://github.com/AKnassa)、[@Astro-Han](https://github.com/Astro-Han)、[@bhamodi](https://github.com/bhamodi)、[@cixzhang](https://github.com/cixzhang)、[@ernestt](https://github.com/ernestt)、[@faga295](https://github.com/faga295)、[@freddymeta](https://github.com/freddymeta)、[@Geervan](https://github.com/Geervan)、[@gonzoblasco](https://github.com/gonzoblasco)、[@harjothkhara](https://github.com/harjothkhara)、[@Hashim1999164](https://github.com/Hashim1999164)、[@HelloOjasMutreja](https://github.com/HelloOjasMutreja)、[@imdreamrunner](https://github.com/imdreamrunner)、[@jiunshinn](https://github.com/jiunshinn)、[@joaodotwork](https://github.com/joaodotwork)、[@josephfarina](https://github.com/josephfarina)、[@kentonquatman](https://github.com/kentonquatman)、[@Kyujenius](https://github.com/Kyujenius)、[@Lee-Dongwook](https://github.com/Lee-Dongwook)、[@lexs](https://github.com/lexs)、[@ManoharPaturi](https://github.com/ManoharPaturi)、[@mattandryc](https://github.com/mattandryc)、[@ngolin](https://github.com/ngolin)、[@nynexman4464](https://github.com/nynexman4464)、[@PRIEYAN](https://github.com/PRIEYAN)、[@rubyycheung](https://github.com/rubyycheung)、[@trakshan-mishra](https://github.com/trakshan-mishra) 和 [@yyq1025](https://github.com/yyq1025)。

全部软件包的更新内容见 [Astryx v0.6.0 发布页面](https://github.com/meta/astryx/releases/tag/v0.6.0)。
