// Copyright (c) Meta Platforms, Inc. and affiliates.

/** Chinese summaries for the human-facing reference pages in Astryx 0.7.11. */
export const referenceZhCN: Record<string, string> = {
  'AppShell is the page shell for an application. It provides slots for top navigation, side navigation, banners, and main content. Use it as the root wrapper for every page. It handles responsive mobile navigation and skip-to-content automatically. Configure side nav collapse on SideNav with its collapsible prop.':
    'AppShell 是应用的页面外壳，提供顶部导航、侧边导航、横幅和主内容插槽。将它用作每个页面的根容器；它会自动处理响应式移动导航和“跳转到内容”功能。通过 SideNav 的 `collapsible` 属性设置侧边导航的折叠行为。',
  'Maintains a fixed width-to-height ratio for its children as its container resizes. Use it for media containers like videos, images, thumbnails, or any content that needs consistent proportions. It takes its width from the container and derives its height from the ratio, so it needs an ancestor with a definite width.':
    '容器尺寸变化时，仍让子内容保持固定的宽高比。适用于视频、图片、缩略图等需要稳定比例的媒体容器。组件宽度取决于容器，并按比例计算高度，因此祖先元素需要有明确宽度。',
  'Avatar represents a person or team with a profile photo, initials, or a default icon. Use it in comment headers, contact lists, chat messages, user cards, and anywhere you need to identify someone visually.':
    'Avatar 使用头像照片、姓名首字母或默认图标表示个人或团队。可用于评论标题、联系人列表、聊天消息、用户卡片，以及其他需要直观识别对象的场景。',
  'AvatarGroup displays multiple avatars in an overlapping row with an optional overflow indicator. Uses a compositional API: pass Avatar children directly so each Avatar can carry its own props (status dots, click handlers, etc.).':
    'AvatarGroup 将多个头像以重叠横排的方式展示，并可显示溢出数量。它采用组合式 API：直接传入 Avatar 子元素，让每个 Avatar 保留自己的属性（例如状态点和点击处理函数）。',
  'AvatarGroupOverflow appears at the end of an AvatarGroup to summarize people who are not shown individually. Use it when a group is sliced to a small number of visible avatars but the hidden count still matters.':
    'AvatarGroupOverflow 显示在 AvatarGroup 末尾，用来概括未单独展示的成员数量。适用于只展示少量头像、但仍需告知隐藏人数的场景。',
  'Badge highlights a status or category at a glance. Use it sparingly: only when a value represents a distinct state (Active, Failed) or a grouping tag (Engineering, Design). Most metadata (dates, durations, counts, descriptions) should be plain description text, not badges.':
    'Badge 用于快速突出状态或类别。请谨慎使用：仅当内容表示明确状态（如 Active、Failed）或分组标签（如 Engineering、Design）时使用。日期、时长、数量和说明等大多数元数据应使用普通描述文本，而不是徽标。',
  'Banner shows a persistent message at the top of a page or section. Use it for form errors, system updates, maintenance notices, or success confirmations that the user needs to see until they act on it.':
    'Banner 在页面或区块顶部显示持续提示。适用于表单错误、系统更新、维护通知或成功确认等需要用户看到并采取行动的信息。',
  'BreadcrumbItem represents one destination, action, current location, or sibling-menu trigger inside a Breadcrumbs trail.':
    'BreadcrumbItem 表示 Breadcrumbs 路径中的一个目的地、操作、当前位置或同级菜单触发器。',
  'Breadcrumbs show a trail of links from the root to the current page. Use them at the top of detail pages, settings panels, or anywhere the user needs to see where they are and navigate back up.':
    'Breadcrumbs 展示从根级页面到当前页面的链接路径。适用于详情页、设置面板顶部，以及用户需要了解当前位置并返回上级的场景。',
  'Button triggers an action when clicked. Use it for form submissions, confirmations, navigation, or any interaction that needs a clear call to action.':
    'Button 在点击时触发操作。适用于表单提交、确认操作、导航，以及其他需要明确行动入口的交互。',
  'ButtonGroup joins related actions into a single connected control. Use it when multiple buttons represent related choices or operations that belong together visually, like copy/cut/paste, or undo/redo.':
    'ButtonGroup 将相关操作组合成一个连贯控件。适用于多个按钮表示彼此相关且视觉上应成组的选择或操作，例如复制/剪切/粘贴、撤销/重做。',
  'Calendar lets the user pick a date or date range from a month grid. Use it in booking flows, scheduling UIs, date filters, or anywhere the user needs to see surrounding dates for context.':
    'Calendar 让用户在月历网格中选择日期或日期范围。适用于预订流程、排期界面、日期筛选，以及需要查看相邻日期作为上下文的场景。',
  "Card is a bordered, elevated container for discrete, self-contained items: things you could reorder, remove, or interact with independently. Cards are NOT the default layout tool. Most content groups don't need a container at all; spacing and alignment create visual grouping naturally. Only reach for a Card when items need clear interaction boundaries or visual comparison in a grid.":
    'Card 是带边框和层级效果的容器，用于承载独立完整的项目，例如可重新排序、移除或单独交互的内容。Card 不应作为默认布局工具：大多数内容分组无需额外容器，通过间距和对齐即可形成视觉分组。只有在项目需要清晰的交互边界或网格对比时才使用 Card。',
  'Carousel scrolls a row of items horizontally when they overflow the available width. Use it for card grids, image galleries, product lists, or any set of items that should be browsable without taking up the full page.':
    'Carousel 在一行项目超出可用宽度时提供横向滚动。适用于卡片网格、图片集、商品列表，以及需要浏览但不应占满整页的内容集合。',
  'Center aligns content to the middle of its container. Use it for empty states, loading screens, login forms, or any content that should sit in the center of the available space.':
    'Center 将内容对齐到容器中央。适用于空状态、加载页面、登录表单，以及需要放在可用区域中心的内容。',
  'CheckboxInput toggles a single on/off value. Use it for settings like "Enable notifications", terms acceptance, or opt-in choices. For multiple checkboxes in a group, use CheckboxList instead.':
    'CheckboxInput 切换单个开/关值。适用于“启用通知”、接受条款或选择加入等设置。需要一组复选框时，请改用 CheckboxList。',
  'CheckboxList shows a small group of checkboxes so users can turn several options on or off at once. Place it in settings pages, filter panels, or forms where every choice should be visible without scrolling. For a single standalone checkbox (like "I agree to the terms"), use CheckboxInput instead. If only one option can be picked, use RadioList. If the list is long enough to need searching or scrolling, use MultiSelector instead.':
    'CheckboxList 展示一小组复选框，让用户同时开启或关闭多个选项。适用于设置页、筛选面板或无需滚动即可看到所有选项的表单。单独的复选框（如“我同意条款”）请使用 CheckboxInput。只能选一项时使用 RadioList；选项过多、需要搜索或滚动时使用 MultiSelector。',
  'Citations display inline references to external sources. Use them to attribute information within AI-generated responses, articles, or anywhere provenance and source links are needed.':
    'Citations 以内联形式展示外部来源引用。适用于 AI 生成的回复、文章，或任何需要标注信息出处并提供来源链接的内容。',
  'An interactive card for navigation or action targets. Nested interactive elements work independently.':
    '可交互卡片，用作导航目标或操作入口。卡片内部的交互元素仍可独立工作。',
  'Code marks short inline references such as function names, variables, file paths, and command-line flags. Use CodeBlock for standalone or multi-line snippets.':
    'Code 用于标记内联的短引用，例如函数名、变量、文件路径和命令行标记。独立或多行代码片段请使用 CodeBlock。',
  'CodeBlock renders syntax-highlighted code with line numbers, a copy button, and optional collapsible sections. Use CodeBlock for multi-line snippets like source files, terminal commands, and configuration examples. Use Code for inline references to function names, variables, or CLI flags within body text.':
    'CodeBlock 展示带语法高亮和行号的代码，并提供复制按钮及可选的折叠区块。适用于多行代码片段，例如源文件、终端命令和配置示例。正文中的函数名、变量或 CLI 标记等内联引用请使用 Code。',
  'Collapsible hides and reveals content behind a trigger button. Use it in settings panels, FAQ pages, or detail views to keep the page scannable while letting users drill into the details they care about. Wrap multiple collapsibles in CollapsibleGroup for accordion behavior. For custom collapsible components, use the `useCollapsible` hook directly (`astryx hook useCollapsible`).':
    'Collapsible 通过触发按钮隐藏或展开内容。适用于设置面板、常见问题页或详情视图，让页面易于浏览，同时允许用户查看感兴趣的细节。要实现手风琴效果，可将多个 Collapsible 放入 CollapsibleGroup。自定义折叠组件时，可直接使用 `useCollapsible` hook（`astryx hook useCollapsible`）。',
  'CommandPalette is a searchable dialog for quick access to commands, navigation, and actions. Use it as a keyboard-driven launcher powered by SearchSource for filtering and selection.':
    'CommandPalette 是可搜索的对话框，可快速访问命令、导航和操作。它使用 SearchSource 进行筛选和选择，适合作为键盘驱动的启动器。',
  'A right-click context menu that appears at the cursor position. Use to provide contextual actions for specific elements or regions without cluttering the UI with visible buttons.':
    '在光标位置打开的右键上下文菜单。可为特定元素或区域提供上下文操作，避免在界面中堆叠可见按钮。',
  'DateInput lets the user type or pick a date from a calendar popover. Use it for scheduling, deadlines, booking dates, or any form field that needs a specific calendar date.':
    'DateInput 允许用户输入日期，或从日历弹层中选择日期。适用于排期、截止日期、预订日期，以及其他需要指定日历日期的表单字段。',
  'DateRangeInput lets users select a start and end date from a dual-month calendar popover. Use it for filtering data by time period, report generation, analytics dashboards, and booking flows.':
    'DateRangeInput 让用户在双月日历弹层中选择开始和结束日期。适用于按时间范围筛选数据、生成报告、分析仪表板和预订流程。',
  'Dialog displays a modal overlay that blocks interaction with the page until the user responds. Use it for delete confirmations, edit forms, terms acceptance, or any decision that should not be skipped.':
    'Dialog 显示模态浮层，在用户作出响应前阻止与页面的交互。适用于删除确认、编辑表单、接受条款，以及其他不应跳过的决策。',
  'A dropdown selector for choosing a single value from a list of options. Supports labels, validation, descriptions, and required/optional states. Use it in forms and settings when presenting a moderate number of options.':
    '下拉选择器，用于从选项列表中选择一个值。支持标签、校验、说明以及必填/选填状态。表单或设置中选项数量适中时可使用。',
  'A table-of-contents sidebar for documentation pages, help centers, wikis, and long settings pages. Use it for navigation within a single page, not for app routes. Features a sliding indicator track that animates to the active heading. Each link is in the normal Tab order, and Enter/Space activate.':
    '用于文档页、帮助中心、Wiki 和长设置页的目录侧栏。它用于单页内导航，而非应用路由导航。滑动指示轨道会动画定位到当前标题；每个链接都按常规 Tab 顺序聚焦，并可通过 Enter/Space 激活。',
  'A horizontal list that automatically hides items when they exceed the available width. Use OverflowList for breadcrumbs, toolbars, tag lists, or any row that needs to collapse gracefully at smaller sizes.':
    '横向列表在项目超出可用宽度时自动隐藏部分项目。适用于面包屑、工具栏、标签列表，以及需要在小屏幕上优雅收缩的横向内容。',
  'Pagination lets users step through pages of content. Place it below a table, list, or card grid so users can move forward and backward through results. Pick a variant to match the context: numbered pages for data tables, a count for large lists, compact for tight spaces, or dots for carousels.':
    'Pagination 让用户逐页浏览内容。将其放在表格、列表或卡片网格下方，以便前后翻阅结果。根据场景选择样式：数据表用页码，大型列表用数量提示，空间有限时用紧凑样式，轮播则用圆点。',
  'A click-triggered overlay anchored to a button or trigger element. Use it for secondary actions, inline confirmations, or supplementary information that does not warrant a full dialog. For hover previews use HoverCard, for brief helper text use Tooltip. Under a finger (a coarse primary pointer), it is presented like a native popover: it grows out of its trigger and shrinks back into it on the theme’s motion tokens; with reduced motion it cross-fades, opacity only, in 200 ms or less.':
    '由点击触发、锚定在按钮或其他触发元素上的浮层。适用于次要操作、内联确认，或无需使用完整对话框的补充信息。悬停预览请用 HoverCard，简短辅助文本请用 Tooltip。在手指等粗指针设备上，它会像原生弹层一样从触发器展开并收回，动画遵循主题动效令牌；启用减少动态效果时，只进行不超过 200 毫秒的透明度交叉淡化。',
  'A group of options where only one can be selected at a time. All options are visible at once, making it easy to compare choices. Use it when users need to pick one option from a small set.':
    '一组选项中只能选择一项。所有选项会同时显示，便于比较。需要用户从少量选项中选择一项时使用。',
  'Provides a native scroll viewport and a real observed content box. The viewport enters the tab order only while a requested logical axis is effectively scrollable, and containment applies only to effective axes.':
    '提供原生滚动视口和实际观测到的内容框。只有请求的逻辑轴确实可滚动时，视口才会进入 Tab 顺序；滚动约束也只作用于有效滚动轴。',
  'Section is the correct way to create page regions and group related content on a page. Use it for settings groups, form sections, sidebar areas, or any time you need visual separation between parts of a page. If you are tempted to use a Card for a page section, use Section instead.':
    'Section 用于创建页面区域并归组相关内容。适用于设置组、表单区块、侧栏区域，以及其他需要在页面中划分视觉区域的场景。若你打算用 Card 来划分页面区块，请改用 Section。',
  'A segmented button group that allows users to make a single selection from a small set of mutually exclusive options. Use SegmentedControl when all options should be visible at once and the selection controls a value or mode, not page navigation.':
    '分段按钮组，允许用户从少量互斥选项中选择一项。当所有选项都应同时可见，且选择用于控制数值或模式而非页面导航时，使用 SegmentedControl。',
  'A card that toggles between selected and unselected states with an accent border. For navigation use ClickableCard.':
    '可在选中和未选中状态间切换、并以强调色边框标识的卡片。用于导航时请使用 ClickableCard。',
  'A sidebar navigation component for organizing application pages with sections, nested items, and icons. Use SideNav as the primary navigation when an app has 5 or more destinations or requires hierarchical grouping.':
    '侧边导航组件，可通过区块、嵌套项目和图标组织应用页面。当应用有 5 个或更多目的地，或需要层级分组时，可将 SideNav 用作主导航。',
  'An animated shimmer placeholder that previews the shape of content while it loads. Use it to build loading screens that match the layout of the real content. For content with unknown dimensions, use Spinner instead.':
    '带有动画闪烁效果的占位符，可在内容加载时预览其形状。可用它构建与实际内容布局相符的加载界面。内容尺寸未知时请改用 Spinner。',
  'An animated loading indicator for processes with unknown duration, such as data fetching or form submission. Supports visible labels, multiple sizes, and a dark background variant. For content with known dimensions, use Skeleton instead.':
    '用于时长未知的操作（如获取数据或提交表单）的动画加载指示器。支持可见标签、多种尺寸和深色背景样式。内容尺寸已知时请改用 Skeleton。',
  'Stack arranges items in a row or column with consistent spacing. Use the gap prop to control the space between items.':
    'Stack 以统一间距将项目排成行或列。使用 `gap` 属性控制项目之间的间距。',
  'A small colored dot that communicates status like online/offline presence or severity levels. Supports five semantic variants and an optional pulse animation. Always pair with a visible text label, as color alone should not carry meaning.':
    '用小型彩色圆点传达在线/离线状态或严重程度。支持五种语义样式和可选的脉冲动画。始终搭配可见文本标签，不能只依靠颜色传递含义。',
  'TabList provides tab-style navigation for organizing content into categorized sections. Use it to let users switch between related views without leaving the page. A strip narrower than its tabs scrolls horizontally and keeps the selected tab in view.':
    'TabList 提供标签式导航，将内容组织成不同类别。用户可在相关视图间切换而无需离开当前页面。当标签栏宽度不足时，可横向滚动并保持选中标签可见。',
  'Table displays structured data in rows and columns with consistent dimensionality. It supports rich cell content, sorting, selection, pagination, and column management through a composable plugin system. Use Table for data sets with uniform structure; for simpler or inconsistent data, consider a list or card layout instead.':
    'Table 以行和列展示结构统一的数据。它通过可组合的插件系统支持丰富单元格内容、排序、选择、分页和列管理。结构一致的数据集适合使用 Table；数据较简单或结构不一致时，可考虑列表或卡片布局。',
  'Text renders styled body text and headings from the theme. Use Text with a semantic type for body copy, labels, and captions, and Heading for section titles that output the correct h1–h6 element.':
    'Text 使用主题样式渲染正文和标题。正文、标签和说明文字可通过语义类型配置 Text；区块标题请使用 Heading，以输出正确的 h1–h6 元素。',
  'TextArea is a multi-line text input for collecting longer-form content like comments, descriptions, or messages. Use it when the expected input spans multiple lines. For shorter, single-line values, use TextInput.':
    'TextArea 是多行文本输入框，用于收集评论、描述或消息等较长内容。预期输入跨越多行时使用它；较短的单行内容请使用 TextInput。',
  'TextInput collects short-form text like names, emails, or search queries. Use it for single-line values where the expected input is brief. Pair it with validation status to guide users through required or formatted fields.':
    'TextInput 用于收集姓名、电子邮箱或搜索词等简短文本。预期输入较短且单行时使用它，并搭配校验状态引导用户填写必填字段或符合格式要求的内容。',
  'Thumbnail displays a compact, square preview of an image attachment. It shows a shimmer effect while uploading, the image on success, and a placeholder icon when no source is set. Use it in chat composers, file upload lists, or anywhere you need a small image preview with optional remove and click actions.':
    'Thumbnail 以紧凑的正方形预览图片附件。上传时显示闪烁占位效果，成功后显示图片，未设置来源时显示占位图标。适用于聊天输入区、文件上传列表，以及需要小型图片预览并可选支持移除或点击操作的场景。',
  "TimeInput uses a browser/OS time picker on coarse pointers by default and Astryx's typed field on fine pointers. It converts values to a standard format and supports arrow-key adjustment on the typed surface. Use it in forms, scheduling flows, or any interface where users need to select a specific time.":
    'TimeInput 默认在粗指针设备上使用浏览器/操作系统的时间选择器，在精细指针设备上使用 Astryx 输入字段。它会将值转换为标准格式，并支持在文本输入界面通过方向键调整。适用于表单、排期流程及其他需要选择具体时间的界面。',
  'Timestamp formats a date or time value into human-readable text. Use it to show when something was created, updated, or is scheduled; picking relative for recency, absolute for precision, or auto to let the component decide.':
    'Timestamp 将日期或时间值格式化为易读文本。可用于显示内容的创建、更新时间或计划时间；可选择相对时间突出新近程度、绝对时间确保精确，或由组件自动决定。',
  'ToggleButton switches between selected and unselected states to represent a persistent on/off choice. Use it standalone for binary actions like bold, mute, or favorite, or inside a ToggleButtonGroup for single-select or multi-select toolbar controls.':
    'ToggleButton 在选中和未选中状态间切换，用于表示持续的开关选择。可独立用于加粗、静音或收藏等二元操作，也可放入 ToggleButtonGroup，作为工具栏中的单选或多选控件。',
  'Token is a small, inline element for representing discrete pieces of associated data, like tags, categories, or selections. Use it to label content, show active filters, or represent removable items like selected recipients in a compose field.':
    'Token 是用于表示离散关联数据（如标签、类别或选项）的内联小元素。可用于标注内容、显示生效中的筛选条件，或表示可移除的项目（例如撰写区域中选中的收件人）。',
  'Tokenizer is a multi-select input that lets users search, select, and manage multiple items displayed as removable chips. Use it when users need to build a set of selections from a searchable data source, like adding team members, applying tags, or choosing filters.':
    'Tokenizer 是多选输入框，允许用户搜索、选择和管理多个项目，并将其显示为可移除的标签。适用于从可搜索数据源构建选项集合，例如添加团队成员、应用标签或选择筛选条件。',
  'Toolbar is a horizontal bar with left, center, and right areas. Use it for contextual actions within a content area (above a table, inside a card, or in a panel), not as a page-level header. Set the size once on the toolbar and all buttons, inputs, and tabs inside it match automatically.':
    'Toolbar 是包含左、中、右区域的横向工具栏。用于内容区域中的上下文操作（如表格上方、卡片内部或面板中），不用于页面级标题栏。只需设置一次工具栏尺寸，其中的按钮、输入框和标签就会自动保持一致。',
  'A short text hint that appears on hover or focus, anchored to a trigger element. Use it to describe icon-only buttons, show the full text of truncated labels, or provide supplementary context without cluttering the UI.':
    '简短文本提示，在悬停或聚焦时锚定于触发元素显示。可用于说明仅图标按钮、展示被截断标签的完整文本，或提供补充上下文而不让界面显得杂乱。',
  'TopNav is a horizontal navigation bar for product-level navigation in application headers. Use TopNav for 5 or fewer always-visible navigation items, or minimal navigation paired with search and controls. For complex navigation hierarchies, use a sidebar; to filter content, use tabs or filter buttons instead.':
    'TopNav 是用于应用标题区域、支持产品级导航的横向导航栏。适合放置 5 个以内始终可见的导航项，或与搜索和控件搭配的简洁导航。复杂导航层级请使用侧边栏；筛选内容请改用标签或筛选按钮。',
  'An expandable tree structure for displaying hierarchical data with branch connector lines. Use it for file explorers, nested category browsers, or any interface that visualizes parent-child relationships.':
    '可展开的树形结构，通过分支连接线展示层级数据。适用于文件浏览器、嵌套类别浏览器，以及其他需要呈现父子关系的界面。',
  'A searchable input for selecting a single item from a large or dynamic dataset. Results appear as the user types, with support for async data sources, debounced search, and custom item rendering. Use it when the option list is too large for a Selector dropdown.':
    '可搜索输入框，用于从大型或动态数据集中选择单个项目。用户输入时显示结果，并支持异步数据源、延迟搜索和自定义项目渲染。选项数量过多、不适合放入 Selector 下拉菜单时使用。',
  'Renders content in the accessibility tree while hiding it visually. Use for accessible names on icon-only controls, aria-live announcement regions, and supplementary screen-reader context.':
    '让内容在视觉上隐藏，同时保留在无障碍树中。适用于为仅图标控件提供无障碍名称、创建 `aria-live` 播报区域，以及补充屏幕阅读器上下文。',
  'PowerSearch is a structured filter bar where each token represents a field, operator, and value. Use it for complex multi-dimensional filtering when users need to combine multiple search criteria. For simple single-field search, use a text input instead.':
    'PowerSearch 是结构化筛选栏，每个条件项由字段、运算符和值组成。用户需要组合多个搜索条件进行复杂多维筛选时使用；简单的单字段搜索请使用文本输入框。',
  "ProgressBar is a horizontal bar showing the completion progress of a task. Use it for operations where the duration is known, or as an animated indicator when progress can't be calculated. Supports semantic color variants, value labels, and custom formatting.":
    'ProgressBar 以横向进度条展示任务完成情况。适用于时长明确的操作，也可在无法计算进度时用作动画指示器。支持语义颜色样式、数值标签和自定义格式。',
  'A chat interface family of composable primitives for building AI and human chat experiences. Combine ChatLayout, ChatMessageList, ChatMessage, bubbles, system messages, tool calls, tokenized text, and ChatComposer to assemble complete conversations without reimplementing sender-aware layout, density, scrolling, or composer behavior.':
    '一组可组合的聊天界面基础组件，用于构建 AI 与人工聊天体验。组合 ChatLayout、ChatMessageList、ChatMessage、消息气泡、系统消息、工具调用、标记化文本和 ChatComposer，即可构建完整会话，无需重新实现区分发送者的布局、密度、滚动或输入区行为。',
  'ChatLayout is the layout shell for full-page chat interfaces. It renders messages in normal page flow and docks the composer to the bottom with a frosted glass blur layer. Set the density prop to control spacing; it defaults to balanced. Use it to wrap ChatMessageList and ChatComposer for a complete chat experience with built-in auto-scroll and a scroll-to-bottom button.':
    'ChatLayout 是整页聊天界面的布局外壳。消息按普通页面流排布，输入区则通过毛玻璃模糊层固定在底部。使用 `density` 属性控制间距，默认值为 balanced。可用它包裹 ChatMessageList 和 ChatComposer，获得内置自动滚动和“滚动到底部”按钮的完整聊天体验。',
  'A multi-line text input for collecting longer-form content like comments, descriptions, or messages. Use it when the expected input spans multiple lines. For shorter, single-line values, use TextInput.':
    '多行文本输入框，用于收集评论、描述或消息等较长内容。预期输入跨越多行时使用；较短的单行内容请使用 TextInput。',
  'A form input for numeric values with built-in validation, min/max constraints, and step controls. Use NumberInput for quantities, measurements, percentages, and similar inputs.':
    '数值表单输入框，内置校验、最小值/最大值约束和步进控件。适用于数量、测量值、百分比等数字输入。',
  'A draggable control for selecting a numeric value or range within defined bounds. Supports single value and range selection, tick marks, custom value formatting, and vertical orientation.':
    '可拖动控件，用于在指定范围内选择数值或区间。支持单值和范围选择、刻度、自定义数值格式及垂直方向。',
  'A date or time value formatted into human-readable text. Use it to show when something was created, updated, or is scheduled; choosing relative for recency, absolute for precision, or auto to let the component decide.':
    '将日期或时间值格式化为易读文本。可用于显示创建、更新时间或计划时间；可选择相对时间突出新近程度、绝对时间确保精确，或由组件自动决定。',
  'A persistent message at the top of a page or section. Use it for form errors, system updates, maintenance notices, or success confirmations that the user needs to see until they act on it.':
    '在页面或区块顶部显示持续提示。适用于表单错误、系统更新、维护通知或成功确认等需要用户看到并采取行动的信息。',
  'A chat message-entry shell that coordinates a controlled or uncontrolled draft, a default token-capable input and send/stop action, and optional drawer, header, footer, and status content. Custom inputs and send controls can join the same value, submission, disabled, stop, and focus contract through useChatComposerContext().':
    '聊天消息输入区外壳，负责协调受控或非受控草稿、默认支持 Token 的输入框和发送/停止操作，并提供可选抽屉、标题、页脚和状态内容。自定义输入框和发送控件可通过 `useChatComposerContext()` 接入相同的值、提交、禁用、停止和焦点约定。',
  'A modal overlay that blocks interaction with the page until the user responds. Use it for delete confirmations, edit forms, terms acceptance, or any decision that should not be skipped.':
    '模态浮层会在用户作出响应前阻止与页面的交互。适用于删除确认、编辑表单、接受条款，以及其他不应跳过的决策。',
  'A searchable dialog for quick access to commands, navigation, and actions. Use it as a keyboard-driven launcher powered by SearchSource for filtering and selection.':
    '可搜索的对话框，用于快速访问命令、导航和操作。它由 SearchSource 提供筛选与选择能力，适合作为键盘驱动的启动器。',
  'A dropdown selector for choosing one value from a list, with search, validation, descriptions, and required/optional states. Use it in forms and settings when presenting a moderate number of options.':
    '下拉选择器，用于从列表中选择一个值，并支持搜索、校验、说明及必填/选填状态。表单或设置中选项数量适中时可使用。',
  'A control for selecting a single value from a short list when all options should be visible at once.':
    '从较短选项列表中选择一个值的控件，适用于所有选项都应同时可见的场景。',
  'A brief, non-blocking notification to confirm an action or present temporary information. Use it when the user needs feedback but not a decision, such as saving, deleting, or changing a status.':
    '简短、非阻塞的通知，用于确认操作或展示临时信息。用户需要获得反馈但无需作出决定时使用，例如保存、删除或更改状态后。',
  'A small inline element for representing discrete pieces of associated data, like tags, categories, or selections. Use it to label content, show active filters, or represent removable items like selected recipients in a compose field.':
    '用于表示离散关联数据（如标签、类别或选项）的内联小元素。可用来标注内容、显示生效中的筛选条件，或表示可移除的项目（例如撰写区域中选中的收件人）。',
  'A composable combobox engine providing a bare input, search, keyboard navigation, and a styled result dropdown. It renders no input wrapper, border, or selected-value token. Typeahead and Tokenizer compose it for standard fields.':
    '可组合的组合框引擎，提供基础输入框、搜索、键盘导航和带样式的结果下拉列表。它本身不渲染输入框包装层、边框或已选值 Token；Typeahead 和 Tokenizer 会组合它构建标准字段。',
  'A horizontal navigation bar for product-level navigation in application headers. Use TopNav for 5 or fewer always-visible navigation items, or minimal navigation paired with search and controls. For complex navigation hierarchies, use a sidebar; to filter content, use tabs or filter buttons instead.':
    '用于应用标题区域、支持产品级导航的横向导航栏。适合放置 5 个以内始终可见的导航项，或与搜索和控件搭配的简洁导航。复杂导航层级请使用侧边栏；筛选内容请改用标签或筛选按钮。',
  'A structured filter bar where each token represents a field, operator, and value. Use it for complex multi-dimensional filtering when users need to combine multiple search criteria. For simple single-field search, use a text input instead.':
    '结构化筛选栏，每个条件项由字段、运算符和值组成。用户需要组合多个搜索条件进行复杂多维筛选时使用；简单的单字段搜索请使用文本输入框。',
  "A horizontal bar showing the completion progress of a task. Use it for operations where the duration is known, or as an animated indicator when progress can't be calculated. Supports semantic color variants, value labels, and custom formatting.":
    '横向进度条，用于显示任务完成进度。适用于时长明确的操作，也可在无法计算进度时用作动画指示器。支持语义颜色样式、数值标签和自定义格式。',
  'A table-of-contents sidebar for documentation pages, help centers, wikis, and long settings pages. Use it for navigation within a single page, not for app routes.':
    '用于文档页、帮助中心、Wiki 和长设置页的目录侧栏。它适用于单页内导航，不用于应用路由导航。',
  'A compact, square preview of an image attachment. It shows a shimmer effect while uploading, the image on success, and a placeholder icon when no source is set.':
    '以紧凑的正方形预览图片附件。上传时显示闪烁占位效果，成功后显示图片，未设置来源时显示占位图标。',
  'A searchable input for selecting a single item from a large or dynamic dataset. Results appear as the user types, with support for async data sources, debounced search, and custom item rendering.':
    '可搜索输入框，用于从大型或动态数据集中选择单个项目。用户输入时显示结果，并支持异步数据源、延迟搜索和自定义项目渲染。',
  'A switch for an on/off setting that takes effect immediately. Supports labels, descriptions, loading states, and validation. Use it for settings or preferences that apply instantly; use a checkbox for changes that require form submission.':
    '用于即时生效开关设置的切换控件。支持标签、说明、加载状态和校验。适用于立即应用的设置或偏好；需要提交表单才生效的变更请使用复选框。',
  'A bar that shows progress through a sequence of steps. Use it for multi-step forms, onboarding flows, or checkout processes where users need to see their position and the steps ahead. It renders as an ordered list, not a navigation landmark.':
    '展示一系列步骤进度的控件。适用于多步骤表单、引导流程或结账流程等用户需要了解当前位置和后续步骤的场景。它渲染为有序列表，而不是导航地标。',
  'Getting Started': '快速开始',
  'Add the design system to your project and start building.':
    '将设计系统添加到项目中，并开始构建界面。',
  'Quick Start with AI': '使用 AI 快速开始',
  'Paste this into your AI coding tool and let it handle the setup:':
    '将以下内容粘贴到 AI 编码工具中，让它完成初始化：',
  'Then give it a look. Every app gets a theme whether or not anyone picks one, so it is worth one question at setup rather than revisiting screens later that were built around the wrong look:':
    '接下来确定应用的视觉风格。无论用户是否主动选择，每个应用都会使用一个主题；因此最好在初始化时先问清楚，避免之后再返工那些基于错误风格构建的页面：',
  Install: '安装',
  'Astryx requires React 19 or later: `react` and `react-dom` >= 19.0.0 are peer dependencies of `@astryxdesign/core`.':
    'Astryx 需要 React 19 或更高版本：`react` 和 `react-dom` >= 19.0.0 是 `@astryxdesign/core` 的 peer dependency。',
  'Add the core package and its `@stylexjs/stylex` peer dependency, plus a theme and the CLI.':
    '添加核心包及其 `@stylexjs/stylex` peer dependency，并安装一个主题和 CLI。',
  Upgrade: '升级',
  'Upgrade every Astryx package your app lists in one command, to the same release. Each theme names the exact Core release it works with, so a theme left on an older release no longer matches the new Core.':
    '使用一条命令将应用列出的所有 Astryx 软件包升级到同一版本。每个主题都会指定兼容的 Core 版本，因此主题若停留在旧版本，就无法与新 Core 匹配。',
  'Install once, use everywhere': '安装一次，随处使用',
  'Project, global, or both: {@link generic:project-global-or-both}. Everything else about global mode: {@link namespace:global}.':
    '可只在项目中安装、全局安装，或两者都安装：{@link generic:project-global-or-both}。全局模式的其他说明：{@link namespace:global}。',
  'Add base CSS and a theme': '添加基础 CSS 和主题',
  'Import the reset and base styles in your global CSS. Then run `{@command theme add neutral}`; the generated app module imports the theme’s production CSS and font CSS.':
    '在全局 CSS 中导入 reset 和基础样式。然后运行 `{@command theme add neutral}`；生成的应用模块会导入主题的生产 CSS 和字体 CSS。',
  'Run `{@command theme list}` to see every theme.':
    '运行 `{@command theme list}` 查看所有主题。',
  'These stylesheets are cascade-layered: the reset loads in @layer reset and component styles in @layer astryx-base. If your project has existing global CSS, a legacy reset, or Tailwind, declare the layer order explicitly and assign every stylesheet to a layer deliberately: unlayered styles and later layers both override astryx-base regardless of specificity. Before building screens, read the two cascade layer sections of {@link generic:migration-setup}.':
    '这些样式表使用级联层：reset 加载在 @layer reset 中，组件样式加载在 @layer astryx-base 中。如果项目已有全局 CSS、旧版 reset 或 Tailwind，请明确声明层顺序，并为每个样式表指定所属层：无层样式和更靠后的层都会覆盖 astryx-base，且不受优先级影响。开始构建页面前，请阅读 {@link generic:migration-setup} 中关于级联层的两个章节。',
  'Run {@link generic:use-a-theme} for the full theming guide.':
    '完整主题指南请参阅 {@link generic:use-a-theme}。',
  'Add your first component': '添加第一个组件',
  'Import each component from its own entry, the path `{@command component <Name>}` prints. This keeps bundles small and makes intent clear.':
    '从组件各自的入口导入组件；入口路径可通过 `{@command component <Name>}` 查看。这样可以保持构建包精简，并让代码意图更清晰。',
  'Customize with StyleX': '使用 StyleX 自定义样式',
  'Astryx components support various styling solutions, from plain CSS and `className` to Tailwind and CSS-in-JS. See {@link namespace:styling} for the full guide. Astryx also has a deep integration with [StyleX](https://stylexjs.com/), an atomic CSS-in-JS library: create styles with `stylex.create()` and pass them to components with the `xstyle` prop.':
    'Astryx 组件支持多种样式方案，包括原生 CSS、`className`、Tailwind 和 CSS-in-JS。完整指南请参阅 {@link namespace:styling}。Astryx 还深度集成了原子化 CSS-in-JS 库 [StyleX](https://stylexjs.com/)：使用 `stylex.create()` 创建样式，并通过 `xstyle` 属性传给组件。',
  'Example Apps': '示例应用',
  'For a full working project, clone one of the example apps from the repo. These are complete setups with routing, theming, and components wired together.':
    '如需查看完整可运行项目，可克隆仓库中的某个示例应用。这些示例已配置好路由、主题和组件。',
  'Explore the CLI': '探索 CLI',
  'The CLI is your reference for components, tokens, templates, and docs. For reliable invocation (especially with AI assistants), add this script to your package.json:':
    'CLI 是查询组件、令牌、模板和文档的入口。为确保命令调用可靠（尤其是在使用 AI 助手时），请将以下脚本添加到 `package.json`：',
  "Then discover what's available:": '然后查看可用内容：',
  'Styling overview': '样式概览',
  'How to set up CSS — exact imports for three paths: plain, Tailwind, and StyleX for your own code — plus the stylesheet each Astryx package ships.':
    'CSS 配置指南：原生 CSS、Tailwind、为自有代码配置 StyleX 三种方案的准确导入方式，以及各 Astryx 软件包附带的样式表。',
  'Pick a path': '选择一种方案',
  'All three load the same prebuilt Astryx stylesheets, resolve to the same design tokens, and support theming and dark mode. None of them compiles Astryx package source. You can mix them in one app.':
    '三种方案都会加载相同的预构建 Astryx 样式表，使用相同的设计令牌，并支持主题和深色模式。它们都不会编译 Astryx 软件包源码，也可以在同一个应用中混合使用。',
  'Plain CSS': '原生 CSS',
  "Done. Components work out of the box — style them with `className`, `xstyle`, or `style`. Swap `theme-neutral` for any theme package (`{@command theme list}` shows what's available).":
    '完成后即可直接使用组件，并通过 `className`、`xstyle` 或 `style` 设置样式。可将 `theme-neutral` 替换为任意主题包（运行 `{@command theme list}` 查看可用主题）。',
  Tailwind: 'Tailwind',
  'The `@layer` declaration is critical — without it, component styles outrank Tailwind utilities and `className` overrides stop working. The bridge (`tailwind-theme.css`) maps classes like `text-primary`, `bg-surface`, and `rounded-lg` to design tokens with no JS.':
    '`@layer` 声明至关重要：缺少它时，组件样式的优先级会高于 Tailwind 工具类，`className` 覆盖也会失效。桥接样式表（`tailwind-theme.css`）会将 `text-primary`、`bg-surface` 和 `rounded-lg` 等类映射到设计令牌，无需 JavaScript。',
  'For Tailwind v3, see the layer workaround in {@link generic:migration-setup}.':
    'Tailwind v3 的级联层处理方式，请参阅 {@link generic:migration-setup}。',
  'StyleX for your own code': '为自有代码配置 StyleX',
  'Other Astryx packages': '其他 Astryx 软件包',
  'Every Astryx package whose components carry styles ships its own prebuilt stylesheet. Import it after `astryx.css` for each package you use. All of them place their rules in the same `astryx-base` layer, so your theme overrides win over every package.':
    '每个包含带样式组件的 Astryx 软件包都会附带预构建样式表。使用哪个包，就在 `astryx.css` 之后导入对应样式表。它们都会将规则放入同一个 `astryx-base` 层，因此主题覆盖样式会优先于所有软件包的样式。',
  'What each import does': '各导入项的作用',
  'Template doc overview': '模板文档概览',
  'Understand what the template doc controls, keep it accurate as the UI changes, and check how Astryx lists the template.':
    '了解模板文档控制的内容，随界面变化保持文档准确，并检查 Astryx 如何列出模板。',
  'Understand the two files': '了解这两个文件',
  'Every template has a source file and a doc file. For `acme-dashboard`, the source is `templates/acme-dashboard.tsx` and the doc is `templates/acme-dashboard.doc.mjs`. Both begin with `acme-dashboard`, which is how Astryx knows they belong together.':
    '每个模板都有源文件和文档文件。以 `acme-dashboard` 为例，源文件是 `templates/acme-dashboard.tsx`，文档文件是 `templates/acme-dashboard.doc.mjs`。两个文件都以 `acme-dashboard` 开头，Astryx 据此识别它们属于同一模板。',
  'The integration manifest points Astryx to the `templates` directory; it does not list each template. Change the source and doc together whenever the purpose, preview, readiness, or replacement behavior changes. No automated check can tell whether the doc still describes the rendered UI.':
    '集成清单只告诉 Astryx `templates` 目录的位置，不会逐项列出模板。模板用途、预览、就绪状态或替换行为发生变化时，请同步修改源文件和文档。自动检查无法判断文档是否仍准确描述渲染出的界面。',
  'Document the shared fields': '记录共用字段',
  'The fields below apply to every page and block. The page, block, and replacement guides add the fields unique to each.':
    '以下字段适用于所有页面和区块。页面、区块和替换模板指南会补充各自专属的字段。',
  'Every field is in {@link schema:template-doc}.':
    '所有字段均列于 {@link schema:template-doc}。',
  'Check how Astryx lists it': '检查 Astryx 如何列出模板',
  'Read the package-scoped template list after every doc change. Confirm the id, visible name, description, type, readiness, and package.':
    '每次修改文档后，都要查看指定软件包的模板列表，并确认 id、可见名称、说明、类型、就绪状态和所属软件包。',
  'Install (add to an existing Tailwind v4 app)':
    '安装（添加到现有 Tailwind v4 应用）',
  'Your own `stylex.create()` styles and swizzled (ejected) components. Astryx itself stays prebuilt.':
    '用于自有的 `stylex.create()` 样式和通过 swizzle 导出的组件。Astryx 本身仍使用预构建版本。',
  'Most apps. Style with className, xstyle, or any CSS library.':
    '适用于大多数应用。可使用 className、xstyle 或任意 CSS 库设置样式。',
  'Apps on Tailwind v4. A CSS bridge maps utility classes to design tokens.':
    '适用于使用 Tailwind v4 的应用。CSS 桥接层会将工具类映射到设计令牌。',
  'Yes — a StyleX plugin for your own code.':
    '需要为自有代码配置 StyleX 插件。',
  "None beyond Tailwind's own.": '除 Tailwind 自身的构建步骤外，无其他步骤。',
  'A source file and a doc file are required for each template.':
    '每个模板都需要一个源文件和一个文档文件。',
  'The UI source that an app copies and then owns.':
    '应用复制后自行维护的界面源代码。',
  'How Astryx names, describes, categorizes, previews, and resolves the template before it is copied.':
    '模板复制前，Astryx 如何为它命名、撰写说明、分类、生成预览并解析它。',
  "Then run `{@command init}` to install the AI agent cheat sheet (AGENTS.md/CLAUDE.md). It's non-interactive; no prompts; so it's safe for AI agents, CI, and scripts. Add `--all` for pointers to the theme and page-building workflows.":
    '然后运行 `{@command init}` 安装 AI agent 速查指南（AGENTS.md/CLAUDE.md）。该命令无需交互和确认提示，可安全用于 AI agent、CI 和脚本。添加 `--all` 可一并生成主题和页面构建流程的指引。',
  "Install the CLI once for your computer too, and the astryx command works in any folder, for you and for any coding agent, even before a project exists. Inside a project, the project's own version still answers, so a global install never changes what your team and CI get. Keep it in the project as well; that is the recommended setup.":
    '也可以在电脑上全局安装 CLI，这样无论是否已有项目，你和任何编码 agent 都能在任意文件夹中运行 astryx 命令。在项目内仍会优先使用项目自己的版本，因此全局安装不会改变团队或 CI 使用的版本。建议同时将 CLI 保留在项目中。',
  'Only needed when you write your own StyleX (`stylex.create()`) or swizzle a component (`{@command swizzle <Component>}`), which copies its StyleX source into your app. The plain path already supports `xstyle` overrides — this path is for your own StyleX code. Some built-in page templates also use StyleX for layout; if you scaffold one and see "Unexpected stylex.create call at runtime", add the compiler plugin for your bundler below.':
    '只有在编写自己的 StyleX（`stylex.create()`）代码或 swizzle 组件（`{@command swizzle <Component>}`，将其 StyleX 源码复制到应用中）时才需要此配置。原生 CSS 方案已支持通过 `xstyle` 覆盖样式；此方案专用于自有 StyleX 代码。一些内置页面模板也使用 StyleX 布局；如果生成模板后遇到 “Unexpected stylex.create call at runtime”，请为下方所用的打包器添加编译器插件。',
  'Keep `astryx.css`: Astryx component styles always come from the prebuilt stylesheets. Point the StyleX compiler at your own source only, never at `node_modules/@astryxdesign`. Add the plugin for your bundler:':
    '保留 `astryx.css`：Astryx 组件样式始终来自预构建样式表。StyleX 编译器只应处理你自己的源码，切勿指向 `node_modules/@astryxdesign`。请为所用打包器添加对应插件：',
  'If a swizzled component fails at runtime with a `stylex.create` error, the app is missing a StyleX compiler: see the StyleX Build Setup section of {@link generic:tokens-and-setup}.':
    '如果 swizzle 后的组件在运行时出现 `stylex.create` 错误，说明应用缺少 StyleX 编译器。请参阅 {@link generic:tokens-and-setup} 中的 StyleX 构建配置章节。',
  'Clone and run an example': '克隆并运行示例',
  Terminal: '终端',
  'Use ChatComposerDrawer in the ChatComposer drawer slot for supplementary content such as attachments, context chips, or previews. Provide count only when people should be able to collapse that content.':
    '在 ChatComposer 的 drawer 插槽中使用 ChatComposerDrawer 展示附件、上下文标签或预览等补充内容。只有当用户需要折叠这些内容时才提供 count。',
  'Project, global, or both: `npx @astryxdesign/cli docs global/project-global-or-both`. Everything else about global mode: `npx @astryxdesign/cli docs global`.':
    '可只在项目中安装、全局安装，或两者都安装：`npx @astryxdesign/cli docs global/project-global-or-both`。全局模式的其他说明：`npx @astryxdesign/cli docs global`。',
  'Import the reset and base styles in your global CSS. Then run `npx @astryxdesign/cli theme add neutral`; the generated app module imports the theme’s production CSS and font CSS.':
    '在全局 CSS 中导入 reset 和基础样式。然后运行 `npx @astryxdesign/cli theme add neutral`；生成的应用模块会导入主题的生产 CSS 和字体 CSS。',
  'Run `npx @astryxdesign/cli theme list` to see every theme.':
    '运行 `npx @astryxdesign/cli theme list` 查看所有主题。',
  'These stylesheets are cascade-layered: the reset loads in @layer reset and component styles in @layer astryx-base. If your project has existing global CSS, a legacy reset, or Tailwind, declare the layer order explicitly and assign every stylesheet to a layer deliberately: unlayered styles and later layers both override astryx-base regardless of specificity. Before building screens, read the two cascade layer sections of `npx @astryxdesign/cli docs migration/migration-setup`.':
    '这些样式表使用级联层：reset 加载在 @layer reset 中，组件样式加载在 @layer astryx-base 中。如果项目已有全局 CSS、旧版 reset 或 Tailwind，请明确声明层顺序，并为每个样式表指定所属层：无层样式和更靠后的层都会覆盖 astryx-base，且不受优先级影响。开始构建页面前，请阅读 `npx @astryxdesign/cli docs migration/migration-setup` 中关于级联层的两个章节。',
  'Run `npx @astryxdesign/cli docs use-a-theme` for the full theming guide.':
    '完整主题指南请参阅 `npx @astryxdesign/cli docs use-a-theme`。',
  'Import each component from its own entry, the path `npx @astryxdesign/cli component <Name>` prints. This keeps bundles small and makes intent clear.':
    '从组件各自的入口导入组件；入口路径可通过 `npx @astryxdesign/cli component <Name>` 查看。这样可以保持构建包精简，并让代码意图更清晰。',
  'Astryx components support various styling solutions, from plain CSS and `className` to Tailwind and CSS-in-JS. See `npx @astryxdesign/cli docs styling` for the full guide. Astryx also has a deep integration with [StyleX](https://stylexjs.com/), an atomic CSS-in-JS library: create styles with `stylex.create()` and pass them to components with the `xstyle` prop.':
    'Astryx 组件支持多种样式方案，包括原生 CSS、`className`、Tailwind 和 CSS-in-JS。完整指南请参阅 `npx @astryxdesign/cli docs styling`。Astryx 还深度集成了原子化 CSS-in-JS 库 [StyleX](https://stylexjs.com/)：使用 `stylex.create()` 创建样式，并通过 `xstyle` 属性传给组件。',
  "Done. Components work out of the box — style them with `className`, `xstyle`, or `style`. Swap `theme-neutral` for any theme package (`npx @astryxdesign/cli theme list` shows what's available).":
    '完成后即可直接使用组件，并通过 `className`、`xstyle` 或 `style` 设置样式。可将 `theme-neutral` 替换为任意主题包（运行 `npx @astryxdesign/cli theme list` 查看可用主题）。',
  'For Tailwind v3, see the layer workaround in `npx @astryxdesign/cli docs migration/migration-setup`.':
    'Tailwind v3 的级联层处理方式，请参阅 `npx @astryxdesign/cli docs migration/migration-setup`。',
  "Then run `npx @astryxdesign/cli init` to install the AI agent cheat sheet (AGENTS.md/CLAUDE.md). It's non-interactive; no prompts; so it's safe for AI agents, CI, and scripts. Add `--all` for pointers to the theme and page-building workflows.":
    '然后运行 `npx @astryxdesign/cli init` 安装 AI agent 速查指南（AGENTS.md/CLAUDE.md）。该命令无需交互和确认提示，可安全用于 AI agent、CI 和脚本。添加 `--all` 可一并生成主题和页面构建流程的指引。',
  'Only needed when you write your own StyleX (`stylex.create()`) or swizzle a component (`npx @astryxdesign/cli swizzle <Component>`), which copies its StyleX source into your app. The plain path already supports `xstyle` overrides — this path is for your own StyleX code. Some built-in page templates also use StyleX for layout; if you scaffold one and see "Unexpected stylex.create call at runtime", add the compiler plugin for your bundler below.':
    '只有在编写自己的 StyleX（`stylex.create()`）代码或 swizzle 组件（`npx @astryxdesign/cli swizzle <Component>`，将其 StyleX 源码复制到应用中）时才需要此配置。原生 CSS 方案已支持通过 `xstyle` 覆盖样式；此方案专用于自有 StyleX 代码。一些内置页面模板也使用 StyleX 布局；如果生成模板后遇到 “Unexpected stylex.create call at runtime”，请为下方所用的打包器添加编译器插件。',
  'If a swizzled component fails at runtime with a `stylex.create` error, the app is missing a StyleX compiler: see the StyleX Build Setup section of `npx @astryxdesign/cli docs styling/tokens-and-setup`.':
    '如果 swizzle 后的组件在运行时出现 `stylex.create` 错误，说明应用缺少 StyleX 编译器。请参阅 `npx @astryxdesign/cli docs styling/tokens-and-setup` 中的 StyleX 构建配置章节。',
  'Set up the design system': '安装设计系统',
  'Give it a look': '选择视觉风格',
  "Add every other Astryx package your app lists to the same command, and pass the Core version you had before to `--from`. If your package manager holds new releases back, exempt the whole `@astryxdesign/*` scope; in pnpm, `minimumReleaseAgeExclude: ['@astryxdesign/*']`. Exempting only some of its packages installs packages from different releases side by side.":
    "将应用使用的其他 Astryx 软件包一起加入命令，并通过 `--from` 传入升级前的 Core 版本。如果包管理器会延迟安装新版本，请为整个 `@astryxdesign/*` 范围设置例外；在 pnpm 中可使用 `minimumReleaseAgeExclude: ['@astryxdesign/*']`。只为部分软件包设置例外，会同时安装不同发行版本的软件包。",
  'App root': '应用根组件',
  '`@astryxdesign/theme-neutral`: muted and minimal; a good starting point':
    '`@astryxdesign/theme-neutral`：柔和简约，适合作为起点',
  '`@astryxdesign/theme-butter`: warm, golden tones with blue accents':
    '`@astryxdesign/theme-butter`：温暖的金色调，搭配蓝色点缀',
  '`@astryxdesign/theme-chocolate`: rich chocolate and caramel tones':
    '`@astryxdesign/theme-chocolate`：浓郁的巧克力与焦糖色调',
  '`@astryxdesign/theme-gothic`: dark-only theme with ink and noir influences':
    '`@astryxdesign/theme-gothic`：受墨色与黑色电影启发的纯深色主题',
  '`@astryxdesign/theme-matcha`: earthy greens and botanical tones':
    '`@astryxdesign/theme-matcha`：自然的绿色与植物色调',
  '`@astryxdesign/theme-stone`: warm neutrals inspired by sandstone':
    '`@astryxdesign/theme-stone`：受砂岩启发的温暖中性色',
  '`@astryxdesign/theme-y2k`: playful early-2000s pop aesthetic':
    '`@astryxdesign/theme-y2k`：活泼的千禧年代流行风格',
  'Style overrides': '样式覆盖',
  Example: '示例',
  Stack: '堆叠布局',
  Path: '路径',
};
