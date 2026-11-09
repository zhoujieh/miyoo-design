// Copyright (c) MiYoo.

import {useMemo, type ComponentProps} from 'react';
import {Typeahead} from '../../../packages/core/src/Typeahead';
import {useLocale} from '../../docsite/src/components/LocaleContext';
import {
  fruitLabels,
  localizeFiniteSearch,
} from '../../docsite/src/lib/i18n/builtinSearch';

/** No DOM wrapper or remount on locale changes; selected IDs remain data. */
export function BuiltinFruitTypeahead(props: ComponentProps<typeof Typeahead>) {
  const {locale, t, builtinContent} = useLocale();
  const searchSource = useMemo(
    () =>
      builtinContent
        ? localizeFiniteSearch(props.searchSource, fruitLabels, locale)
        : props.searchSource,
    [props.searchSource, locale, builtinContent],
  );
  return (
    <Typeahead
      {...props}
      searchSource={searchSource}
      label={builtinContent ? t(props.label) : props.label}
    />
  );
}
