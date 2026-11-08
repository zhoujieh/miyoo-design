---
title: 'Astryx v0.1.3：表格、键盘导航与无障碍体验改进'
description: '表格支持插件扩展右键菜单，完善 WAI-ARIA 键盘交互模式、InputGroup 组合，以及一项简单的破坏性变更。'
tags:
  - '版本发布'
  - '无障碍'
  - '组件'
---

Astryx v0.1.3 已发布。这次版本在无障碍、键盘导航和数据表格方面迈出了重要一步。安装命令如下：

```bash
npm i @astryxdesign/core@0.1.3
```

所有软件包都会以相同版本同时发布，因此建议将项目使用的每个 `@astryxdesign/*` 包统一升级到 `0.1.3`。

## 更新亮点

### 表格右键上下文菜单

Table 现在支持由插件贡献的上下文菜单。在列标题或行上点击右键，可以看到真正可执行的操作，例如升序、降序和清除排序，而不是浏览器默认菜单。插件通过现有的单元格转换机制增加操作，表格会合并所有已启用插件提供的菜单项，无须修改 Core 就能扩展菜单。

### 键盘导航

`TabList`、`TreeList`、`Toolbar`、`SegmentedControl` 和各类菜单现在遵循 WAI-ARIA APG 模式：单个 Tab 停靠点、方向键导航、Home/End、输入查找及移动焦点。新增的 `useListFocus`、`useGridFocus`、`useTypeahead`、`useKeyboardHint`、`useAnnounce` 等基础能力，帮助开发者构建自己的无障碍组合控件；新的 `VisuallyHidden` 基础组件则便于加入仅供屏幕阅读器读取的补充信息。

### 在 InputGroup 中组合输入控件

`Selector`、`MultiSelector`、`DateInput`、`TimeInput` 和 `Typeahead` 可以放在同一个 `InputGroup` 中，共享标签、描述与连贯的边框。

### 说明控件为何禁用

选择器、日期选择和文本输入组件可以通过 `disabledMessage` 显示提示，解释控件为什么不可用，同时保留键盘焦点，使键盘用户也能读到原因。

### 更方便的布局能力

`Stack`、`Grid` 和 `Center` 新增内边距、尺寸与滚动属性，常见页面框架不再需要内联 `style={{}}`。

### 更灵活地关闭 Popover

新增 `hasLightDismiss` 与 `hasEscapeDismiss` 属性，可用于需要明确操作才能关闭的浮层，例如新手引导提示。浮层动画也会遵循 `prefers-reduced-motion` 偏好。

### 其他更新

新增 **Kanban Board** 模板，以及博客 RSS 订阅源和纯文本（`.txt`）文章。

## 一项简单的破坏性变更

`hasAutoFocus` 属性已从 `DropdownMenu`、`ContextMenu` 和 `MoreMenu` 中移除。菜单现在打开时始终自动聚焦第一个选项，这是符合 APG 的行为。无需运行迁移，只需删除此前传入的该属性。

## 致谢

衷心感谢参与本次发布的贡献者：[@AKnassa](https://github.com/AKnassa)、[@arham766](https://github.com/arham766)、[@athz](https://github.com/athz)、[@cixzhang](https://github.com/cixzhang)、[@durvesh1992](https://github.com/durvesh1992)、[@ejhammond](https://github.com/ejhammond)、[@ernestt](https://github.com/ernestt)、[@harshavardhan194](https://github.com/harshavardhan194)、[@humbertovirtudes](https://github.com/humbertovirtudes)、[@IFAKA](https://github.com/IFAKA)、[@imdreamrunner](https://github.com/imdreamrunner)、[@josephfarina](https://github.com/josephfarina)、[@kentonquatman](https://github.com/kentonquatman)、[@mohitWeb-lab](https://github.com/mohitWeb-lab)、[@pollychen-lab](https://github.com/pollychen-lab) 和 [@thedjpetersen](https://github.com/thedjpetersen)。

同时感谢 [@aarongarciah](https://github.com/aarongarciah) 提供的无障碍反馈，以及推动文档站优化、充分利用新版本 Next.js 能力的 [@aurorascharff](https://github.com/aurorascharff)。

完整变更记录见 [v0.1.3 发布页面](https://github.com/meta/astryx/releases/tag/v0.1.3)。
