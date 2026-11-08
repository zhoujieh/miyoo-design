// Chinese language pack for motion foundations.
export const docsZh = {
  description: '定义动画和过渡的时长与缓动曲线，保持整个产品的动效一致。',
  sections: [
    {section:'Overview',title:'概览',content:[
      {type:'prose',text:'动效主要承担两个作用：帮助理解界面变化，以及让操作感受更自然。面板展开时的动画能让用户追踪内容变化和新内容的位置，降低认知负担并传递及时反馈。'},
      {type:'prose',text:'经过适度调校的动效还能增加产品的精致感，即便用户无法具体描述，也能感受到区别。'},
      {type:'prose',text:'设计系统提供统一的时长令牌和缓动令牌，让这些动效在整个应用内保持一致。'},
    ]},
    {section:'Duration',title:'持续时间',content:[
      {type:'prose',text:'提供快、中、慢三个时长区间共九级令牌，以及标准退出时长 --duration-exit，默认跟随 --duration-fast。'},
      null,
    ]},
    {section:'Easing',title:'缓动曲线',content:[
      {type:'prose',text:'提供四种缓动曲线。--ease-standard 为减速曲线，适用于状态切换；--ease-entrance 适用于元素进入，--ease-move 适用于界面内移动，两者由主题的 character 控制，standard 模式下与 --ease-standard 相同。--ease-exit 为加速曲线，适用于元素离开：从静止起步并迅速离开，在完整持续时间内仍能感知移动；该曲线不会受 character 改变。'},
      null,
    ]},
    {section:'Where Motion Helps',title:'适合使用动效的场景',content:[
      {type:'prose',text:'面板、对话框和折叠区块瞬间出现容易让用户失去方向感；适度的进入动画可提供视觉线索。Toast 与通知只需轻微进入效果即可被注意，不应造成惊扰。开关变化或选中高亮等状态切换可以用短暂过渡增强连贯性。'},
      {type:'prose',text:'共同原则是：只有当用户需要理解发生了什么，动效才具有价值。'},
    ]},
    {section:'Where Motion Hurts',title:'应避免动效的场景',content:[
      {type:'prose',text:'表格行悬停、列表项高亮等高频交互不宜添加明显延迟。用户每分钟可能操作数十次，这些状态应该足够迅速，让界面始终跟得上指针。'},
      {type:'prose',text:'阻塞交互的动画问题更严重。例如用户必须等面板滑入结束才能点击内部元素，动效便成为障碍。任何动画都不应阻止用户执行下一步操作。'},
    ]},
    {section:'Movement Principles',title:'运动方向原则',content:[
      {type:'list',items:[
        '并非每个元素都需要退出动画。Tooltip、HoverCard、DropdownMenu 等用户已经移开注意力的元素可以立即消失；只有面板或对话框关闭等有助于方向感的场景才适合退出动画。',
        '退出动效应与进入动效对应：从右侧滑入的面板应向右侧滑出。',
        '运动方向应匹配导航语义：进入更深层内容向前移动，返回上一级则向后移动，帮助用户理解应用结构。',
        '上下文浮层应与触发元素建立空间联系：下拉菜单从按钮附近展开，Popover 在所描述元素附近出现。全局命令面板和 Toast 则使用各自固定位置。',
      ]},
    ]},
    {section:'Respecting User Preferences',title:'尊重用户减少动态效果的设置',content:[
      {type:'prose',text:'部分用户对运动动画敏感。当操作系统开启减少动态效果时，Astryx 在鼠标或触控板操作下立即切换；触屏则仅使用不超过 200ms 的透明度交叉淡入淡出，不发生空间移动。进度填充等原地数值变化直接切换到新值。自定义动效也应通过 prefers-reduced-motion 媒体查询遵循相同原则，必要时结合 pointer: coarse 区分触屏。'},
    ]},
    {section:'Animate with motion tokens',title:'使用动效令牌',content:[
      {type:'prose',text:'过渡时长和缓动应使用设计系统令牌，这样修改主题动效后，自定义动画也会同步调整。元素进入使用 --ease-entrance，屏幕内移动使用 --ease-move，二者跟随 character；元素退出使用 --ease-exit，始终保持一致。'},
      null,
    ]},
    {section:'Tune motion from the theme',title:'通过主题调整动效',content:[
      {type:'prose',text:'主题通过 defineTheme 的 motion 配置决定动效节奏与风格。配置会影响 CSS 动效令牌，tempo 也会调整触屏弹簧动画的时序，弹簧暂不跟随 character。所有主题都必须遵循用户的减少动态效果偏好。'},
      {type:'list',items:[
        'tempo 按比例调整所有动画时长：1 表示 Astryx 默认速度，0.75 最快，1.5 最慢（超出范围的数值会被截断）。',
        'character 控制动效的表现：crisp 减速且不回弹，standard 为默认，expressive 在进入和移动时有轻微过冲；退出和淡入淡出始终不回弹。',
      ]},
      null,
      {type:'prose',text:'与手势或系统直接关联的运动不会受这些配置影响：手指跟踪、惯性与橡皮筋效果、屏幕键盘、按压触发延迟、取消距离与点按闪光、悬停意图延迟、手势阈值、Spinner 和 Skeleton 等忙碌指示器循环，以及减少动态效果时的 200ms 淡入淡出。'},
      {type:'prose',text:'优先级由低到高依次为：motion 配置，其次是显式的时长等级（fast、medium、slow、ratio），最后是 tokens 覆盖。不配置 motion 的主题会保持原有表现。'},
    ]},
    {section:'Best Practices',title:'最佳实践',content:[
      {type:'list',items:[
        '为空间变化添加动画，例如面板打开、内容展开、元素进入屏幕。',
        '高频的小交互使用 fast 时长令牌；会重新排列布局的较大变化使用 medium。',
        '始终遵循操作系统层面的减少动态效果设置。',
      ]},
      {type:'list',items:[
        '不要让悬停或高频交互看起来跟不上用户操作。',
        '不要让动画阻碍用户点击新内容，过渡可以继续，但必须允许下一步交互。',
        '不要使用与元素来源或去向矛盾的运动方向。',
      ]},
    ]},
  ],
};