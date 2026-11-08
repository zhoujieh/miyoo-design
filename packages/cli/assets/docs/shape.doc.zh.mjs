// Chinese language pack for the shape foundations guide.
export const docsZh = {
  description: '统一的边框圆角令牌，从直角到全圆角，保持组件形状一致。',
  sections: [
    {section:'Overview',title:'概览',content:[
      {type:'prose',text:'圆角使用语义化层级：inner → element → container → page，每一级对应不同的容器关系。主题可以通过圆角倍率调整整套比例，--radius-none 与 --radius-full 则保持固定。'},
    ]},
    {section:'Radius Scale',title:'圆角等级',content:[
      {type:'prose',text:'提供七级圆角令牌，范围从 0px 到 9999px。'},
      null,
    ]},
    {section:'Concentric Radius',title:'同心圆角',content:[
      {type:'prose',text:'在带内边距的圆角容器中，嵌套元素的圆角应约等于外层圆角减去内边距，使内外曲线保持同心。Card 不会自动替内部内容完成这项计算。'},
      null,
    ]},
    {section:'Best Practices',title:'最佳实践',content:[
      {type:'list',items:[
        '交互控件（按钮、输入框、选择器）使用 --radius-element。',
        '内容容器（卡片、面板、对话框）使用 --radius-container。',
        '胶囊形状（徽标、标签、头像状态点）使用 --radius-full。',
      ]},
      {type:'list',items:[
        '不要把用于页面级容器的 --radius-page 应用在小尺寸元素上。',
        '不要硬编码圆角值，否则无法跟随主题圆角倍率变化。',
      ]},
    ]},
  ],
};