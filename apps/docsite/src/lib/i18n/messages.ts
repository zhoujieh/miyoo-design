// Copyright (c) Meta Platforms, Inc. and affiliates.

import preservedNames from './preserved-names.json';
import {themeToolsZhCN} from './theme-tools.zh-CN';
import {renderedPreviewZhCN} from './rendered-preview.zh-CN';
import {reviewedFallbackZhCN} from './reviewed-fallback.zh-CN';
import {machineFallbackZhCN} from './machine-fallback.zh-CN';
import {previewLabelsZhCN} from './preview-labels.zh-CN';
import {chromeZhCN} from './chrome.zh-CN';
import {galleryZhCN} from './gallery.zh-CN';
import {playgroundZhCN} from './playground.zh-CN';
import {contentZhCN} from './content.zh-CN';
import {landingZhCN} from './landing.zh-CN';
import {referenceZhCN} from './reference.zh-CN';
import {extrasZhCN} from './extras.zh-CN';
import {authorZhCN} from '../../generated/authorTranslationsZhCN';
import {componentLabelsZhCN} from './component-labels.zh-CN';
import {accessibilityZhCN} from './accessibility.zh-CN';
import {formatMessage, type MessageValues, type SiteLocale} from './locale';

/** English source strings remain readable and serve as the fallback catalog. */
export const zhCN: Readonly<Record<string, string>> = {
  // Gap-fill only: existing authored translations keep precedence.
  ...machineFallbackZhCN,
  ...previewLabelsZhCN,
  ...reviewedFallbackZhCN,
  ...authorZhCN,
  ...chromeZhCN,
  ...galleryZhCN,
  ...playgroundZhCN,
  ...contentZhCN,
  ...landingZhCN,
  ...referenceZhCN,
  ...extrasZhCN,
  ...renderedPreviewZhCN,
  ...themeToolsZhCN,
  ...componentLabelsZhCN,
  ...accessibilityZhCN,
};

const originalNames = new Set([
  ...preservedNames.people,
  ...preservedNames.brands,
  ...preservedNames.fonts,
]);

const dynamicMessages = Object.entries(zhCN)
  .filter(([source]) => /\{\w+\}/.test(source))
  .map(([source, translation]) => {
    const names: string[] = [];
    const pattern = new RegExp(
      `^${source
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\\\{(\w+)\\\}/g, (_placeholder, name: string) => {
          names.push(name);
          return '(.+?)';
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

export function translate(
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
