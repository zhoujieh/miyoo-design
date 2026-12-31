// Copyright (c) MiYoo.

'use client';

import type {ReactNode} from 'react';
import {TextInput, type TextInputProps} from '@astryxdesign/core/TextInput';

export type SearchInputShape = 'rounded' | 'pill';

export interface SearchInputProps extends Omit<
  TextInputProps,
  'label' | 'type'
> {
  /** Accessible label for the search field. Defaults to `'Search'`. */
  label?: string;
  /** Corner shape: `'rounded'` inherits `--control-radius`; `'pill'` uses `--control-radius-pill`. Defaults to `'rounded'`. */
  shape?: SearchInputShape;
  /** HTML input type. Defaults to `'search'`. */
  type?: TextInputProps['type'];
}

function DefaultSearchIcon() {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <circle cx={7} cy={7} r={4.5} />
      <path d="m10.5 10.5 3 3" />
    </svg>
  );
}

const joinClasses = (...parts: Array<string | undefined>) =>
  parts.filter(Boolean).join(' ');

/**
 * Standardized workbench search input built on `@astryxdesign/core/TextInput`.
 * Supports contextual `'rounded'` (`--control-radius`) and `'pill'` (`9999px`)
 * shapes, ships with a clear button enabled by default, and accepts a custom `startIcon`.
 */
export function SearchInput({
  label = 'Search',
  isLabelHidden = true,
  shape = 'rounded',
  type = 'search',
  hasClear = true,
  startIcon,
  controlClassName,
  ...restProps
}: SearchInputProps) {
  const resolvedStartIcon: ReactNode | TextInputProps['startIcon'] =
    startIcon === undefined ? <DefaultSearchIcon /> : startIcon;

  return (
    <TextInput
      {...restProps}
      label={label}
      isLabelHidden={isLabelHidden}
      type={type}
      hasClear={hasClear}
      startIcon={resolvedStartIcon}
      data-shape={shape}
      controlClassName={joinClasses(
        'ui-input',
        'ui-search-input',
        shape === 'pill' ? 'ui-search-input-pill' : undefined,
        controlClassName,
      )}
    />
  );
}
