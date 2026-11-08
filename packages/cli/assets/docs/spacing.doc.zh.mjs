// Chinese language pack for spacing foundations.
export const docsZh = {
  description: '使用统一的间距等级定义内边距、组件间隙和外边距，建立一致的页面节奏。',
  sections: [
    {section:'Overview',title:'概览',content:[
      {type:'prose',text:'设计系统以 4px 为基础间距单位，采用 rem 表示，让间距像文字一样随浏览器默认字号缩放：每一级为 0.25rem，在默认 16px 根字号下等于 4px。组件的 gap 属性使用映射到这些令牌的等级值。小间距支持 2px、4px、6px 等细分，大间距使用 4px 的倍数。'},
    ]},
    {section:'Scale',title:'间距等级',content:[
      {type:'prose',text:'共有十五级间距令牌，从 0 到 3rem（默认根字号下为 0–48px）。'},
      null,
    ]},
    {section:'Usage',title:'使用方法',content:[
      {type:'prose',text:'Stack、HStack、VStack、Grid、Toolbar、OverflowList 和 ChatMessageList 的 gap 可用等级为 0、0.5、1、1.5、2、3、4、5、6、8、10（以 4px 为一个单位）。Carousel 支持 0–4 级。自定义布局应在 StyleX 中使用间距令牌。'},
      null,
    ]},
    {section:'Best Practices',title:'最佳实践',content:[
      {type:'list',items:[
        '优先使用组件提供的 gap 属性，组件会自动处理间距补偿。',
        '坚持使用统一等级。若所需数值不在等级中，先重新检查布局设计。',
        '内部紧凑间距优先使用 0.5–2 级，区块间距使用 4–8 级。',
      ]},
      {type:'list',items:[
        '不要在间距等级之外随意使用像素值。',
        '不要在同一组件内混用间距令牌与原始 px/rem 值。',
      ]},
    ]},
  ],
};