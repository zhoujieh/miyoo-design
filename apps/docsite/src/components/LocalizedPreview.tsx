// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useCallback, useRef, type ReactNode, type RefObject} from 'react';
import {useLocale} from './LocaleContext';
import {previewTemplateLabelsZhCN} from '../lib/i18n/preview-labels.zh-CN';

/** Translate preview copy on its existing host, without adding layout nodes. */
export function useLocalizedPreview<T extends HTMLElement = HTMLDivElement>(
  hostRef?: RefObject<T | null>,
  templateName?: string,
  enabled = true,
  preservedValues?: ReadonlySet<string>,
) {
  const originalsRef = useRef(
    new WeakMap<Text | Element, Map<string, string>>(),
  );
  const renderedRef = useRef(
    new WeakMap<Text | Element, Map<string, string>>(),
  );
  const userValuesRef = useRef(new Set<string>());
  const userNodesRef = useRef(new WeakSet<Text>());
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
      const explicitDateExample =
        templateName?.startsWith('Core/Internationalization/') ||
        templateName?.includes('InternationalizationProvider');
      const excludedSelector = [
        'code, pre, script, style, time, [translate="no"], [data-i18n-preserve]',
        // DiffViewer paints code and annotations in div/td cells, not <pre>.
        '.astryx-diff-viewer > div[id], .astryx-diff-viewer-path',
        ...(explicitDateExample ? ['[role="grid"]', '.astryx-calendar'] : []),
        ...(templateName === 'Core/CalendarHydration'
          ? ['[data-testid="host"]']
          : []),
      ].join(', ');
      const editableSelector =
        'textarea, [contenteditable], [data-lexical-editor]';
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
        if (userNodesRef.current.has(node)) {
          return;
        }
        const current = node.data;
        const previous = rendered.get(node)?.get('text');
        // Input values are data, including newly rendered tokens or submitted text.
        if (
          current !== previous &&
          (userValuesRef.current.has(current.trim()) ||
            preservedValues?.has(current.trim()))
        ) {
          userNodesRef.current.add(node);
          return;
        }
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
        rendered.set(node, new Map([['text', next]]));
        if (next !== current) {
          node.data = next;
        }
      };

      const translateAttribute = (element: Element, name: string) => {
        const current = element.getAttribute(name);
        if (current === null) {
          return;
        }
        const currentRendered = rendered.get(element)?.get(name);
        if (
          current !== currentRendered &&
          (userValuesRef.current.has(current.trim()) ||
            preservedValues?.has(current.trim()))
        ) {
          return;
        }
        let values = originals.get(element);
        let original = values?.get(name);
        if (original === undefined || current !== currentRendered) {
          original = current;
          values ??= new Map();
          values.set(name, original);
          originals.set(element, values);
        }
        const next = translateLabel(original);
        const translated = rendered.get(element) ?? new Map<string, string>();
        translated.set(name, next);
        rendered.set(element, translated);
        if (next !== current) {
          element.setAttribute(name, next);
        }
      };

      const scan = (node: Node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const parent = node.parentElement;
          if (
            parent &&
            !parent.closest(excludedSelector) &&
            !parent.closest(editableSelector)
          ) {
            translateText(node as Text);
          }
          return;
        }
        if (!(node instanceof Element)) {
          return;
        }
        if (node.closest(excludedSelector)) {
          return;
        }
        const editableRoot = node.closest(editableSelector);
        if (editableRoot && editableRoot !== node) {
          return;
        }
        for (const attribute of attributes) {
          translateAttribute(node, attribute);
        }
        if (!editableRoot) {
          node.childNodes.forEach(scan);
        }
      };

      const rememberInput = (event: Event) => {
        const target = event.target;
        if (
          target instanceof Element &&
          target.closest('[data-i18n-preserve]')
        ) {
          return;
        }
        if (
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement ||
          target instanceof HTMLSelectElement
        ) {
          if (target.value.trim()) {
            userValuesRef.current.add(target.value.trim());
          }
          if (target instanceof HTMLInputElement && target.files) {
            for (const file of target.files) {
              userValuesRef.current.add(file.name);
            }
          }
        } else if (target instanceof HTMLElement && target.isContentEditable) {
          const value = target.textContent?.trim();
          if (value) {
            userValuesRef.current.add(value);
          }
        }
      };
      root.addEventListener('input', rememberInput, true);
      root.addEventListener('change', rememberInput, true);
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
        root.removeEventListener('input', rememberInput, true);
        root.removeEventListener('change', rememberInput, true);
        if (hostRef?.current === root) {
          hostRef.current = null;
        }
      };
    },
    [hostRef, locale, t, templateName, enabled, preservedValues],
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
