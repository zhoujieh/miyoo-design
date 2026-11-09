// Copyright (c) MiYoo.

import type {SiteLocale} from './locale';
import {builtinRichtextZhCN} from './builtin-richtext.zh-CN';

const text = 'The quick brown fox jumps over the lazy dog.';
const markdown =
  '# Release notes\n\nSupports **bold**, _italic_, and lists:\n\n- First item\n- Second item\n\n> A blockquote for good measure.';

const canonicalSeed = JSON.stringify({
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            type: 'text',
            version: 1,
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        type: 'paragraph',
        version: 1,
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
});

/** Only reviewed built-in seeds are accepted; arbitrary editor JSON stays data. */
export function localizeBuiltinSeed(value: string, locale: SiteLocale): string {
  if (locale !== 'zh-CN') {
    return value;
  }
  if (Object.hasOwn(builtinRichtextZhCN, value)) {
    return builtinRichtextZhCN[value];
  }
  if (value === markdown) {
    return '# 发布说明\n\n支持**粗体**、_斜体_和列表：\n\n- 第一项\n- 第二项\n\n> 一段引用示例。';
  }
  // This exact schema/text is the ordinary RichTextEditor seed, not an editor
  // persistence migration. IDs, type names, formats and other strings are kept.
  if (value !== canonicalSeed) {
    return value;
  }
  try {
    const data = JSON.parse(value);
    const paragraph = data.root?.children;
    if (
      paragraph?.length !== 1 ||
      paragraph[0].type !== 'paragraph' ||
      paragraph[0].children?.length !== 1
    ) {
      return value;
    }
    const node = paragraph[0].children[0];
    if (node.type !== 'text' || node.text !== text) {
      return value;
    }
    node.text = '敏捷的棕色狐狸跳过了懒狗。';
    return JSON.stringify(data);
  } catch {
    return value;
  }
}
