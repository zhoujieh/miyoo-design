// Copyright (c) MiYoo.

'use client';

import {useEffect} from 'react';
import {useLocale} from './LocaleProvider';
import {SITE_NAME} from '../lib/siteConfig';

/** Keep the browser title bilingual; canonical search/social metadata stays server-rendered Chinese. */
export function LocalizedMetadata() {
  const {t} = useLocale();
  useEffect(() => {
    const content = (name: string) =>
      document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
        ?.content;
    const update = () => {
      const source = content('miyoo-page-title');
      if (!source) {
        return;
      }
      const title =
        content('miyoo-page-title-identifier') === 'true' ? source : t(source);
      const brandedTitle =
        content('miyoo-page-title-root') === 'true'
          ? title
          : `${title} · ${t(SITE_NAME)}`;
      if (document.title !== brandedTitle) {
        document.title = brandedTitle;
      }
    };
    update();
    const observer = new MutationObserver(records => {
      if (
        records.some(
          record =>
            record.type === 'childList' ||
            (record.target instanceof HTMLMetaElement &&
              record.target.name.startsWith('miyoo-page-')),
        )
      ) {
        update();
      }
    });
    observer.observe(document.head, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['content'],
    });
    return () => observer.disconnect();
  }, [t]);
  return null;
}
