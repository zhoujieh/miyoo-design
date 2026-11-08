---
title: 'Astryx RichText：为表单提供完整的富文本输入能力'
description: '@astryxdesign/richtext 已正式稳定：基于 Lexical 的带标签富文本表单字段，能够继承 Astryx 主题并无损读写 Markdown。'
tags:
  - '版本发布'
  - '组件'
  - '无障碍'
---

`@astryxdesign/richtext` 现已成为 Astryx 的稳定软件包。它让表单获得真正的富文本输入字段：用户可以编写标题、列表、链接、表格和代码，应用则保存这些内容。自 v0.7.1 起，它与 `@astryxdesign/core` 使用相同的发布版本，并遵循一致的兼容性策略。

![在空白 Launch notes 富文本字段中编辑：工具栏样式菜单将首行设为 Q4 launch plan 标题；粗体按钮将 rich text 加粗；插入链接对话框为 every form 添加链接；随后切换为项目符号列表并输入 Feedback form 和 Release notes 两项。](/blog/introducing-astryx-richtext/richtext-toolbar.gif)

```bash
npm install @astryxdesign/richtext @astryxdesign/core
```

接着安装 0.52 版本的 `lexical` 与 `@lexical/*` 对等依赖（运行 `npm view @astryxdesign/richtext peerDependencies` 可查询完整清单）。和 Core 一样，RichText 提供预编译 CSS：只需在 Core 及主题 CSS 旁导入它的样式表。

```tsx
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css'; // or your theme's CSS
import '@astryxdesign/richtext/richtext.css';
```

```tsx
import {RichTextEditor, RichTextEditorToolbar} from '@astryxdesign/richtext';

<RichTextEditor
  label="Release notes"
  description="Capture formatted context for your team."
  toolbar={<RichTextEditorToolbar />}
  onChange={editorState => save(JSON.stringify(editorState.toJSON()))}
/>;
```

## 首先，它是一个表单字段

`RichTextEditor` 与 `TextArea` 一样，是具有标签的表单字段，支持描述、必填与可选状态、状态消息、只读与禁用、字符长度限制，以及与其他表单字段一致的边框和焦点轮廓。`RichTextView` 则使用相同的文字排版，以只读形式显示已保存内容。

![一个带描述和工具栏的 Launch notes 富文本字段，内容包括 Q4 launch plan 标题、带粗体与链接的段落、This week 标题下的项目符号列表与行内代码、包含 surfaces、owners 和 status 三列的表格，以及一个 tsx 代码块。](/blog/introducing-astryx-richtext/richtext-editor@2x.png)

存储的值是序列化为 JSON 的 Lexical 编辑器状态。将其传给 `RichTextEditor` 的 `defaultValue` 可以继续编辑，传给 `RichTextView` 的 `value` 则以只读方式显示。

## Markdown 双向转换，不丢失原始内容

`markdownToEditorStateJSON` 与 `editorStateJSONToMarkdown` 无需挂载编辑器，也可以在服务器端进行双向转换。导入 Markdown 后如果不做修改，导出得到的字节会与原文完全一致；即使修改一个段落，其他内容仍保留原来的写法，包括列表标记、转义字符、空白以及字符引用。

```ts
import {
  editorStateJSONToMarkdown,
  markdownToEditorStateJSON,
} from '@astryxdesign/richtext/markdown';

const editorState = markdownToEditorStateJSON(markdown); // pass to defaultValue
editorStateJSONToMarkdown(editorState) === markdown; // true until someone edits
```

## 阅读与编辑模式保持一致

同一份 RichText 文档，与 Astryx `Markdown` 渲染的结果应具有一致的字号层级、区块间距、内容宽度、列表标记和代码框架；浅色与深色模式、从左到右与从右到左的书写方向均适用。从 `Markdown` 切换到 `RichTextEditor` 时，区块的顺序与间距保持不变，编辑模式只增加表单字段外框。长代码行在两种模式下都会换行，手机用户无需横向滚动阅读。

![同一份 Markdown 文档上下展示两次：上方为带 Markdown 标签的阅读模式，包含 Release notes 标题、粗体、斜体、删除线、行内代码、链接和裸 URL，以及 What changed 标题；下方为带工具栏和表单边框的 RichText 编辑模式，内容与文字换行位置一致。](/blog/introducing-astryx-richtext/read-and-edit@2x.png)

## 与主题一致的工具栏

`RichTextEditorToolbar` 基于 Astryx 的 `Toolbar`、`Selector`、`ToggleButton` 和 `Dialog` 构建，自动继承主题。工具栏包括撤销与重做、段落和标题样式、列表和引用、粗体、斜体、下划线、删除线、行内代码及链接。空间不足时，工具栏通过滚动呈现，而不是把操作隐藏在菜单中。每个图标都可以通过主题替换，你也可以在 `endContent` 插槽中添加自己的控件。

## 基于 Lexical 构建

RichText 基于可扩展的文本编辑框架 [Lexical](https://lexical.dev)。你可以直接增加自己的节点、Markdown 转换器和 Lexical 插件；`onChange` 提供 Lexical 编辑器状态。RichText 在同一时间支持一个 Lexical 次版本，目前为 0.52，并通过 `^0.52.0` 对等依赖声明，因此由应用安装 Lexical，RichText 不会打包额外副本。

此前使用 `createMarkdownPlugin` 为 Astryx `Markdown` 扩展语法的插件，也可通过 `createRichTextExtension` 加入编辑器。插件节点在阅读模式下按 `Markdown` 渲染，在编辑模式下作为一个整体处理；尝试转换整个文档的插件会被拒绝并抛出 `RichTextExtensionError`。

## 无需重复实现的无障碍能力

屏幕阅读器会正确朗读编辑器：先读出字段标签，再告知这是多行文本框，让用户清楚自己正在输入的位置。整个工具栏支持键盘操作，方向键可以在按钮之间移动，无需鼠标。Tab 键会像文字处理软件一样用于缩进；按 Escape 后再按 Tab 可以把焦点移出编辑器，屏幕阅读器也会朗读这一操作提示，避免键盘用户被困住。任务列表中的复选框可以用键盘勾选，并被屏幕阅读器正确识别。按钮提示、链接对话框和编辑器通知都使用 Astryx 消息目录，因此能够和其他组件一样进行国际化。

## 开始使用

- 安装上述软件包和 Lexical 对等依赖。
- 阅读 [RichTextEditor 组件文档](/components/RichTextEditor)，也可以在已安装该包的项目中运行 `npx @astryxdesign/cli component RichTextEditor`。
- 在 [RichText Playground 演示](https://astryx.atmeta.com/storybook/?path=/story/richtext-richtexteditor--playground)中体验全部功能。
