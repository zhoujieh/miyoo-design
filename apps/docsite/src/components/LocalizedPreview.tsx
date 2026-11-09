// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useEffect, useRef, type ReactNode} from 'react';
import {useLocale} from './LocaleProvider';

/**
 * Localize user-facing strings in live examples whose source must stay intact
 * for CLI users. The English source remains in the copied example; only the
 * rendered site preview is translated.
 */
export function LocalizedPreview({children}: {children: ReactNode}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const originalsRef = useRef(new WeakMap<Text | Element, Map<string, string>>());
  const renderedRef = useRef(new WeakMap<Text | Element, Map<string, string>>());
  const {locale, t} = useLocale();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const originals = originalsRef.current;
    const rendered = renderedRef.current;
    const attributes = ['aria-label', 'alt', 'placeholder', 'title'];

    const translateText = (node: Text) => {
      const current = node.data;
      const currentRendered = rendered.get(node)?.get('text');
      if (currentRendered === current) return;
      let original = originals.get(node)?.get('text');
      if (original === undefined || current !== currentRendered) {
        original = current;
        originals.set(node, new Map([['text', original]]));
      }
      const leading = original.match(/^\s*/)?.[0] ?? '';
      const trailing = original.match(/\s*$/)?.[0] ?? '';
      const value = original.slice(leading.length, original.length - trailing.length || undefined);
      if (!value) return;
      const next = `${leading}${t(value)}${trailing}`;
      if (next !== current) {
        rendered.set(node, new Map([['text', next]]));
        node.data = next;
      }
    };

    const translateAttribute = (element: Element, name: string) => {
      const current = element.getAttribute(name);
      if (current === null) return;
      const currentRendered = rendered.get(element)?.get(name);
      if (currentRendered === current) return;
      let values = originals.get(element);
      let original = values?.get(name);
      if (original === undefined || current !== currentRendered) {
        original = current;
        values ??= new Map();
        values.set(name, original);
        originals.set(element, values);
      }
      const next = t(original);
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
        if (parent && !parent.closest('code, pre, script, style, textarea')) {
          translateText(node as Text);
        }
        return;
      }
      if (!(node instanceof Element)) return;
      if (node.matches('code, pre, script, style, textarea')) return;
      for (const attribute of attributes) translateAttribute(node, attribute);
      node.childNodes.forEach(scan);
    };

    scan(root);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') scan(record.target);
        else if (record.type === 'attributes') scan(record.target);
        else record.addedNodes.forEach(scan);
      }
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: attributes,
    });
    return () => observer.disconnect();
  }, [locale, t]);

  return <div ref={rootRef} style={{display: 'contents'}}>{children}</div>;
}
