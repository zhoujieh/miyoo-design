// Chinese language pack for browser-support requirements.
export const docsZh = {
  description: '了解 Astryx 的浏览器兼容范围、依赖的 Web 平台能力，以及如何根据产品用户选择旧版浏览器兼容方案。',
  sections: [
    {section:'Overview',title:'概览',content:[
      {type:'prose',text:'Astryx 基于现代 Web 平台能力构建，包括 Popover API、CSS 锚点定位和 CSS light-dark()。它们使组件更轻量、无障碍能力更完善，也决定了浏览器兼容性下限。'},
      {type:'prose',text:'设计系统服务的产品各不相同：有些内部工具只面向最新 Chrome，有些公共网站仍有大量旧版 Safari 用户。因此 Astryx 不强制规定单一浏览器最低版本，而是定义不同兼容等级，并由产品团队结合实际用户分布选择。'},
    ]},
    {section:'Support Tiers',title:'兼容等级',content:[
      {type:'prose',text:'Astryx 正式支持 Tier 1 和 Tier 2。Tier 3 尽力兼容：组件不应崩溃，但定位和主题效果可能退化。'},
      {type:'table',headers:['等级','基准','代表性版本','用户体验'],rows:[
        ['Tier 1：完整体验','当前 Web Baseline（2026）','Chrome 125+、Edge 125+、Safari 26+、Firefox 147+','全部能力正常，包括 CSS 锚点定位。这是完整效果的参考环境。'],
        ['Tier 2：功能可用','Baseline 前两年（2024）','Chrome 114+、Edge 114+、Safari 17+、Firefox 125+','组件可正常打开、关闭并操作，但缺少锚点定位，Tooltip、菜单、Popover 等浮层可能不会贴合触发元素。'],
        ['Tier 3：低于 Tier 2','更旧的 Baseline 版本','更早期的浏览器','仅尽力保证不崩溃；因为不支持 light-dark()，主题颜色可能回退到默认值。'],
      ]},
    ]},
    {section:'Which Features Set the Floor',title:'决定兼容范围的关键能力',content:[
      {type:'prose',text:'仅有三项现代 Web 能力决定主要兼容边界。Astryx 使用的其他功能（如 :has()、color-mix()、容器查询、dialog）早在 2023 年或更早已广泛支持，不需要额外适配。'},
      {type:'table',headers:['能力','在 Astryx 中的作用','普及时间'],rows:[
        ['CSS 锚点定位','根据触发元素定位 Tooltip、菜单、Popover、下拉框等浮层。','Baseline 2026，是最严格的要求。'],
        ['Popover API','在顶层中打开、叠放并轻触外部关闭浮层。','Baseline 2025。'],
        ['CSS light-dark()','根据配色方案把主题的浅色/深色值解析为对应颜色，是主题系统的基础。','2024 年中已广泛支持。'],
      ]},
      {type:'prose',text:'Tier 1 与 Tier 2 的关键差异是 CSS 锚点定位。Popover API 与 light-dark() 更早普及，所以 Tier 2 浏览器可以正常打开和关闭浮层，只是定位可能不准确。对于需要兼容旧浏览器的产品，这通常是最需要处理的问题。'},
    ]},
    {section:'Which Components Are Affected',title:'受影响的组件',content:[
      {type:'prose',text:'任何会打开菜单、悬浮提示或下拉浮层的组件，都依赖触发元素与浮层之间的定位能力，包括：'},
      {type:'list',items:[
        'Tooltip、HoverCard、Popover，以及会触发它们的属性（例如 Button 的 tooltip）。',
        'DropdownMenu、MoreMenu、ContextMenu。',
        'Selector、MultiSelector、ComplexSelector、Typeahead、PowerSearch 等下拉选择控件。',
        'DateInput、DateRangeInput、DateTimeInput 的日历浮层。',
        'Tokenizer 的建议菜单。',
        'Breadcrumbs、TabList、TopNav、SideNav 中的溢出菜单和子菜单。',
        'Carousel 中依赖锚点的控制元素。',
      ]},
      {type:'prose',text:'如果产品没有菜单、Popover、Tooltip 或下拉框，就不依赖 CSS 锚点定位；为了确保主题颜色正确，只需达到支持 light-dark() 的 Tier 2。普通布局、字体排版、表单、按钮、卡片与表格在 Tier 2 中正常使用。'},
    ]},
    {section:'What Astryx Guarantees',title:'Astryx 提供的兼容保证',content:[
      {type:'list',items:[
        '缺少现代 API 时，组件不会直接抛出错误。例如缺少 Popover API 时，浮层会退回普通显示方式。',
        'Tier 1 与 Tier 2 属于正式支持和测试的范围。',
        '非浮层组件在 Tier 2 环境下能够正确渲染。',
      ]},
      {type:'list',items:[
        'Tier 1 以下不保证浮层锚点定位准确。Tier 2 用户是否需要额外定位兼容，由具体产品决定。',
        'Astryx 不提供 light-dark() 的降级方案，因此 Tier 2 以下不保证主题颜色正确。',
      ]},
    ]},
    {section:'The On-Screen Keyboard',title:'屏幕键盘适配',content:[
      {type:'prose',text:'在手机上，完全展开且 height=tall 的 BottomSheet 会依据布局视口与可视视口的高度差估算屏幕键盘占用空间。当 iOS Safari、安卓 Firefox 或 Chrome 的可视视口因键盘缩小时，BottomSheet 会把获得焦点的输入框保持在键盘上方，并尽量保持页面滚动位置。'},
      {type:'prose',text:'在 Android Chrome 中，BottomSheet 会在 Gboard 升起和收起时同步调整焦点输入框的位置，并在键盘完全收起前保留必要的滚动空间。页面必须自行配置 viewport 元信息；Astryx 不会替应用设置。默认的 interactive-widget=resizes-visual 模式下浏览器可能平移页面；若采用 resizes-content，布局视口会收缩并自动让出键盘区域，此时 BottomSheet 不再额外计算偏移。'},
      null,
    ]},
    {section:'Supporting Older Browsers',title:'兼容旧版浏览器',content:[
      {type:'prose',text:'如果产品需要兼容 Tier 2，并且浮层必须准确定位，可以按实施成本从低到高考虑以下方案。Astryx 不会替产品强制选择。'},
      {type:'list',items:[
        '使用锚点定位 Polyfill：通过 @supports 按需加载，只在不支持该特性的浏览器启用；实施成本最低，但可能不覆盖所有回退定位能力。',
        '实现 JavaScript 定位降级：通过 CSS.supports 检测锚点定位，在缺失时使用基于测量的浮动元素定位库。代码较多，但控制更充分。',
        '接受定位降级：明确告知 Tier 2 用户浮层仍能打开和关闭，但可能不紧贴触发元素。对于仅服务较新浏览器的内部工具，通常可以接受。',
      ]},
      {type:'prose',text:'运行时应使用特性检测，而不是依赖 User-Agent 字符串判断浏览器版本：'},
      null,
    ]},
    {section:'How These Tiers Move Over Time',title:'兼容等级如何随时间变化',content:[
      {type:'prose',text:'兼容等级随 Web Baseline 年份滚动更新，不固定到某一组浏览器版本：'},
      {type:'list',items:[
        'Tier 1 跟随当年的 Web Baseline。',
        'Tier 2 使用比当前 Baseline 早两年的标准。',
        'Tier 3 指更旧的版本，只提供尽力兼容。',
      ]},
      {type:'prose',text:'这并不是随意划定的版本窗口：Baseline 前两年的位置大致对应 CSS 锚点定位尚不可用、但 Popover API 与 light-dark() 已可用的阶段。版本范围会随新 Baseline 年份定期更新。业务代码始终应优先检测实际特性，而不是写死浏览器版本。'},
    ]},
  ],
};