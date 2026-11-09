// Copyright (c) MiYoo.

import {expect, it} from 'vitest';
import {templates} from '../generated/templateRegistry';
import {DEFAULT_CODE} from '../app/playground/defaultCode';
import {isBuiltInPreviewSource} from '../app/playground/previewLocalization';
import {stripCodeExampleCopyrightHeader} from '../lib/codeExamples';

it('recognizes generated built-in templates and the default example without modifying code', async () => {
  const source = templates.find(
    item => item.slug === 'classic-gallery',
  )!.source;
  expect(await isBuiltInPreviewSource(source)).toBe(true);
  expect(
    await isBuiltInPreviewSource(stripCodeExampleCopyrightHeader(source)),
  ).toBe(true);
  expect(await isBuiltInPreviewSource(source.replace(/\n/g, '\r\n'))).toBe(
    true,
  );
  expect(await isBuiltInPreviewSource(DEFAULT_CODE)).toBe(true);
});

it('does not translate user code or a modified built-in, even when the words occur in the catalog', async () => {
  expect(
    await isBuiltInPreviewSource(
      'export default function Custom(){return <h1>Where should we start?</h1>}',
    ),
  ).toBe(false);
  const source = templates.find(
    item => item.slug === 'ai-chat-landing',
  )!.source;
  expect(
    await isBuiltInPreviewSource(
      source.replace('Where should we start?', 'Save'),
    ),
  ).toBe(false);
});
