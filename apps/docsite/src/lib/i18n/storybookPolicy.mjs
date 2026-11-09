// Copyright (c) MiYoo.

/** Preserve verification fixtures while ordinary documented examples localize. */
export function preservedStoryReason(story) {
  if (/^a11y\//i.test(story.title ?? '') || /^a11y-/.test(story.id ?? '')) {
    return '专用无障碍及键盘验证用例';
  }
  if (story.title === 'Core/CalendarHydration' || /^core-calendarhydration--/.test(story.id ?? '')) {
    return '服务器渲染与水合验证用例';
  }
  if (['Lab/ChartStreamPerf', 'Lab/CodeEditorPerf'].includes(story.title) || /^lab-(?:chartstreamperf|codeeditorperf)--/.test(story.id ?? '')) {
    return '专用性能测量用例';
  }
  if (/^Accessibility\s*\//.test(story.name ?? '')) return '专用无障碍验证用例';
  if (/^Readiness\s*\//.test(story.name ?? '')) return '专用布局及交互就绪验证用例';
  if (story.id === 'core-scrollablearea--rtl-behavior-probe') return 'RTL 行为探针';
  if (['Core/RichTextEditor', 'RichText/RichTextEditor'].includes(story.title) || /^(?:core|richtext)-richtexteditor--/.test(story.id ?? '')) {
    if (/^Markdown parity:/i.test(story.name ?? '')) return 'Markdown 与编辑器渲染一致性测量用例';
  }
  if (story.tags?.includes('visual-baseline')) return '专用视觉回归基线';
  return null;
}
