// Copyright (c) MiYoo.

'use client';

import {useEffect, useRef} from 'react';
import {useLocalizedPreview} from './LocalizedPreview';

/** Core feedback portals live outside preview hosts. Observe only those roots. */
export function LocalizedFeedback({enabled = true}: {enabled?: boolean}) {
  const entered = useRef(new Set<string>());
  const localize = useLocalizedPreview<HTMLElement>(
    undefined,
    undefined,
    enabled,
    entered.current,
  );
  useEffect(() => {
    const cleanups = new Map<HTMLElement, (() => void) | undefined>();
    const remember = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-i18n-preserve]')) {
        return;
      }
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        if (target.value.trim()) {
          entered.current.add(target.value.trim());
        }
        if (target instanceof HTMLInputElement && target.files) {
          for (const file of target.files) {
            entered.current.add(file.name);
          }
        }
      } else if (
        target instanceof HTMLElement &&
        target.isContentEditable &&
        target.textContent?.trim()
      ) {
        entered.current.add(target.textContent.trim());
      }
    };
    const attach = (element: HTMLElement) => {
      if (!cleanups.has(element)) {
        cleanups.set(element, localize(element));
      }
    };
    document
      .querySelectorAll<HTMLElement>(
        '[data-astryx-toast-fallback], [data-astryx-live-region]',
      )
      .forEach(attach);
    document.addEventListener('input', remember, true);
    document.addEventListener('change', remember, true);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (
            node instanceof HTMLElement &&
            node.matches(
              '[data-astryx-toast-fallback], [data-astryx-live-region]',
            )
          ) {
            attach(node);
          }
        }
      }
    });
    observer.observe(document.body, {childList: true});
    return () => {
      observer.disconnect();
      for (const cleanup of cleanups.values()) {
        cleanup?.();
      }
      document.removeEventListener('input', remember, true);
      document.removeEventListener('change', remember, true);
    };
  }, [localize]);
  return null;
}
