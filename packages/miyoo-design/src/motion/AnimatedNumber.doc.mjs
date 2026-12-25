// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'AnimatedNumber',
  displayName: 'Animated Number',
  import: '@zhoujieh/miyoo-design/motion',
  group: 'MiYoo Motion',
  category: 'Utility',
  keywords: [
    'motion',
    'number',
    'counter',
    'rolling',
    'badge',
    'zoom',
    'status',
    'MorphStatusLabel',
  ],
  usage: {
    description:
      'Zero-reflow rolling number wheel built with font-variant-numeric: tabular-nums and compositor-only vertical digit transitions. Ideal for canvas zoom percentages, unread counters, and compact KPI readouts. Paired with MorphStatusLabel for smooth inline action status transitions.',
    anatomy: [
      {
        name: 'Prefix & Suffix Affixes',
        required: false,
        description:
          'Static leading or trailing symbols (such as +, %, or px) anchored outside the rolling digit columns so units stay rock-steady.',
      },
      {
        name: 'Per-Digit Wheel Slot',
        required: true,
        description:
          'Overflow-clipped 1ch-wide tabular column that animates only the digits that changed, rolling up on increment and down on decrement.',
      },
      {
        name: 'Screen-Reader Accessible Label',
        required: false,
        description:
          'Single aria-label summarizing the formatted value so assistive technologies announce one coherent readout rather than individual digit spans.',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          'Use the format prop for zoom percentages, locale grouping, or clamped unread badges (such as 99+).',
      },
      {
        guidance: true,
        description:
          'Pair with MorphStatusLabel when an action button transitions through short status text such as Save -> Saving -> Saved.',
      },
      {
        guidance: true,
        description:
          'Keep static symbols in prefix/suffix so only changing numeric characters roll vertically.',
      },
      {
        guidance: false,
        description:
          'Animate rapidly streaming high-frequency telemetry (60fps frame counters) with per-digit spring wheels; throttle updates or render plain tabular text instead.',
      },
      {
        guidance: false,
        description:
          'Override font-variant-numeric with proportional digits, which causes surrounding toolbar buttons to jitter horizontally.',
      },
    ],
  },
  props: [
    {
      name: 'value',
      type: 'number',
      required: true,
      description:
        'Numeric value rendered with direction-aware per-digit spring rolling.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      description:
        'Optional custom formatter for display output (defaults to String(value)).',
    },
    {
      name: 'prefix',
      type: 'string',
      description: 'Static prefix rendered before the rolling digits.',
    },
    {
      name: 'suffix',
      type: 'string',
      description: 'Static suffix rendered after the rolling digits.',
    },
    {
      name: 'transition',
      type: 'Transition',
      description: 'Spring transition preset for digit wheels.',
      default: 'springSnappy',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class name applied to the outer span.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description: 'Additional inline styles merged onto the outer span.',
    },
    {
      name: 'aria-label',
      type: 'string',
      description:
        'Optional accessible label override for the rendered numeric readout.',
    },
    {
      name: 'data-testid',
      type: 'string',
      description: 'Optional test identifier forwarded to the outer span.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsZh = {
  name: 'AnimatedNumber',
  displayName: 'AnimatedNumber 滚动数字',
  usage: {
    description:
      '基于 tabular-nums 等宽数字与纯合成器纵向滚轮的零重排数字原语，适用于画布缩放比例、未读角标与紧凑指标读数；配套导出 MorphStatusLabel，用于平滑过渡按钮或状态标签文案（如“保存 → 保存中 → 已保存”）。',
    anatomy: [
      {
        name: '静态前后缀',
        required: false,
        description:
          '锚定在数字列两侧的固定符号（如 +、% 或 px），确保数值滚动时单位纹丝不动。',
      },
      {
        name: '逐位数字滚轮槽',
        required: true,
        description:
          '等宽裁切的数字列，仅对发生变化的数位触发纵轴滚轮：数值增大向上滚，数值减小向下滚。',
      },
      {
        name: '无障碍整值读屏标签',
        required: false,
        description:
          '统一的 aria-label 读数，避免屏幕阅读器将拆分后的单个数位逐字播报。',
      },
    ],
    bestPractices: [
      {
        guidance: true,
        description:
          '通过 format 属性统一格式化缩放百分比、千分位数值或封顶未读数（如 99+）。',
      },
      {
        guidance: true,
        description:
          '当操作按钮需要在简短状态文案间切换（如“发布 → 发布中 → 已发布”）时，搭配使用 MorphStatusLabel。',
      },
      {
        guidance: true,
        description:
          '将固定单位放在 prefix / suffix 中，让只有真正变化的数字字符参与纵向滚动。',
      },
      {
        guidance: false,
        description:
          '不要将其用于 60fps 高频流式跳动的实时遥测数据，高频指标应做节流或使用静态等宽数字。',
      },
      {
        guidance: false,
        description:
          '不要覆盖关闭 font-variant-numeric: tabular-nums，否则数字宽度变化会导致周边工具栏按钮左右抖动。',
      },
    ],
  },
  propDescriptions: {
    value: '需要渲染的数值，变更时按增减方向驱动逐位弹簧滚动。',
    format: '可选的自定义格式化函数（默认使用 String(value)）。',
    prefix: '渲染在滚动数字前的静态前缀（例如 "+"）。',
    suffix: '渲染在滚动数字后的静态后缀（例如 "%"）。',
    transition: '驱动数字滚轮过渡的弹簧动效预设。',
    className: '附加在外层行内容器上的自定义 CSS 类名。',
    style: '合并到外层行内容器上的附加内联样式。',
    'aria-label': '覆盖默认格式化读数的无障碍读屏标签。',
    'data-testid': '透传至外层元素的测试标识属性。',
  },
};
