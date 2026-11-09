// Copyright (c) Meta Platforms, Inc. and affiliates.

import {previewBodyZhCN} from './preview-body.zh-CN';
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
import {createTranslator} from './translationEngine';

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
  ...previewBodyZhCN,
};

export const translate = createTranslator(zhCN);
