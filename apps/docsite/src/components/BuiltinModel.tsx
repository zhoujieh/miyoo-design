// Copyright (c) MiYoo.

'use client';

import {
  createElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {useLocale} from './LocaleContext';
import {translate} from '../lib/i18n/baseMessages';
import type {SiteLocale} from '../lib/i18n/locale';

const modelFields = new Set([
  'label',
  'title',
  'heading',
  'subheading',
  'description',
  'content',
  'buttonLabel',
  'category',
]);
export function localizeEditorModel<T>(value: T, locale: SiteLocale): T {
  if (locale === 'en') {
    return value;
  }
  const walk = (value: unknown, key?: string): unknown => {
    if (typeof value === 'string') {
      if (!key || !modelFields.has(key)) {
        return value;
      }
      if (key === 'label' && value === 'Button') {
        return '按钮';
      }
      if (
        value ===
        "We're pulling in your latest transactions.\nThis usually takes a few seconds."
      ) {
        return '正在同步你的最新交易。\n通常只需几秒钟。';
      }
      return translate(value, locale);
    }
    if (Array.isArray(value)) {
      return value.map(item => walk(item, key));
    }
    if (
      value &&
      typeof value === 'object' &&
      !isValidElement(value) &&
      Object.getPrototypeOf(value) === Object.prototype
    ) {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, walk(item, key)]),
      );
    }
    return value;
  };
  return walk(value) as T;
}

export function useBuiltinModel<T>(
  original: T,
): [T, Dispatch<SetStateAction<T>>, <V>(value: V) => V] {
  const {locale, ready} = useLocale();
  const entryLocale = useRef<SiteLocale>(ready ? locale : 'en');
  const [value, setValue] = useState(() =>
    localizeEditorModel(original, entryLocale.current),
  );
  const seeded = useRef(ready),
    touched = useRef(false);
  const change = useCallback<Dispatch<SetStateAction<T>>>(next => {
    touched.current = true;
    setValue(next);
  }, []);
  useEffect(() => {
    if (!ready || seeded.current) {
      return;
    }
    seeded.current = true;
    entryLocale.current = locale;
    if (!touched.current) {
      setValue(localizeEditorModel(original, locale));
    }
  }, [ready, locale, original]);
  const seed = useCallback(
    <V,>(next: V) => localizeEditorModel(next, entryLocale.current),
    [],
  );
  return [value, change, seed];
}

export function localizeReplySubject(value: string, locale: SiteLocale) {
  const prefix = value.match(/^Re:\s*/)?.[0] ?? '';
  return prefix + translate(value.slice(prefix.length), locale);
}
export function useBuiltinSubjectTranslator() {
  const {locale} = useLocale();
  return useCallback(
    (value: string) => localizeReplySubject(value, locale),
    [locale],
  );
}

/** This adapter is used only on reviewed, literal, non-editable sample values. */
export function withBuiltinValue<P extends {value: string}>(
  Component: ComponentType<P>,
  labels: Readonly<Record<string, string>>,
) {
  return function BuiltinValue(props: P) {
    const {locale, ready} = useLocale();
    const value =
      ready && locale === 'zh-CN' && Object.hasOwn(labels, props.value)
        ? labels[props.value]
        : props.value;
    return createElement(Component, {...props, value});
  };
}
