// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useCallback, useRef, type ReactNode, type RefObject} from 'react';
import {useLocale} from './LocaleProvider';
import {previewTemplateLabelsZhCN} from '../lib/i18n/preview-labels.zh-CN';

/** Translate preview copy on its existing host, without adding layout nodes. */
export function useLocalizedPreview<T extends HTMLElement = HTMLDivElement>(
  hostRef?: RefObject<T | null>,
  templateName?: string,
  enabled = true,
) {
  const originalsRef = useRef(
    new WeakMap<Text | Element, Map<string, string>>(),
  );
  const renderedRef = useRef(
    new WeakMap<Text | Element, Map<string, string>>(),
  );
  const {locale, t} = useLocale();

  return useCallback(
    (root: T | null) => {
      if (hostRef) {
        hostRef.current = root;
      }
      if (!root) {
        return;
      }
      const originals = originalsRef.current;
      const rendered = renderedRef.current;
      const attributes = ['aria-label', 'alt', 'placeholder', 'title'];
      const labels =
        templateName && Object.hasOwn(previewTemplateLabelsZhCN, templateName)
          ? previewTemplateLabelsZhCN[templateName]
          : undefined;
      const translateLabel = (value: string) =>
        !enabled
          ? value
          : locale === 'zh-CN' && labels && Object.hasOwn(labels, value)
            ? labels[value]
            : t(value);

      const translateText = (node: Text) => {
        const current = node.data;
        const currentRendered = rendered.get(node)?.get('text');
        let original = originals.get(node)?.get('text');
        if (original === undefined || current !== currentRendered) {
          original = current;
          originals.set(node, new Map([['text', original]]));
        }
        const leading = original.match(/^\s*/)?.[0] ?? '';
        const trailing = original.match(/\s*$/)?.[0] ?? '';
        const value = original.slice(
          leading.length,
          original.length - trailing.length || undefined,
        );
        if (!value) {
          return;
        }
        const next = `${leading}${translateLabel(value)}${trailing}`;
        if (next !== current) {
          rendered.set(node, new Map([['text', next]]));
          node.data = next;
        }
      };

      const translateAttribute = (element: Element, name: string) => {
        const current = element.getAttribute(name);
        if (current === null) {
          return;
        }
        const currentRendered = rendered.get(element)?.get(name);
        let values = originals.get(element);
        let original = values?.get(name);
        if (original === undefined || current !== currentRendered) {
          original = current;
          values ??= new Map();
          values.set(name, original);
          originals.set(element, values);
        }
        const next = translateLabel(original);
        if (next !== current) {
          const translated = rendered.get(element) ?? new Map<string, string>();
          translated.set(name, next);
          rendered.set(element, translated);
          element.setAttribute(name, next);
        }
      };

      const scan = (node: Node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const parent = node.parentElement;
          if (
            parent &&
            !parent.closest(
              'code, pre, script, style, textarea, [contenteditable]:not([contenteditable="false"])',
            )
          ) {
            translateText(node as Text);
          }
          return;
        }
        if (!(node instanceof Element)) {
          return;
        }
        if (
          node.matches(
            'code, pre, script, style, textarea, [contenteditable]:not([contenteditable="false"])',
          )
        ) {
          return;
        }
        for (const attribute of attributes) {
          translateAttribute(node, attribute);
        }
        node.childNodes.forEach(scan);
      };

      scan(root);
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === 'characterData') {
            scan(record.target);
          } else if (record.type === 'attributes') {
            scan(record.target);
          } else {
            record.addedNodes.forEach(scan);
          }
        }
      });
      observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: attributes,
      });
      return () => {
        observer.disconnect();
        if (hostRef?.current === root) {
          hostRef.current = null;
        }
      };
    },
    [hostRef, locale, t, templateName, enabled],
  );
}

/** Used only where an existing host is not available (theme loading fallback). */
export function LocalizedPreview({children}: {children: ReactNode}) {
  const localize = useLocalizedPreview();
  return (
    <div ref={localize} style={{display: 'contents'}}>
      {children}
    </div>
  );
}
