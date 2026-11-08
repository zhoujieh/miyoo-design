// Chinese language pack for the Getting Started guide.
// Source code and shell commands remain English for copying.
export const docsZh = {
  description: '将 MiYoo Design 所基于的 Astryx 设计系统接入项目，开始构建界面。',
  sections: [
    {section:'Quick Start with AI',title:'使用 AI 快速开始',content:[
      {type:'prose',text:'将以下提示词复制到 AI 编程工具中，让它完成基础环境搭建：'},
      null,
      {type:'prose',text:'接下来确定应用的视觉主题。每个应用都会使用主题，因此最好在搭建阶段确认视觉方向，而不是等页面完成后再统一修改：'},
      null,
    ]},
    {section:'Install',title:'安装',content:[
      {type:'prose',text:'Astryx 需要 React 19 或更新版本：react 和 react-dom 的版本均应不低于 19.0.0，它们是 @astryxdesign/core 的对等依赖。'},
      {type:'prose',text:'安装核心组件包及其 @stylexjs/stylex 对等依赖，并同时安装主题与 CLI 工具。'},
      null,
      {type:'prose',text:'然后执行 CLI 的 init 命令生成 AI 智能体开发指南（AGENTS.md/CLAUDE.md）。该命令无需交互，适合智能体、CI 和脚本运行；添加 --all 可获得主题和页面构建工作流的指引。'},
      null,
    ]},
    {section:'Upgrade',title:'升级',content:[
      {type:'prose',text:'一次性把应用使用的所有 Astryx 包升级到同一个发行版本。每个主题都会声明所兼容的 Core 版本；如果只升级核心包而保留旧主题，就会产生版本不匹配。'},
      null,
      {type:'prose',text:'将应用使用的其他 Astryx 包也加入升级命令，并通过 --from 传入原 Core 版本。若包管理器延迟安装新版本，应对整个 @astryxdesign/* 范围设置例外；在 pnpm 中可配置 minimumReleaseAgeExclude。不要只放行部分包，以免安装不同版本。'},
    ]},
    {section:'Install once, use everywhere',title:'一次安装，随处使用',content:[
      {type:'prose',text:'也可以在电脑上全局安装 CLI，这样无论在哪个目录都能运行 astryx 命令，包括尚未建立项目时。进入项目后仍会优先使用项目自己的版本，不会影响团队和 CI；推荐同时保留项目依赖。'},
      null,
      {type:'prose',text:'关于项目依赖、全局安装与两者并用的区别，请参阅相关指南；全局模式的其他说明见 Global 文档。'},
    ]},
    {section:'Add base CSS and a theme',title:'添加基础样式和主题',content:[
      {type:'prose',text:'在全局 CSS 中导入重置样式与组件基础样式，然后通过 CLI 的 theme add neutral 命令添加主题。生成的应用主题模块会导入主题生产 CSS 与字体 CSS。'},
      null,
      {type:'prose',text:'运行 theme list 查看全部可选主题。'},
      null,
      {type:'list',items:[
        '`@astryxdesign/theme-neutral`：低饱和简约风格，适合作为基础主题。',
        '`@astryxdesign/theme-butter`：温暖金黄色调，搭配蓝色强调。',
        '`@astryxdesign/theme-chocolate`：浓郁巧克力色与焦糖色。',
        '`@astryxdesign/theme-gothic`：仅深色主题，带有深色墨水和黑色电影风格。',
        '`@astryxdesign/theme-matcha`：植物灵感的大地绿。',
        '`@astryxdesign/theme-stone`：砂岩灵感的温暖中性色。',
        '`@astryxdesign/theme-y2k`：充满活力的千禧年复古流行风格。',
      ]},
      {type:'prose',text:'这些样式使用 CSS 层叠层：重置样式位于 reset 层，组件样式位于 astryx-base 层。如果项目已使用全局 CSS、旧版 reset 或 Tailwind，应显式声明层叠顺序，并为各样式表指定层级；未分层样式及更靠后的层都可能覆盖 astryx-base。开发界面前先检查迁移文档中的层叠层说明。'},
      {type:'prose',text:'有关主题的完整用法，请参阅“使用主题”指南。'},
    ]},
    {section:'Add your first component',title:'添加第一个组件',content:[
      {type:'prose',text:'从组件独立入口导入，不要一次性导入整个包。CLI 的 component <Name> 命令可查询正确路径；这样能够减小打包体积，也让代码意图更明确。'},
      null,
    ]},
    {section:'Customize with StyleX',title:'使用 StyleX 自定义样式',content:[
      {type:'prose',text:'Astryx 支持原生 CSS、className、Tailwind、CSS-in-JS 等多种样式方案。完整说明见“样式”指南。Astryx 也深度集成原子化 CSS-in-JS 工具 StyleX：使用 stylex.create() 定义样式，再通过组件的 xstyle 属性传入。'},
      null,
    ]},
    {section:'Example Apps',title:'示例应用',content:[
      {type:'prose',text:'如需完整可运行的项目，可以克隆仓库中的示例应用。它们已经配置好路由、主题和组件，适合作为起点。'},
      {type:'table',headers:['示例','技术栈','路径'],rows:[
        ['Next.js','Next.js + 主题 CSS','[apps/example-nextjs](https://github.com/meta/astryx/tree/main/apps/example-nextjs)'],
        ['Next.js + StyleX','Next.js + 用于自定义样式的 StyleX','[apps/example-nextjs-stylex](https://github.com/meta/astryx/tree/main/apps/example-nextjs-stylex)'],
        ['Next.js + Tailwind','Next.js + Tailwind 桥接样式','[apps/example-nextjs-tailwind](https://github.com/meta/astryx/tree/main/apps/example-nextjs-tailwind)'],
        ['Vite + Tailwind','Vite + Tailwind 桥接样式','[apps/example-vite-tailwind](https://github.com/meta/astryx/tree/main/apps/example-vite-tailwind)'],
      ]},
      null,
    ]},
    {section:'Explore the CLI',title:'了解 CLI',content:[
      {type:'prose',text:'CLI 是组件、设计令牌、模板和文档的统一查询入口。为保证调用稳定，尤其是在 AI 智能体中使用时，建议在 package.json 中添加对应命令脚本：'},
      null,
      {type:'prose',text:'然后可以使用以下命令查看可用内容：'},
      null,
    ]},
  ],
};