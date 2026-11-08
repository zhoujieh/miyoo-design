import {reviewedFallbackZhCN} from './reviewed-fallback.zh-CN';
import {chromeZhCN} from './chrome.zh-CN';
import {galleryZhCN} from './gallery.zh-CN';
import {playgroundZhCN} from './playground.zh-CN';
import {contentZhCN} from './content.zh-CN';
import {landingZhCN} from './landing.zh-CN';
import {referenceZhCN} from './reference.zh-CN';
import {extrasZhCN} from './extras.zh-CN';
import {authorZhCN} from '../../generated/authorTranslationsZhCN';
import {accessibilityZhCN} from './accessibility.zh-CN';
import {formatMessage, type MessageValues, type SiteLocale} from './locale';

/** English source strings remain readable and serve as the fallback catalog. */
export const zhCN: Readonly<Record<string, string>> = {
  // Gap-fill only: existing authored translations keep precedence.
  ...reviewedFallbackZhCN,
  ...authorZhCN,
  ...chromeZhCN,
  ...galleryZhCN,
  ...playgroundZhCN,
  ...contentZhCN,
  ...landingZhCN,
  ...referenceZhCN,
  ...extrasZhCN,
  ...accessibilityZhCN,
};

export function translate(
  message: string,
  locale: SiteLocale,
  values?: MessageValues,
): string {
  const key = message.replace(/\s+/g, ' ').trim();
  const translated = locale === 'zh-CN' ? (zhCN[key] ?? message) : message;
  return formatMessage(translated, values);
}
