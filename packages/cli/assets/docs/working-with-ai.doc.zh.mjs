// Chinese language pack for AI-assisted development documentation.
export const docsZh = {
  description: '配置 Codex、Cursor 等 AI 编程工具，让智能体根据真实组件文档生成正确的界面代码。',
  sections: [
    {section:'Overview',title:'概览',content:[
      {type:'prose',text:'设计系统采用一致的命名、可预测的属性结构和结构化 CLI 文档，方便 AI 理解。然而模型仍需要准确的项目上下文，否则容易退回通用 React 写法，甚至编造不存在的属性。'},
      {type:'prose',text:'CLI 提供智能体文档生成能力，可为选定的 AI 工具创建上下文文件。通过一条命令，智能体就能获取组件 API、规则和使用示例。'},
    ]},
    {section:'Set up agent docs',title:'配置智能体文档',content:[
      {type:'prose',text:'让 AI 安装 CLI 并初始化自身使用的项目规则：'},
      null,
      {type:'prose',text:'init --features agents 会从当前安装的设计系统生成组件索引、行为规则、CLI 使用说明及集成包指南。升级项目依赖后，upgrade --from <原版本> 会报告规则是否过期，添加 --apply 可以更新。'},
      {type:'prose',text:'默认情况下，规则写入项目根目录的 AGENTS.md。项目根目录由 package.json 中的 Astryx 依赖确定，否则采用就近的 package.json 目录，并在仓库根目录停止搜索。在用户主目录及其中的工具配置文件夹中，init 不会误创建项目规则。为兼容不同工具，已有 CLAUDE.md、.claude/CLAUDE.md 和 GEMINI.md 时会按各工具读取规则的方式同步或引用 AGENTS.md；升级命令只维护 Astryx 标记区块，不修改周围的项目内容。可通过以下参数指定目标工具：'},
      null,
      {type:'prose',text:'指定 --agent all 时，GEMINI.md 保留对 AGENTS.md 的导入；指定 --agent claude 或 all 时，CLI 会根据项目是否忽略 CLAUDE.md 决定规则副本保留的位置，避免同时维护多个冲突副本。init --remove-agents 可移除对应的智能体规则。'},
      {type:'prose',text:'对于项目外使用的智能体，全局安装会提供简短的 Astryx Skill，存放于 ~/.agents/skills/astryx/SKILL.md，并关联到各工具的技能目录。init --user 可以创建它，配合 --remove-agents 可以移除。进入项目后，应优先遵循项目自己的 AGENTS.md。'},
    ]},
    {section:'What Gets Generated',title:'生成的规则包含什么',content:[
      {type:'prose',text:'生成的智能体上下文会要求 AI 在编写任何界面代码之前遵循以下三步流程：'},
      {type:'list',items:[
        '先运行 build <需求>，获取最合适的页面模板、两个替代模板，以及缺失区域所需的区块和组件。',
        '然后运行 template <名称> <路径>，把模板生成到项目中，保留它的框架与间距，再替换业务内容。',
        '最后运行 component <组件名>，核对所使用组件的属性与示例。',
      ]},
      {type:'prose',text:'规则还会避免常见错误，例如不基于模板开始页面、过度使用原生 div、随意写内联样式或硬编码值；同时包含 CLI 速查表，以及已配置集成包提供的扩展说明。完成设置后，无需反复手动纠正 AI 的基础组件使用约定。'},
    ]},
    {section:'Cursor Setup',title:'Cursor 配置',content:[
      {type:'prose',text:'Cursor 从 .cursor/rules/ 读取项目规则。你可以在该目录中为 Astryx 建立独立规则，例如 .cursor/rules/astryx.mdc；路径必须相对于项目根目录，不能使用绝对路径。'},
      null,
      {type:'prose',text:'再次运行命令只会更新 Astryx 管理的区块，保留顶部自定义 frontmatter，例如 alwaysApply: true。'},
    ]},
    {section:'Checking Your Setup',title:'验证智能体是否配置正确',content:[
      {type:'prose',text:'在让 AI 编写组件之前，先让它回答以下问题。如果无法回答，就应该先生成并阅读智能体规则文件。'},
      null,
    ]},
    {section:'The astryx Pattern',title:'可靠调用 astryx 命令',content:[
      {type:'prose',text:'AI 经常猜错 CLI 的入口路径，例如使用不存在的 docs.mjs 而不是 astryx.mjs，导致命令失败。在 package.json 中添加指向真实可执行入口的脚本别名，可以避免此类问题。'},
      null,
      {type:'prose',text:'配置后，智能体通过 npm run astryx -- component --list 调用 CLI，不需要猜测二进制路径。-- 是 npm 将后续参数传给脚本的标准分隔符。'},
      null,
    ]},
    {section:'Shorter output: --detail and --dense',title:'减少输出：--detail 与 --dense',content:[
      {type:'prose',text:'如果需要更短的文档内容，可以使用 --detail brief（每章节一行）或 --detail compact；有简版内容的文档可以使用 --dense。在向 ChatGPT 等网页 AI 工具粘贴 CLI 输出时，这些参数能够降低上下文消耗。'},
      null,
    ]},
    {section:'MCP Server',title:'MCP 服务',content:[
      {type:'prose',text:'Astryx 提供标准 Model Context Protocol（MCP）服务，兼容 MCP 的 AI 编程工具可直接连接。连接后，AI 可以按需搜索组件、读取完整文档与示例，而不必手动复制 CLI 输出。'},
      {type:'prose',text:'MCP 提供两个主要工具：search(query) 搜索组件、文档和模板；get(name) 获取组件的完整属性、使用说明与示例。'},
      {type:'prose',text:'将服务器地址加入当前 AI 工具的 MCP 配置文件。它是远程 HTTP 服务，不同客户端的配置格式不同，必须使用对应示例。无法识别的传输类型可能只产生警告，导致服务看似连接却没有工具。'},
      null,
      {type:'prose',text:'Claude Code 也可以通过终端命令写入相同配置。'},
      null,null,null,
      {type:'prose',text:'Claude Desktop 的配置方式不同：本地配置文件只保存 stdio 服务，需要从 Settings → Connectors → Add custom connector 添加远程 HTTP 连接，并填入相应地址。'},
      {type:'prose',text:'成功连接后，AI 工具可以使用自然语言搜索组件，例如“下拉菜单”“成功提示”，并直接读取完整用法。服务使用与组件文档一致的关键词索引，因此改进组件文档也会同步提升搜索质量。'},
    ]},
    {section:'In global mode',title:'全局模式',content:[
      {type:'prose',text:'全局安装会在用户主目录提供 Astryx Skill，并关联到智能体读取的技能目录，让项目外的 AI 也能发现设计系统。进入项目后，以项目自身的智能体规则为优先。更多内容参见全局模式和计算机智能体指南。'},
    ]},
  ],
};