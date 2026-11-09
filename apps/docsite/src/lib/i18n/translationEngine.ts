// Copyright (c) MiYoo.

import preservedNames from './preserved-names.json';
import technicalValues from './preserved-technical-values.json';
import {formatMessage, type MessageValues, type SiteLocale} from './locale';

const originalNames = new Set([
  ...technicalValues,
  ...preservedNames.people,
  ...preservedNames.brands,
  ...preservedNames.fonts,
]);

export function createTranslator(zhCN: Readonly<Record<string, string>>) {
  const dynamicMessages = Object.entries(zhCN)
    .filter(([source]) => /\{\w+\}/.test(source))
    .map(([source, translation]) => {
      const names: string[] = [];
      const pattern = new RegExp(
        `^${source
          .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          .replace(/\\\{(\w+)\\\}/g, (_placeholder, name: string) => {
            names.push(name);
            return /^(?:count|number|day|number\d+)$/.test(name)
              ? '([+-]?(?:\\d+(?:[.,]\\d+)*|\\.\\d+))'
              : '(.+?)';
          })}$`,
      );
      return {
        pattern,
        names,
        translation,
        literalLength: source.replace(/\{\w+\}/g, '').length,
      };
    })
    .sort(
      (a, b) =>
        b.literalLength - a.literalLength ||
        a.names.length - b.names.length ||
        b.pattern.source.length - a.pattern.source.length,
    );

  function translate(
    message: string,
    locale: SiteLocale,
    values?: MessageValues,
  ): string {
    const key = message.replace(/\s+/g, ' ').trim();
    if (originalNames.has(key)) {
      return message;
    }
    // Type/table values are code even when a legacy catalog happened to contain them.
    if (/^\{[^{}]+\}(?:\[\])*$/.test(key) && /[:;?]/.test(key)) {
      return message;
    }
    let translated = message;
    if (locale === 'zh-CN') {
      translated = zhCN[key] ?? translatePattern(key) ?? message;
    }
    return formatMessage(translated, values);
  }

  function translatePattern(message: string): string | undefined {
    for (const {pattern, names, translation} of dynamicMessages) {
      const match = message.match(pattern);
      if (!match) {
        continue;
      }
      const values = Object.fromEntries(
        names.map((name, index) => [name, match[index + 1]]),
      );
      // Captured names may be user data or API identifiers, not interface copy.
      return formatMessage(translation, values);
    }
    return undefined;
  }

  return translate;
}
