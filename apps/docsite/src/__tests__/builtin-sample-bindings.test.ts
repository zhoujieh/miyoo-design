// Copyright (c) MiYoo.

import {expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {builtinSamples} from '../../../storybook/.storybook/builtinSamples';

const root = path.resolve(import.meta.dirname, '../../../..');
it('binds only the reviewed finite fruit sources and leaves authored copy intact', () => {
  const file = path.join(root, 'apps/storybook/stories/Typeahead.stories.tsx');
  const original = readFileSync(file, 'utf8');
  const code = builtinSamples(root).transform(original, file)!.code;
  expect(code).toContain('searchSource={incrementalPeopleSource}');
  expect(code).toContain('searchSource={slowFruitSource}');
  expect((code.match(/<MiYooBuiltinFruitTypeahead/g) ?? []).length).toBe(12);
  expect(readFileSync(file, 'utf8')).toBe(original);
  expect(
    builtinSamples(root).transform(original, path.join(root, 'other.tsx')),
  ).toBeUndefined();
});
it('binds the four ordinary editor examples without changing parity fixtures or image source data', () => {
  const file = path.join(
    root,
    'apps/storybook/stories/RichTextEditor.stories.tsx',
  );
  const original = readFileSync(file, 'utf8');
  const code = builtinSamples(root).transform(original, file)!.code;
  expect((code.match(/const MiYooBuiltinSeed=/g) ?? []).length).toBe(3);
  expect(code).toContain(
    'render: args => <MiYooBuiltinSeedEditor {...args} />',
  );
  expect(code).toContain('markdownToEditorStateJSON(IMAGE_SOURCE_MARKDOWN)');
  expect(readFileSync(file, 'utf8')).toBe(original);
});
