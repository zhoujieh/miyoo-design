// Chinese language pack for source and UX quality review.
export const docsZh = {
  description: '结合产品与仓库事实，检查 Astryx 组件代码的正确性、一致性和交互体验。',
  sections: [
    {section:'Understand the app',title:'理解应用上下文',content:[
      {type:'prose',text:'不要脱离应用上下文单独评价某个文件或界面。应先了解产品目标、用户任务与既有实现，才能判断某种模式正确、一致还是存在缺陷。'},
      null,
      {type:'prose',text:'评审时保留上下文，并将无法确认的事项标记为 not inspected。不要仅因项目已有的明确约定与通用模板不同就认定为问题；任何建议都应有具体依据。'},
    ]},
    {section:'Choose the review',title:'确定评审范围',content:[
      {type:'prose',text:'针对一个明确的代码版本、产品界面、路由或组件，在所属应用上下文中开展评审。选择能够回答问题的最小评审范围。'},
      null,
      {type:'prose',text:'如果只有一份源码，也应完成能进行的源码检查，并利用现有项目背景。报告明确的代码障碍，同时列出缺少的产品目标、路由、同类页面、主题、设计规范等上下文，不要假装已经验证了这些内容。'},
      {type:'prose',text:'本指南中的 astryx 指项目实际安装的 CLI 调用方式，例如本地可执行文件或现有脚本。如果没有安装，需如实报告该证据缺口，不应猜测输出。'},
      {type:'prose',text:'截图只能证明可见结果，不能证明使用了哪些导入、组件或样式；源码也无法单独证明响应式、交互、颜色模式与最终视觉表现。应按证据范围分别判断。'},
    ]},
    {section:'Apply the shared rubric',title:'应用统一评审标准',content:[
      {type:'prose',text:'每个类别标记为 good、needs work 或 not inspected。所有依赖应用上下文的结论必须引用对应的路由、同类页面、项目指南、主题、组件目录或用户需求作为依据。'},
      null,
      {type:'prose',text:'将某种实现判定为自定义或错误之前，先与相邻页面和已安装组件目录比较。项目自有的封装或集成组件如果已经满足任务，应优先复用。'},
      null,
      {type:'prose',text:'当原生元素提供必需的语义且 Astryx 没有等价组件时，应保留原生元素，例如提供原生提交行为的 form、保存表单状态的 hidden input。不要为了形式统一而替换成语义不正确的组件。'},
      null,
      {type:'prose',text:'评审标准不提供虚构的综合分数。它应明确回答产品代码是否正确使用 Astryx，而不是对不适用的模板字段或未检查的浏览器状态打分。'},
    ]},
    {section:'Collect the evidence',title:'收集证据',content:[]},
    {section:'Ask an agent',title:'委托 AI 智能体检查',content:[
      {type:'prose',text:'先进行只读评审，保留原始问题和依据。使用以下提示词前，将占位符替换为实际项目与页面信息。'},
      null,
    ]},
    {section:'Verify, improve, and repeat',title:'验证、改进并复查',content:[
      null,
      {type:'prose',text:'对于集成模板，需要结合模板包与复制流程完成评分验证；普通业务代码只需给出有证据支撑的分类评审结果，不必增加没有实际意义的总分。'},
    ]},
  ],
};