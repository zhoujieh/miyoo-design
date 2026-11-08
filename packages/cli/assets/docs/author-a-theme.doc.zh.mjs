// Chinese language pack for authoring themes.
export const docsZh = {
  description: '使用 defineTheme、调色板、设计令牌和组件样式，创建、扩展并构建可用于生产环境的自定义主题。',
  sections: [
    {section:'Custom themes',title:'自定义主题',content:[
      {type:'prose',text:'主题控制应用的视觉表现。建议从已有主题继承并覆盖需要改变的值，而不是重建整套组件样式。'},
      {type:'prose',text:'使用 defineTheme 描述主题配置，并通过 CLI 构建供应用加载的模块和 CSS；在开发和生产环境保持一致的接入方式。'},
      null,null,
    ]},
    {section:'Generate a palette',title:'生成调色板',content:[
      {type:'prose',text:'指定少量种子色即可为浅色和深色模式生成成套色阶。调色板的结构与用途可参阅“生成调色板”指南。'},
      null,null,
    ]},
    {section:'defineTheme',title:'定义主题',content:[
      {type:'prose',text:'defineTheme 通过显式的令牌覆盖和可选的比例配置创建主题。现有主题也可以通过 color 配置从一个强调色种子生成中性色、表面色、文字色、边框色及相关语义色。'},
      null,null,
    ]},
    {section:'Extending a Theme',title:'继承已有主题',content:[
      {type:'prose',text:'自定义主题优先继承已经验证的基础主题，再以明确的令牌和组件覆盖实现差异，减少重复配置并保留原有组件行为。'},
      null,null,
    ]},
    {section:'Component Style Overrides',title:'覆盖组件样式',content:[
      {type:'prose',text:'defineTheme 的 components 字段使用语义化组件键与样式键，而不是原始 CSS 选择器。base 适用于该组件的全部实例，variant:value 与状态名用于特定属性或状态。'},
      null,
    ]},
    {section:'Custom Variants',title:'自定义变体',content:[
      {type:'prose',text:'可以通过主题配置增加组件的视觉变体，但业务代码仍应遵循组件公开的属性契约，避免使用未注册的变体名称。'},
      null,null,
    ]},
    {section:'Theme Adaptations',title:'主题自适应',content:[
      {type:'prose',text:'主题可根据屏幕尺寸、指针类型等条件调整令牌、字体与组件样式，使相同组件在不同设备上保持合理密度和可操作性。'},
      null,
    ]},
    {section:'Adaptation order and validation',title:'自适应规则顺序与验证',content:[
      {type:'prose',text:'自适应规则需要明确的适用条件，避免相互冲突，并确保基础主题和各断点上的样式行为一致。'},
    ]},
    {section:'Build a theme',title:'构建主题',content:[
      {type:'prose',text:'theme build 会把 defineTheme 文件编译为适合生产环境的资源。对于 Next.js、Remix 等需要服务端渲染的应用，建议预构建主题，让样式在首屏渲染时就已可用。'},
      null,null,
      {type:'prose',text:'生成模块的 __built: true 标记会让 Theme 跳过运行时 style 注入；样式由 CSS 文件负责。请确保在加载主题模块的同时加载生成的 CSS。'},
    ]},
    {section:'Built themes with an icon registry',title:'构建带图标注册表的主题',content:[
      {type:'prose',text:'主题可以搭配自定义图标注册表构建。构建时应确保输出路径与模块中的图标导入路径一致，并在应用中加载对应依赖。'},
      null,
      {type:'prose',text:'生成的主题可以通过 --icons-specifier 指定图标模块的路径；若不指定，则保持源码中的导入路径。确保构建后该模块在对应目录中存在，避免部署时无法解析。'},
      {type:'prose',text:'React 和图标库应作为外部依赖保留，不要在图标注册表构建结果中打包重复副本。'},
    ]},
    {section:'Building a Theme Family',title:'构建主题家族',content:[
      {type:'prose',text:'当应用需要在基础主题及其子主题之间切换时，可以使用主题家族构建。构建结果会生成包含全部成员的 CSS 与带键名的 JavaScript 主题模块，避免重复打包相同的基础样式。'},
      null,
    ]},
    {section:'Token Utilities',title:'设计令牌工具函数',content:[
      {type:'prose',text:'当非 StyleX 样式库需要 CSS 变量引用时，可使用 tokenVar()；当 JavaScript 需要在不依赖 React 上下文的情况下读取指定主题和模式的令牌值时，可使用 resolveThemeTokens()。'},
      null,null,
      {type:'prose',text:'@astryxdesign/core/theme/tokens 子路径可在服务端安全使用，无需加载 React。对于已经导入主主题模块的客户端代码，也可以从 @astryxdesign/core/theme 获取这些工具。'},
    ]},
    {section:'useTheme Hook',title:'useTheme Hook',content:[
      {type:'prose',text:'useTheme() 从最近的 Theme 提供器读取当前主题与生效的颜色模式。能够通过 CSS 变量实现的 SVG 和 DOM 样式应优先使用 dataVars；Canvas、图表、地图和第三方绘制库等需要 JavaScript 值时才使用该 Hook。'},
      null,
    ]},
  ],
};