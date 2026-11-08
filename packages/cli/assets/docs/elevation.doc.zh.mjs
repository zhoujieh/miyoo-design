// Chinese language pack for elevation and shadow tokens.
export const docsZh = {
  description: '用于表达浮层高度与交互状态的阴影令牌。',
  sections: [
    {section:'Overview',title:'概览',content:[
      {type:'prose',text:'层级阴影通过 box-shadow 建立空间深度。low、med、high 三级用于区分浮动元素的视觉层级；内阴影则用于表达交互组件的焦点与选中状态。'},
    ]},
    {section:'Elevation Scale',title:'阴影层级',content:[
      {type:'prose',text:'层级越高，阴影的偏移与扩散越明显。阴影颜色通过 light-dark() 自动适配深色模式。'},
      null,
    ]},
    {section:'Choosing a level',title:'选择适当层级',content:[
      {type:'prose',text:'按表面相对页面的空间位置选层级，而不是按希望阴影有多重来选择。层级表示堆叠关系：层级越高，表面浮在越多界面元素之上。每个表面只使用一个层级，只有真正覆盖其他内容时才需要从 none 提升。'},
      {type:'table',headers:['层级','适用场景','示例'],rows:[
        ['none','组件与页面表面处于同一层，不覆盖其他内容。除 ChatComposer 外，其余表面默认使用这一层级。','网格中的 Card、行内 Banner、普通 Button'],
        ['low','组件仍在正常文档流中，但需要与背景建立轻微区分。用于强调或从底部表面抬起视觉，不表示覆盖其他元素。','需要强调的 Card、ChatComposer'],
        ['med','组件浮在页面中的其他元素之上，但不会覆盖整个界面。','Popover、浮动 Banner、浮动操作按钮'],
        ['high','组件位于整个界面最上层，通常带遮罩或接管其他区域的焦点。','模态 Dialog、全屏浮层'],
      ]},
      {type:'prose',text:'当两个表面重叠时，上方的表面应采用更高层级。没有覆盖关系的表面只应使用 none 或 low，不要使用 med 或 high。'},
    ]},
    {section:'The elevation prop',title:'elevation 属性',content:[
      {type:'prose',text:'可配置的表面通过统一的 elevation 属性控制阴影，无需自行编写 box-shadow。其等级为 none、low、med、high，各组件会根据实际场景限定可用值：Card、ClickableCard、SelectableCard、Button、IconButton、ButtonGroup、ToggleButton 和 Banner 提供完整等级，ChatComposer 仅支持 none 与 low。none 表示无阴影，其余值映射到 --shadow-* 令牌，因此同一组件能够适应不同主题。'},
      {type:'prose',text:'默认值保留原有外观：除 ChatComposer 默认为 low 外，其他表面均默认为 none。设置 elevation="none" 可让聊天输入框变为平面样式，此时会像普通文本框一样使用边框及悬停、聚焦状态。'},
      null,
      {type:'prose',text:'Dialog、Popover、Tooltip、Toast、HoverCard、DropdownMenu 等固有浮层自带阴影，不提供 elevation 属性。输入框、文本、布局等常规内容不应浮起；输入框的内阴影属于焦点状态，而非层级阴影。'},
    ]},
    {section:'Usage',title:'使用方法',content:[
      {type:'prose',text:'自定义浮动表面时应使用阴影等级令牌，而不是自行定义阴影值；elevation 属性本身也使用同一套令牌。'},
      null,
    ]},
    {section:'Best Practices',title:'最佳实践',content:[
      {type:'list',items:[
        '可配置的表面优先使用 elevation 属性，而不是自定义阴影。',
        '根据与页面的覆盖关系选择等级：平面使用 none，正常流中的轻微强调使用 low，浮在内容之上使用 med，覆盖全界面使用 high。',
        '输入框的聚焦和选中状态使用内阴影，比直接叠加外描边更稳定。',
      ]},
      {type:'list',items:[
        '不要直接在业务代码中硬编码 box-shadow，应使用 elevation 或 shadowVars。',
        '没有覆盖其他内容的表面不要使用 med 或 high，应保持 none 或 low。',
        '不要在同一个元素上叠加多级层级阴影。',
        '不要把层级阴影当作装饰性边框；边框应使用 --color-border 令牌。',
      ]},
    ]},
  ],
};