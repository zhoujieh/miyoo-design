// Chinese language pack for CSS setup guidance.
export const docsZh = {
  description: '说明原生 CSS、Tailwind 和 StyleX 三种接入方式的正确导入配置，以及各 Astryx 包提供的样式表。',
  sections: [
    {section:'Pick a path',title:'选择样式方案',content:[
      {type:'table',headers:['方案','适用场景','额外构建步骤'],rows:[
        ['原生 CSS','大多数应用。可通过 className、xstyle 或其他 CSS 工具自定义样式。','不需要'],
        ['Tailwind','使用 Tailwind v4 的应用。桥接样式将工具类映射到设计令牌。','只需要 Tailwind 自身构建'],
        ['自行使用 StyleX','需要编写 stylex.create()，或将组件源码迁移到项目中。Astryx 自身仍使用预编译样式。','需要针对业务源码配置 StyleX 编译插件'],
      ]},
      {type:'prose',text:'三种方案均加载相同的 Astryx 预编译样式表，使用相同的设计令牌，支持主题和深色模式，且都不需要编译 Astryx 包源码。你可以在同一项目中组合使用。'},
    ]},
    {section:'Plain CSS',title:'原生 CSS',content:[
      null,
      null,
      {type:'prose',text:'完成导入后，组件开箱即用。你可以使用 className、xstyle 或 style 调整样式，也可以换用其他主题包；theme list 命令可查看可用主题。'},
    ]},
    {section:'Tailwind',title:'Tailwind',content:[
      null,
      null,
      {type:'prose',text:'必须正确声明 @layer 层级，否则组件样式会覆盖 Tailwind 工具类，导致 className 不生效。tailwind-theme.css 桥接文件以纯 CSS 将 text-primary、bg-surface、rounded-lg 等工具类映射到设计令牌。'},
      {type:'prose',text:'Tailwind v3 的兼容方案可参阅迁移文档中的层叠层说明。'},
    ]},
    {section:'StyleX for your own code',title:'在业务代码中使用 StyleX',content:[
      {type:'prose',text:'只有当你自行编写 StyleX 样式，或将组件源码复制到项目中（swizzle）时，才需要额外配置 StyleX 编译。原生 CSS 方案已经支持通过 xstyle 覆盖组件样式。部分页面模板也使用 StyleX 编排布局，若运行时出现 Unexpected stylex.create call 错误，就需要为打包工具安装对应插件。'},
      null,
      null,
      {type:'prose',text:'必须保留 astryx.css：组件样式始终来自预编译样式表。StyleX 编译器只应处理业务源码，绝不要重新编译 node_modules/@astryxdesign 下的文件。请按打包工具选择插件。'},
      {type:'table',headers:['构建工具','插件'],rows:[
        ['Webpack','@stylexjs/webpack-plugin'],
        ['Vite / Rollup','@stylexjs/rollup-plugin'],
        ['Babel（所有环境）','@stylexjs/babel-plugin + @stylexjs/postcss-plugin'],
        ['Next.js（保留 next/font）','@stylexswc/nextjs-plugin'],
      ]},
      {type:'prose',text:'如果迁移到项目中的组件运行时出现 stylex.create 错误，说明尚未配置 StyleX 编译器。请参阅设计令牌与构建配置指南。'},
    ]},
    {section:'Other Astryx packages',title:'其他 Astryx 包',content:[
      {type:'prose',text:'所有带组件样式的 Astryx 包都提供各自预编译的样式表。使用这些包时应在 astryx.css 后导入对应样式文件。它们都位于 astryx-base 层，因此主题覆盖可以作用于所有组件。'},
      null,
      {type:'table',headers:['组件包','样式文件'],rows:[
        ['@astryxdesign/core','@astryxdesign/core/astryx.css'],
        ['@astryxdesign/richtext','@astryxdesign/richtext/richtext.css'],
        ['@astryxdesign/lab','@astryxdesign/lab/lab.css'],
        ['@astryxdesign/charts','@astryxdesign/charts/charts.css'],
      ]},
    ]},
    {section:'What each import does',title:'各样式文件的作用',content:[
      {type:'table',headers:['导入文件','层级','用途'],rows:[
        ['reset.css','reset','跨浏览器重置样式，包括 box-sizing、默认外边距和颜色模式，使用 :where() 保持零特异性。'],
        ['astryx.css','astryx-base','预编译组件样式，所有方案均需引入。'],
        ['richtext.css, lab.css, charts.css','astryx-base','其他 Astryx 包的预编译组件样式，应在 astryx.css 后引入。'],
        ['theme.css','astryx-theme','通过 CSS 自定义属性定义颜色、间距、圆角、字体等设计令牌，更换主题包即可替换。'],
        ['tailwind-theme.css','—','Tailwind v4 工具类到设计令牌的桥接文件，纯 CSS、无需 JavaScript，仅用于 Tailwind 方案。'],
      ]},
    ]},
    {section:'Further reading',title:'延伸阅读',content:[
      {type:'list',items:[
        '[组件样式](/docs/styling)：xstyle、className、数据属性选择器与代码中的设计令牌。',
        '[其他样式库](/docs/styling-libraries)：Tailwind 桥接、Panda、Chakra、MUI、CSS Modules 和非 CSS 令牌解析。',
        '[使用主题](/docs/use-a-theme)：应用主题、深色模式与嵌套主题；[创建主题](/docs/author-a-theme)：defineTheme、覆盖设置和生产构建。',
        '[迁移指南](/docs/migration)：层叠层检查、兼容 Tailwind v3 与基础样式验证。',
      ]},
    ]},
  ],
};