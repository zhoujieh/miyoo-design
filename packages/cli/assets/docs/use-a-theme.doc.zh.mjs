// Chinese language pack for theme usage.
export const docsZh = {
  description: '将主题接入应用：安装与导入、选择默认主题、切换深色模式、嵌套主题，以及生产环境推荐的构建方式。',
  sections: [
    {section:'Wrap your app in a theme',title:'使用主题包裹应用',content:[
      null,null,null,
      {type:'prose',text:'theme add 会记录已安装的主题包，并重新生成 src/astryx-themes.ts（或 .js），其中包含构建后的主题模块、生产样式表和可选字体样式。没有 src 目录时，该文件会位于项目根目录。首次添加的主题成为默认主题，theme use <slug> 可更改默认主题，theme remove <slug> 用于移除非默认主题。'},
      {type:'prose',text:'如需定制包主题，建议通过 defineTheme({extends: importedTheme, ...}) 继承并覆盖配置，然后构建并添加本地主题。只有当你明确希望独立维护、不再接收原包更新时才使用 theme eject。完整方法见“创建主题”指南。'},
    ]},
    {section:'Migrating Earlier Theme Copies',title:'迁移旧版主题副本',content:[
      {type:'prose',text:'旧版本 theme add 复制到应用中的主题会继续保留在源码目录。升级不会移动、删除或覆盖该副本，只会生成缺少的同名描述文件，并标记 maintained: false，使其成为本地主题。'},
      null,
      {type:'prose',text:'升级前，主题命令会跳过 src/themes 下没有描述文件的副本；theme list 与 doctor 会提示尚未迁移并给出升级命令。原先用于复制源码的脚本现在应调用 theme eject，用于让应用采用主题的脚本则应调用 theme add。'},
      {type:'prose',text:'ASTRYX_THEME 环境变量不再生效。请使用 theme add <slug> 与 theme use <slug> 在生成的主题模块中选择默认值。模块存在时组件元信息以其中记录的默认主题为准，否则仍按照 package.json#astryx.theme 的旧规则读取。'},
    ]},
    {section:'Available Themes',title:'可用主题',content:[
      {type:'prose',text:'使用包管理器安装所需主题包，然后通过 theme add <slug> 导入。CLI 会自动关联该包的已构建资源。'},
      {type:'table',headers:['主题','添加命令','特点'],rows:[
        ['Neutral','{@command theme add neutral}','低饱和、简约风格，使用 Figtree 字体，适合作为起点。'],
        ['Butter','astryx theme add butter','金黄色温暖表面搭配蓝色强调；使用 Sarina 和 Outfit。'],
        ['Chocolate','astryx theme add chocolate','温暖的巧克力棕与米色；使用 Fraunces 和 Albert Sans。'],
        ['Gothic','astryx theme add gothic','仅深色模式的氛围主题，深蓝灰表面与复古展示字体。'],
        ['Matcha','astryx theme add matcha','大地绿色系；使用 DM Sans 和 Playwrite US Trad。'],
        ['Stone','astryx theme add stone','砂岩灵感的温暖中性色；使用 Montserrat 和 Figtree。'],
        ['Y2K','astryx theme add y2k','千禧年流行风格，淡紫蓝底色、虹彩强调与 Poppins、Crimson Text。'],
      ]},
      {type:'prose',text:'每个官方主题包都会提供 `@astryxdesign/theme-{name}/built` 入口、`/theme.css` 生产样式表和 `/fonts.css` 字体样式表。`theme add` 会在生成的主题模块中写入这些导入。'},
    ]},
    {section:'Theme Props',title:'Theme 属性',content:[
      {type:'prose',text:'Theme 接收必需的 theme、默认值为 system 的 mode（也支持 light 和 dark），以及 children。完整属性说明可通过 component Theme 命令查询。'},
    ]},
    {section:'Using a Theme from an Integration',title:'使用集成包提供的主题',content:[
      {type:'prose',text:'将集成包安装为项目的直接依赖后，Astryx 无需额外配置 astryx.config 就能发现其中的主题和文档。只有当集成包提供已构建的主题模块及生产样式表时，才能使用 theme add 添加。'},
      null,
      {type:'prose',text:'theme add 会保留主题归属的包信息，并导入已构建模块、样式表及可选字体样式。更新包后仍可同步更新主题。仅当需要独立副本时，使用 theme eject 将源码和描述文件复制到 src/themes/ocean。'},
    ]},
    {section:'Dark mode',title:'深色模式',content:[
      {type:'prose',text:'将颜色令牌设为 [浅色, 深色] 元组即可自动适配模式。在 Theme 上使用 mode=system（默认）可以跟随操作系统配色偏好。'},
      null,null,
      {type:'prose',text:'自定义深色模式颜色请参阅“创建主题”指南。'},
    ]},
    {section:'Nested themes',title:'嵌套主题',content:[
      {type:'prose',text:'可以用多个 Theme 提供器分别包裹不同页面区域，实现同一界面中不同的主题或明暗模式。'},
      null,
    ]},
    {section:'Runtime vs Built Themes',title:'运行时主题与构建主题',content:[
      {type:'prose',text:'主题有运行时和预构建两种模式：'},
      {type:'table',headers:['对比项','运行时（源码）','预构建'],rows:[
        ['导入（发布主题）','@astryxdesign/theme-{name}','@astryxdesign/theme-{name}/built 和 theme.css'],
        ['导入（自定义主题）','直接使用 defineTheme()','theme build 生成的 .js 和 .css 文件'],
        ['工作方式','水合时通过 useInsertionEffect 注入 style 标签','页面加载时直接使用预编译 CSS'],
        ['组件覆盖样式','仅在客户端注入','存在于静态 CSS 中，服务端渲染阶段已生效'],
        ['SSR 兼容性','令牌可用，组件覆盖可能在水合时闪动','完整支持 SSR，不会出现闪动'],
        ['推荐场景','作为 theme build 的主题编写输入','开发和生产环境的应用实际接入'],
      ]},
      {type:'list',items:[
        '生产应用使用 theme add，自动连接构建模块和 CSS。',
        '仅在应用入口导入一次生成模块中的 themes 与 defaultThemeSlug，开发环境也保持相同接入方式。',
        '编辑本地主题时使用 theme build --watch，让构建文件持续更新。',
        '自定义主题运行 theme build 生成生产资源。',
      ]},
      {type:'list',items:[
        '不要在服务端渲染的生产应用中直接使用运行时主题，否则组件覆盖可能在水合时闪动。',
        '不要只导入 /built 模块而不加载 CSS，否则组件覆盖不会生效。',
        '不要在应用运行时代码中直接导入主题包的源码。',
        '不要手动编辑生成的主题模块，theme add/remove/use 会自动重新生成它。',
      ]},
      {type:'prose',text:'生产环境中如何构建自定义主题，请参阅“创建主题”指南的构建章节。'},
    ]},
  ],
};