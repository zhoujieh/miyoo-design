// Copyright (c) MiYoo.

import {translate} from './previewMessages';

/** Search both displayed Chinese and original values without changing input/data. */
export function matchesPreviewQuery(query: string, values: readonly string[]) {
  const normalized = query.trim().toLocaleLowerCase();
  return values.some(
    value =>
      value.toLocaleLowerCase().includes(normalized) ||
      translate(value, 'zh-CN').toLocaleLowerCase().includes(normalized),
  );
}
