// Copyright (c) MiYoo.

import {getBrowserLocale} from '../../lib/i18n/localeStore';

let ready: Promise<void> | undefined;

/** Official Monaco messages are selected once per document, before loading it. */
export function prepareMonacoLocale(): Promise<void> {
  if (ready) {
    return ready;
  }
  ready =
    getBrowserLocale() === 'en'
      ? Promise.resolve()
      : new Promise<void>(resolve => {
          const script = document.createElement('script');
          script.src = '/monaco/nls.messages.zh-cn.js';
          script.onload = () => resolve();
          script.onerror = () => {
            // Keep the editor usable if its optional language resource is unavailable.
            console.warn(
              'Monaco Chinese messages could not load; using English menus.',
            );
            resolve();
          };
          document.head.append(script);
        });
  return ready;
}
