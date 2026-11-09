// Copyright (c) Meta Platforms, Inc. and affiliates.

/** Reviewed accessibility translations used across component reference pages. */
export const accessibilityZhCN: Record<string, string> = {
  '{component} {theme} theme {mode} mode contrast results':
    '{component} 在 {theme} 主题{mode}模式下的对比度结果',
  'View all {results} for {mode} mode {variant}':
    '查看{mode}模式下 {variant} 的全部{results}',
  'Detailed results for {label}.': '{label}的详细结果。',
  '{mode} mode {variant} {name} contrast details':
    '{mode}模式下 {variant} {name}的对比度详情',
  '{count} results': '{count} 项结果',
  '{count} badge results': '{count} 项徽标结果',
  'Foreground {foreground} on background {background}':
    '前景色 {foreground}，背景色 {background}',
  'Text label': '文本标签',
  'Essential icon or spinner arc': '关键图标或加载指示器弧线',
  'Visible control boundary': '控件可见边界',
  'Keyboard focus indicator': '键盘焦点指示器',
  'Disabled appearance': '禁用状态外观',
  Rest: '默认状态',
  Hover: '悬停',
  'Pointer down': '按下指针',
  'Icon only': '仅图标',
  Loading: '加载中',
  'Focus visible': '焦点可见',
  Disabled: '禁用',
  'Color contrast': '颜色对比度',
  Keyboard: '键盘操作',
  Semantics: '语义',
  Content: '内容',
  'Not required': '无要求',
  '3:1 if needed': '必要时达到 3:1',
  'Text in each button must have at least 4.5:1 contrast with its background in every state. For Hover and Pointer down, measure the final background after the overlay is applied.':
    '每个按钮在所有状态下的文字与背景对比度至少达到 4.5:1。测量悬停和按下状态时，应使用叠加层生效后的最终背景颜色。',
  'An icon used instead of text must have at least 3:1 contrast with the button background. The moving spinner arc must also meet 3:1. An icon beside a visible label does not need its own check.':
    '代替文字使用的图标与按钮背景对比度至少达到 3:1。加载中的旋转指示器也必须达到 3:1；位于可见文字标签旁的辅助图标无需单独检查。',
  'Some groups need a divider or edge to show each button. That divider or edge must have at least 3:1 contrast.':
    '部分按钮组需要通过分隔线或边界区分按钮。此类分隔线或边界与相邻背景的对比度至少达到 3:1。',
  'The focus outline must have at least 3:1 contrast with the area around it.':
    '焦点轮廓与周围区域的对比度至少达到 3:1。',
  'Disabled controls do not need to meet these contrast ratios.':
    '禁用状态的控件不要求达到这些对比度标准。',
};
