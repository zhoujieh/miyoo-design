// Copyright (c) MiYoo.

'use client';

import {createElement, useMemo, type ComponentType} from 'react';
import type {SearchSource} from '@astryxdesign/core/Typeahead';
import {useLocale} from './LocaleContext';
import {fruitLabels, localizeFiniteSearch} from '../lib/i18n/builtinSearch';

type SearchProps = {searchSource: SearchSource; label?: string};

/** Created once per reviewed example module, never during its render. */
export function withBuiltinSearch<P extends SearchProps>(
  Component: ComponentType<P>,
  recipe: 'fruit' | 'interface' | 'preserve',
) {
  function BuiltinSearch(props: P) {
    const {locale, t, builtinContent} = useLocale();
    const searchSource = useMemo(
      () =>
        recipe === 'preserve' || !builtinContent
          ? props.searchSource
          : localizeFiniteSearch(
              props.searchSource,
              recipe === 'fruit' ? fruitLabels : value => t(value),
              locale,
            ),
      [props.searchSource, locale, t, builtinContent],
    );
    return createElement(Component, {
      ...props,
      searchSource,
      label:
        builtinContent && typeof props.label === 'string'
          ? t(props.label)
          : props.label,
    });
  }
  return BuiltinSearch;
}
