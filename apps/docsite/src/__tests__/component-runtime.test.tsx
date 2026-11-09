// Copyright (c) MiYoo.

import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {
  InternationalizationProvider,
  useTranslator,
} from '@astryxdesign/core/i18n';
import chinese from '@astryxdesign/core/locales/zh-CN.generated.js';
import english from '../../../../packages/core/locales/en.json';
import {componentRuntimeZhCN} from '../lib/i18n/component-runtime.zh-CN';

it('covers every current component message through the site locale overlay', () => {
  const messages = {...chinese, ...componentRuntimeZhCN};
  expect(
    Object.keys(english).filter(key => !Object.hasOwn(messages, key)),
  ).toEqual([]);
  expect(
    Object.keys(componentRuntimeZhCN).filter(
      key => !Object.hasOwn(english, key),
    ),
  ).toEqual([]);
});

it('formats every overlay message and preserves inserted names, paths, numbers and select values', () => {
  const values: Record<string, unknown> = {
    field: 'Status',
    operator: 'is',
    label: 'Home',
    value: 'Button',
    count: 3,
    lines: 2,
    chars: 24,
    parent: 'Home',
    oldPath: 'src/old.ts',
    newPath: 'src/new.ts',
    added: 12,
    removed: 3,
    side: 'old',
    line: 5,
    heading: 'Home',
    rank: 2,
    total: 3,
    calendar: 'Calendar',
    bounds: 'both',
    min: '2026-01-01',
    max: '2026-12-31',
    example: '2026-11-09',
    size: 12,
    shortcut: 'Ctrl',
    key: 'K',
    limit: 100,
    query: 'Button',
    name: 'Home',
    reaction: '赞',
    title: '出错了',
    description: '请重试。',
  };
  let results: Record<string, string> = {};
  function Probe() {
    const t = useTranslator();
    results = Object.fromEntries(
      Object.keys(componentRuntimeZhCN).map(key => [key, t(key, values)]),
    );
    expect(t('@astryx.chat.pastedText.label', {...values, lines: 1})).toBe(
      '24 个字符',
    );
    expect(
      t('@astryx.dateInput.outOfRangeDate', {...values, bounds: 'min'}),
    ).toBe('请输入不早于 2026-01-01 的日期');
    expect(
      t('@astryx.diffViewer.lineNumberButton', {...values, side: 'new'}),
    ).toBe('修改后第 5 行');
    return null;
  }
  renderToStaticMarkup(
    <InternationalizationProvider
      locale="zh-CN"
      messages={{'zh-CN': {...chinese, ...componentRuntimeZhCN}}}>
      <Probe />
    </InternationalizationProvider>,
  );
  for (const [key, value] of Object.entries(results)) {
    expect(value, key).not.toMatch(/\{(?:\w+|\w+,)/);
    expect(value, key).not.toBe(key);
  }
  expect(results['@astryx.comments.replyPlaceholder']).toBe('回复Home…');
  expect(results['@astryx.diffViewer.renamedPath']).toBe(
    'src/old.ts → src/new.ts',
  );
  expect(results['@astryx.multiSelector.createOption']).toBe('创建“Button”');
  expect(results['@astryx.fileInput.fileSize.kilobytes']).toBe('12.0 KB');
});
