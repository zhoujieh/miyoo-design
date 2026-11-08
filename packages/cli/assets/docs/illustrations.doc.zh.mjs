// Chinese language pack for illustrations foundations.
export const docsZh = {
  description: '空状态、引导流程和功能介绍中的插画使用规范。',
  sections: [
    {section:'When to Use',title:'适用场景',content:[
      {type:'prose',text:'统一的插画风格有助于强化品牌识别，让用户快速理解当前情境。可在以下场景中使用插画：'},
      {type:'table',headers:['场景','示例'],rows:[
        ['空状态','暂无数据、首次使用、搜索无结果'],
        ['新手引导','欢迎页面、功能介绍、设置向导'],
        ['功能亮点','新功能公告、升级提示'],
        ['错误状态','权限不足、页面不存在、服务不可用'],
      ]},
    ]},
    {section:'Guidelines',title:'使用规范',content:[
      {type:'list',items:[
        '整个产品保持统一的插画视觉风格。',
        '优先使用简洁、扁平且兼容浅色与深色模式的插画。',
        '根据容器比例确定插画尺寸，通常为 120–240px。',
        '让插画居中，并在下方配合说明文字。',
      ]},
      {type:'list',items:[
        '不要混用来自不同来源且风格不一致的插画。',
        '不要添加没有信息或引导价值的纯装饰插画。',
      ]},
    ]},
    {section:'Placement',title:'摆放位置',content:[
      {type:'prose',text:'在空状态中，将插画传入 EmptyState 的 `icon` 插槽，组件会把它放在标题与描述上方并居中。内联空状态通常约为 120px，全屏引导可使用约 240px。插画应始终搭配标题，以及明确告知下一步操作的描述。'},
      null,
    ]},
  ],
};