// Copyright (c) MiYoo.

const fixedLayoutStories = new Set([
    'core-typeahead--logical-order',
    'core-typeahead--incremental-results-scrolled',
    'core-typeahead--incremental-results-below-field-overflow',
    'core-typeahead--rtl-end-lane',
    'core-typeahead--selected-value-in-a-content-sized-parent',
    'core-tokenizer--rtl-end-lane',
    'core-tokenizer--long-token-end-lane',
    'core-basetypeahead--narrow-long-result',
    'core-grid--grid-span-with-long-content',
  ]);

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
  if (['richtext-richtexteditor--markdown-plugins', 'richtext-richtexteditor--markdown-plugins-import-export'].includes(story.id)) return 'Markdown 插件序列化、原文往返与拒绝规则验证语料';
  if (fixedLayoutStories.has(story.id)) return '固定长文本及 RTL 布局回归语料';
  if (story.id === 'core-scrollablearea--rtl-behavior-probe') return 'RTL 行为探针';
  if (['Core/RichTextEditor', 'RichText/RichTextEditor'].includes(story.title) || /^(?:core|richtext)-richtexteditor--/.test(story.id ?? '')) {
    if (/^Markdown parity:/i.test(story.name ?? '')) return 'Markdown 与编辑器渲染一致性测量用例';
  }
  if (story.tags?.includes('visual-baseline')) return '专用视觉回归基线';
  return null;
}
