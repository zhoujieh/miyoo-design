// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'MorphSurface',
  displayName: 'Morph Surface',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: [
    'motion',
    'morph',
    'dynamic island',
    'popover',
    'surface',
    'spring',
    'layout',
  ],
  usage: {
    description:
      'Single-container polymorphic surface that smoothly morphs dimensions, corner radius, and elevation across two or more states with concentric overflow:hidden clipping, anchor-pinned auto-flipping expansion, constant backdrop-filter, and unstretched inner content.',
    anatomy: [
      {
        name: 'Outer Morphing Shell',
        required: true,
        description:
          'Single motion container that animates width, height, clamped border-radius, and elevation under springMorph while keeping overflow hidden.',
      },
      {
        name: 'Anchor & Flip Origin',
        required: false,
        description:
          'Pinned corner anchor and automatic viewport-collision direction flip so the surface stays within viewportPadding on narrow screens.',
      },
      {
        name: 'Inner Position Layer',
        required: true,
        description:
          'Unstretched layout="position" layer inside AnimatePresence that cross-fades state children cleanly without distorting typography or controls.',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep backdropFilter constant across states instead of animating blur radius during layout morphs.',
      },
      {
        guidance: true,
        description:
          'Drive all related compact, capsule, and expanded states through one MorphSurface shell so geometry remains continuous.',
      },
      {
        guidance: true,
        description:
          'Wrap the root application in MiYooProvider or MotionConfig reducedMotion="user" so reduced-motion users receive immediate dimension snaps without FLIP scale distortion.',
      },
      {
        guidance: false,
        description:
          'Swap disconnected popover portals when transitioning between a floating pill and its expanded panel, which breaks spatial continuity.',
      },
      {
        guidance: false,
        description:
          'Animate backdrop-filter blur values inside states[key].style, which triggers expensive per-frame compositor repaints.',
      },
    ],
  },
  props: [
    {
      name: 'state',
      type: 'S (extends string)',
      required: true,
      description: 'Active state key driving the single-container morph.',
    },
    {
      name: 'children',
      type: 'ReactNode | ((state: S) => ReactNode)',
      required: true,
      description:
        'Content rendered inside the unstretched layout="position" inner layer; accepts a node or render function receiving the active state.',
    },
    {
      name: 'states',
      type: 'Partial<Record<S, MorphStateConfig>>',
      description:
        'Per-state visual configuration overriding borderRadius, width, height, boxShadow, style, and className. Oversized pill radii (>= 999) are automatically clamped to half the numeric height.',
    },
    {
      name: 'anchor',
      type: "'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'",
      description:
        'Pinned anchor corner kept stationary during expansion and collapse.',
      default: "'bottom-left'",
    },
    {
      name: 'expandDirection',
      type: "'auto' | 'right-down' | 'right-up' | 'left-down' | 'left-up'",
      description:
        'Expansion direction relative to the anchor; auto flips horizontally or vertically when viewport space is tight.',
      default: "'auto'",
    },
    {
      name: 'transition',
      type: 'Transition',
      description: 'Spring transition preset for the outer morphing shell.',
      default: 'springMorph',
    },
    {
      name: 'backdropFilter',
      type: 'string',
      description:
        'Optional constant CSS backdrop-filter applied without animating blur radius.',
    },
    {
      name: 'viewportPadding',
      type: 'number',
      description:
        'Fallback viewport padding in pixels used for auto-flip collision checks.',
      default: '16',
    },
    {
      name: 'portalContainer',
      type: 'Element | DocumentFragment | null',
      description:
        'Optional FloatingPortal target container so the morphing surface escapes ancestor overflow:hidden or transform clipping.',
    },
    {
      name: 'layoutId',
      type: 'string',
      description:
        'Unique layout projection key for isolating nested MorphSurface instances.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class name applied to the outer shell.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description: 'Additional inline styles merged onto the outer shell.',
    },
    {
      name: 'role',
      type: 'string',
      description: 'Accessible ARIA role for the outer morphing container.',
    },
    {
      name: 'aria-label',
      type: 'string',
      description: 'Accessible label for the outer morphing container.',
    },
    {
      name: 'data-testid',
      type: 'string',
      description: 'Optional test identifier forwarded to the outer shell.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'MorphSurface',
  displayName: 'MorphSurface 变形容器',
  usage: {
    description:
      '单容器多态变形原语，在 2～3+ 个状态之间平滑过渡尺寸、圆角与层级阴影；内置同心圆角 overflow:hidden 裁切、锚点自动防溢出翻转、恒定毛玻璃以及无拉伸内层内容过渡。',
    anatomy: [
      {
        name: '外层变形壳',
        required: true,
        description:
          '单一 motion 容器，基于 springMorph 平滑插值宽高、钳位圆角与阴影，并保持 overflow:hidden 同心裁切。',
      },
      {
        name: '锚点与防溢出方向',
        required: false,
        description:
          '固定展开基准角并在窄屏空间不足时自动翻转展开方向，确保容器始终留在 viewportPadding 安全边距内。',
      },
      {
        name: '内层定位画布',
        required: true,
        description:
          '位于 AnimatePresence 内部、使用 layout="position" 的无拉伸内容层，切换状态时柔和淡入淡出而不扭曲文字与控件。',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          '通过 backdropFilter 在整个变形周期保持恒定模糊值，避免在状态间插值模糊半径。',
      },
      {
        guidance: true,
        description:
          '将圆点、胶囊与展开面板收拢到同一个 MorphSurface 容器中，保持连续的物理空间关系。',
      },
      {
        guidance: true,
        description:
          '在应用根部包裹 MiYooProvider 或 MotionConfig reducedMotion="user"，让开启减弱动态的用户获得即时无拉伸的尺寸切换。',
      },
      {
        guidance: false,
        description:
          '不要在悬浮胶囊与展开浮层之间硬切两个互不关联的 Popover 节点，这会打断视觉连续性。',
      },
      {
        guidance: false,
        description:
          '不要在 states[key].style 中逐帧动画化 backdrop-filter 的 blur 数值，以免造成严重的合成器重绘卡顿。',
      },
    ],
  },
  propDescriptions: {
    state: '当前激活的状态键值，变更时驱动外层单容器平滑变形。',
    children:
      '渲染在无拉伸 layout="position" 内层中的内容，支持直接传入 ReactNode 或接收当前状态的渲染函数。',
    states:
      '按状态键值配置的视觉参数（borderRadius、width、height、boxShadow、style、className）；超大胶囊圆角（>= 999）会自动钳位为高度的一半以防止变形中段鼓包。',
    anchor: '变形展开与收起时保持静止的锚点角落。',
    expandDirection:
      '相对锚点的展开方向；设为 auto 时会在视口边界空间不足时自动水平或垂直翻转。',
    transition: '驱动外层容器变形的弹簧动效配置。',
    backdropFilter:
      '可选的恒定 CSS backdrop-filter 滤镜，不参与变形过程中的模糊半径插值。',
    viewportPadding: '自动防溢出翻转计算使用的视口安全边距（像素）。',
    portalContainer:
      '可选的 FloatingPortal 挂载目标节点，避免变形容器被祖先 overflow:hidden 或 transform 裁切。',
    layoutId: '用于隔离嵌套 MorphSurface 布局投影的唯一标识。',
    className: '附加在外层变形容器上的自定义 CSS 类名。',
    style: '合并到外层变形容器上的附加内联样式。',
    role: '外层变形容器的 ARIA 语义角色。',
    'aria-label': '外层变形容器的无障碍读屏标签。',
    'data-testid': '透传至外层容器的测试标识属性。',
  },
};
