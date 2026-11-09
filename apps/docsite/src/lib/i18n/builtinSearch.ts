// Copyright (c) MiYoo.

import type {SearchableItem, SearchSource} from '@astryxdesign/core/Typeahead';
import type {SiteLocale} from './locale';

/** Context-specific sample data; Apple here is a fruit, not the brand. */
export const fruitLabels: Readonly<Record<string, string>> = {
  Apple: '苹果',
  Banana: '香蕉',
  Cherry: '樱桃',
  Date: '椰枣',
  Elderberry: '接骨木果',
  Fig: '无花果',
  Grape: '葡萄',
  Honeydew: '蜜瓜',
  'Elderberry and Blackcurrant Preserve': '接骨木与黑加仑果酱',
};

/** Only for reviewed finite demo sources whose empty query returns all items. */
export function localizeFiniteSearch<T extends SearchableItem>(
  source: SearchSource<T>,
  labels: Readonly<Record<string, string>> | ((value: string) => string),
  locale: SiteLocale,
): SearchSource<T> {
  if (locale === 'en') {
    return source;
  }
  const label = (value: string) =>
    typeof labels === 'function' ? labels(value) : (labels[value] ?? value);
  const display = (items: T[]) =>
    items.map(item =>
      label(item.label) !== item.label
        ? {...item, label: label(item.label)}
        : item,
    );
  const map = (result: T[] | Promise<T[]>, fn: (items: T[]) => T[]) =>
    Array.isArray(result) ? fn(result) : result.then(fn);
  return {
    search(query, context) {
      const normalized = query.toLocaleLowerCase();
      const translatedQuery = /[\u3400-\u9fff]/u.test(query);
      if (!translatedQuery) {
        return map(
          source.search(
            query,
            context
              ? {update: items => context.update(display(items))}
              : undefined,
          ),
          display,
        );
      }
      const matches = (items: T[]) =>
        display(
          items.filter(
            item =>
              item.label.toLocaleLowerCase().includes(normalized) ||
              label(item.label).toLocaleLowerCase().includes(normalized),
          ),
        );
      return map(
        source.search(
          '',
          context
            ? {update: items => context.update(matches(items))}
            : undefined,
        ),
        matches,
      );
    },
    bootstrap: () => map(source.bootstrap(), display),
    ...(source.cancel ? {cancel: () => source.cancel?.()} : {}),
  };
}
