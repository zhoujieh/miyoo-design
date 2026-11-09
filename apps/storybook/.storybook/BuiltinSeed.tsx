// Copyright (c) MiYoo.

import {useState, type ComponentProps} from 'react';
import {RichTextEditor} from '../../../packages/richtext/src';
import {useLocale} from '../../docsite/src/components/LocaleContext';
import {localizeBuiltinSeed} from '../../docsite/src/lib/i18n/builtinSeed';

/** Capture once; live language changes must never overwrite an edited model. */
export function useBuiltinSeed(value: string) {
  const {locale} = useLocale();
  const [seed] = useState(() => localizeBuiltinSeed(value, locale));
  return seed;
}

export function BuiltinSeedEditor(
  props: ComponentProps<typeof RichTextEditor>,
) {
  const seed = useBuiltinSeed(props.defaultValue ?? '');
  return <RichTextEditor {...props} defaultValue={seed} />;
}

export function useBuiltinDocuments<T extends Record<string, {source: string}>>(
  original: T,
): T {
  const {locale} = useLocale();
  const [documents] = useState(
    () =>
      Object.fromEntries(
        Object.entries(original).map(([key, document]) => [
          key,
          {...document, source: localizeBuiltinSeed(document.source, locale)},
        ]),
      ) as T,
  );
  return documents;
}
