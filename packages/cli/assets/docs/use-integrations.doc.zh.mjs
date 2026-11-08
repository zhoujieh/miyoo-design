// Chinese language pack for integration workflows.
export const docsZh = {
  description: '安装、发现并使用扩展组件、模板、主题与文档的集成包。',
  sections: [
    {section:'Discover integrations',title:'发现集成包',content:[
      {type:'prose',text:'集成包可为 Astryx 添加组件、模板、主题、文档和代码迁移工具，并以普通 npm 包的形式发布。'},
      {type:'prose',text:'可以使用 CLI 搜索需要的功能：'},
      null,
      {type:'prose',text:'search 会检索 CLI 已知的所有组件、文档、模板、主题和 Hook。例如搜索 carousel，无论它属于组件、模板还是文档，都能找到。discover 列出项目已有的集成包及可添加的候选集成包。'},
    ]},
    {section:'Install an integration',title:'安装集成包',content:[
      {type:'prose',text:'通过包管理器安装集成包即可。集成包支持自动关联：CLI 会从项目依赖中发现它们，无需重复配置。'},
      null,
      {type:'prose',text:'运行 astryx doctor 检查集成是否生效。若需要加载并非直接依赖的包，可以在 astryx.config.mjs 中显式声明。'},
      null,
    ]},
    {section:'Use what it adds',title:'使用集成提供的能力',content:[
      {type:'prose',text:'安装后，集成包提供的能力会与 Core 组件一起显示：'},
      {type:'list',items:[
        'astryx component --list 会把集成组件与 Core 组件一起列出。',
        'astryx template --list 会列出集成提供的页面及区块模板。',
        'astryx theme list 会列出集成主题；可通过 theme add <slug> 并指定 --package 安装。',
        'astryx docs 会显示集成提供的文档。',
        'astryx search <query> 可搜索所有已安装集成的内容。',
      ]},
      {type:'prose',text:'按集成包文档说明的子路径导入组件。运行 astryx component <Name> 可以查询准确的导入路径。'},
      null,
      {type:'prose',text:'主题的使用方法参见“使用主题”；如果希望编写自己的集成包，请查阅“集成包开发”指南。'},
    ]},
    {section:'Check for problems',title:'检查集成问题',content:[
      {type:'prose',text:'运行 astryx doctor 可查看所有集成包的问题，例如缺少根入口、贡献内容无效或 CLI 版本不匹配。它会集中列出所有已发现的问题。'},
      null,
    ]},
  ],
};