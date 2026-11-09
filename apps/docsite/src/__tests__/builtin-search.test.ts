// Copyright (c) MiYoo.

import {expect, it, vi} from 'vitest';
import {fruitLabels, localizeFiniteSearch} from '../lib/i18n/builtinSearch';
import type {SearchSource} from '@astryxdesign/core/Typeahead';

it('matches English and Chinese against the same IDs without mutating sample data', () => {
  const items = [
    {id: 'a', label: 'Apple', auxiliaryData: {code: 'apple'}},
    {id: 'b', label: 'Banana'},
  ];
  const source: SearchSource = {
    search: query =>
      items.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()),
      ),
    bootstrap: () => items.slice(0, 1),
  };
  const localized = localizeFiniteSearch(source, fruitLabels, 'zh-CN');
  expect(localized.search('苹果')).toEqual([{...items[0], label: '苹果'}]);
  expect(localized.search('APPLE')).toEqual(localized.search('苹果'));
  expect(localized.search('不存在')).toEqual([]);
  expect(localized.bootstrap()).toEqual([{...items[0], label: '苹果'}]);
  expect(items[0].label).toBe('Apple');
  expect(localizeFiniteSearch(source, fruitLabels, 'en')).toBe(source);
});

it('keeps async completion, partial results, cancellation receiver and failures', async () => {
  const source = {
    cancelled: false,
    cancel() {
      this.cancelled = true;
    },
    search: vi.fn(
      async (
        _query: string,
        context?: {update: (items: {id: string; label: string}[]) => void},
      ) => {
        context?.update([{id: 'b', label: 'Banana'}]);
        return [
          {id: 'a', label: 'Apple'},
          {id: 'b', label: 'Banana'},
        ];
      },
    ),
    bootstrap: async () => [{id: 'b', label: 'Banana'}],
  };
  const update = vi.fn();
  const localized = localizeFiniteSearch(source, fruitLabels, 'zh-CN');
  await expect(localized.search('香蕉', {update})).resolves.toEqual([
    {id: 'b', label: '香蕉'},
  ]);
  expect(update).toHaveBeenCalledWith([{id: 'b', label: '香蕉'}]);
  await expect(localized.bootstrap()).resolves.toEqual([
    {id: 'b', label: '香蕉'},
  ]);
  localized.cancel?.();
  expect(source.cancelled).toBe(true);
  const failure = new Error('original');
  source.search.mockRejectedValueOnce(failure);
  await expect(localized.search('苹果')).rejects.toBe(failure);
});

it('keeps the original English-query matching rules, including keyword aliases', () => {
  const source: SearchSource = {
    search: query =>
      query === 'appearance' ? [{id: 'dark', label: 'Dark'}] : [],
    bootstrap: () => [],
  };
  const localized = localizeFiniteSearch(
    source,
    value => (value === 'Dark' ? '深色' : value),
    'zh-CN',
  );
  expect(localized.search('appearance')).toEqual([{id: 'dark', label: '深色'}]);
});
