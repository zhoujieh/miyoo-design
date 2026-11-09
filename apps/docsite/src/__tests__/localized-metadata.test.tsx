// Copyright (c) MiYoo.
// @vitest-environment jsdom

import React from 'react';
import {afterEach, expect, it} from 'vitest';
import {cleanup, render, waitFor} from '@testing-library/react';
import {LocaleScope} from '../components/LocaleProvider';
import {LocalizedMetadata} from '../components/LocalizedMetadata';
import {pageMetadata} from '../lib/pageMetadata';

afterEach(() => {
  cleanup();
  document.head.innerHTML = '';
});

it('renders default Chinese metadata while retaining canonical component identifiers', () => {
  const meta = pageMetadata({
    title: 'Components',
    description: 'Get started',
    path: '/components',
  });
  expect(meta.title).toBe('组件');
  expect(meta.description).toBe('开始使用');
  expect(meta.alternates?.canonical).toBe('/components');
  expect(
    pageMetadata({
      title: 'Button',
      description: 'Get started',
      path: '/components/Button',
    }).title,
  ).toBe('Button');
});

it('switches the browser title and follows streamed routes while leaving canonical metadata to React', async () => {
  document.head.innerHTML = `<title>组件 · MiYoo Design</title><meta name="miyoo-page-title" content="Components"><meta name="miyoo-page-description" content="Get started"><meta name="description" content="开始使用"><meta name="miyoo-page-title-root" content="false"><link rel="canonical" href="/components">`;
  const view = render(
    <LocaleScope locale="en">
      <LocalizedMetadata />
    </LocaleScope>,
  );
  expect(document.title).toBe('Components · MiYoo Design');
  expect(
    document.querySelector<HTMLMetaElement>('meta[name="description"]')
      ?.content,
  ).toBe('开始使用');
  view.rerender(
    <LocaleScope locale="zh-CN">
      <LocalizedMetadata />
    </LocaleScope>,
  );
  expect(document.title).toBe('组件 · MiYoo Design');
  document.querySelector<HTMLMetaElement>(
    'meta[name="miyoo-page-title"]',
  )!.content = 'Templates';
  await waitFor(() => expect(document.title).toBe('模板 · MiYoo Design'));
  expect(
    document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
  ).toBe('/components');
});
