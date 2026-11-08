// Chinese language pack for the color foundations guide.
export const docsZh = {
  description: '颜色基础规范：通过语义化令牌统一管理表面、文字、图标、边框和状态颜色。',
  sections: [
    {section:'Overview',title:'概览',content:[
      {type:'prose',text:'颜色应表达用途，而不是具体外观。颜色令牌通过 CSS light-dark() 自动适配浅色和深色模式。主题负责覆盖实际颜色，因此业务代码无需引用十六进制色值。'},
    ]},
    {section:'Color Tokens',title:'颜色令牌',content:[
      {type:'prose',text:'表面遵循从页面到浮层的层级：body → surface → card → popover，每一级在视觉上都位于前一级之上。'},
      null,
    ]},
    {section:'Use color tokens in StyleX',title:'在 StyleX 中使用颜色令牌',content:[
      {type:'prose',text:'导入带类型定义的颜色令牌，在 `stylex.create()` 中使用。令牌会自动解析为当前主题及颜色模式对应的值。'},
      null,
    ]},
    {section:'Best Practices',title:'最佳实践',content:[
      {type:'list',items:[
        '使用语义化令牌（如 --color-text-primary），不要直接使用十六进制色值。',
        '通过 body → surface → card → popover 的表面层级区分内容关系。',
        '成功、错误、警告等状态色仅用于其明确的语义。',
      ]},
      {type:'list',items:[
        '不要硬编码十六进制颜色，否则无法自动适配深色模式或自定义主题。',
        '不要在同一语境里混用强调色和状态色。',
        '不要在非强调色背景上使用 --color-on-accent。',
      ]},
    ]},
  ],
};