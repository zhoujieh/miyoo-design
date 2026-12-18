# /apps/storybook

Storybook application for component development and visual documentation.

<!-- SYNC: When files in this directory change, update this document. -->

## How stories are organized

One shape, so a reader can guess where anything lives and the visual gate can
find it:

```
<Package>/<Component>/(Default | Theme Sheet | …)
<Package>/Hooks/<hook>
<Package>/Themes/<theme feature>
<Package>/Internationalization/<page>
A11y/<pattern or component>
```

- **`<Package>`** is `Core`, `Lab`, `Charts`, `Vega` or `RichText` — the package
  the thing ships from, never a category like "Components".
- **`Default` comes first.** The simplest honest use, and the first thing a
  builder sees.
- **`Theme Sheet` comes second** — every themeable target of that component, in
  every variant and state its `.doc.mjs` declares, on one page. It is the
  reference for theme authors and the surface the visual gate photographs under
  the probe theme, which is how a theming target is proven to still reach the
  pixels. A component whose sheet is missing a target has a target nothing can
  verify.
- **Hooks and theme-level features are not components** and do not sit beside
  them. Icon and indicator registries, `MediaTheme`, `CodeTheme` and the like
  live under `Themes/`.
- **An internationalization page** checks one locale behavior across several
  components, such as dates in Calendar, DateInput and Timestamp, so it sits in
  its package's `Internationalization/` group rather than beside one component.
- **A few groups are deliberate sub-groupings**, so their pages sit one level
  deeper: `Charts/Chrome/<Component>` for chart chrome, `Charts/Marks/<Mark>`
  for the marks a chart is built from, and `Lab/3DChart/` and
  `Lab/ChartTheming/`. The story-tree check allows these group names after any
  package.
- **Accessibility contract fixtures live under `A11y/`.** They are test
  fixtures the a11y audit and its browser specs open by story id, not component
  docs. Storybook ids lowercase titles, so `A11y/` and `a11y/` share ids, and
  the check accepts both.
- `.storybook/story-tree.test.ts` checks this shape against the built index,
  and CI runs it in `build-storybook` right after the build.

### A Theme Sheet must not pin its own theme

Render the component plainly and let the toolbar drive the theme. A story that
wraps itself in `<Theme theme={…}>` overrides the global, so the toolbar cannot
switch it and the visual gate can never probe it — the story becomes invisible
to exactly the testing it looks like it is helping with.

```tsx
// Good — the toolbar (and the gate) control the theme
export const ThemeSheet: Story = {
  name: 'Theme Sheet',
  render: () => (
    <>
      {VARIANTS.map(v => (
        <Badge key={v} variant={v}>
          {v}
        </Badge>
      ))}
    </>
  ),
};
```

| File                             | Role          | Purpose                                                                            |
| -------------------------------- | ------------- | ---------------------------------------------------------------------------------- |
| `.storybook/main.ts`             | Config        | Storybook Vite integration, preview build target, and shared workspace alias table |
| `.storybook/main.test.ts`        | Tests         | Source alias coverage and cold-clone config loading                                |
| `LOCAL_STARTUP_INVESTIGATION.md` | Investigation | Why local Storybook previews can appear before they are ready                      |
| `package.json`                   | Config        | Package dependencies and scripts                                                   |
| `tsconfig.json`                  | Config        | TypeScript compiler configuration                                                  |
| `vite.config.ts`                 | Config        | Vite bundler configuration with path aliases                                       |

## MiYoo 站内语言适配

- 官方 Storybook 调试器外壳保持英文。自有工具栏、示例内容、可读的示例名称和渲染后的参数说明使用共享站点词典；story ID、组件路径、API、类型、默认值和示例源码保留原文。
- `.storybook/localization.tsx` 复用原有预览容器，不插入布局节点。用户在 Controls 中改写字符串参数后，保守地保留自定义文案。原始 `play` 函数按其英文断言运行，完成后才呈现当前语言，保留组件状态。
- `.storybook/LocalizedDocs.tsx` 通过官方 DocsContainer 入口适配说明文字，不改 API／默认值／控件列，也不改标题锚点和源码。选择器与当前固定的 Storybook 版本一起维护，升级时需复验。
- `.storybook/manager.tsx` 使用官方 `sidebar.renderLabel` 入口改变显示名称，不改变索引路径。中英选择与同源站点同步。
- 中文 Core 运行时使用公开的 locale 导出；Vite 与 TypeScript 将该导出映射到仓库对应源文件，具体 locale 别名置于通用包别名之前。独立应用只读取源码词典，不依赖主站生成注册表。
- 构建并在本地启动静态服务后，运行 `node apps/storybook/scripts/collect-localization.mjs http://127.0.0.1:6006 artifacts/i18n/batch-7/storybook-content.json`，收集实际 CSF 和派生名称，并按与展示适配相同的选择器读取全部可达 Docs 页的真实文字节点；代码块和 API 列不进入正文清单。无内置浏览器时通过 `CHROMIUM_EXECUTABLE_PATH` 指定浏览器。
- 运行主站翻译审计时附加 `--storybook-content=artifacts/i18n/batch-7/storybook-content.json`，将这些自动生成内容纳入缺口清单。词典覆盖率不能替代浏览器抽测。
- 专用技术验证用例按已确认边界保留原文：A11y 组、CalendarHydration、ChartStreamPerf／CodeEditorPerf、Markdown parity 渲染一致性测量、Readiness 验证、RTL 行为探针和明确的视觉基线。`storybookPolicy.mjs` 同时供展示和审计使用；普通示例的 `play` 或 `no-visual` 标签本身不构成排除依据。共享 helper 仍按普通示例审校，专用用例的源数据和断言不改写。
- 常规构建扫描可读取 `dist/index.json` 区分这些技术用例；这不构成渲染完成证明。完整内容清单仍需上面的浏览器收集命令及 `--storybook-content` 参数。
