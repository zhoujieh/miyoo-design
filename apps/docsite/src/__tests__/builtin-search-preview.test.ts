// Copyright (c) MiYoo.

import {expect, it} from 'vitest';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {
  builtinSearchBinding,
  inlineBuiltinSearch,
} from '../app/playground/preview/builtinSearch';
import {builtinSearchVite} from '../../../../scripts/builtin-search-vite.mjs';
import manifest from '../../../../docs/i18n/builtin-search-bindings.json';
import states from '../../../../docs/i18n/builtin-state-bindings.json';

const root = path.resolve(import.meta.dirname, '../../../..');
it('requires exact builtin source identity and changes only the selected search JSX', () => {
  const source = readFileSync(
    path.join(
      root,
      'packages/cli/assets/templates/blocks/components/Typeahead/TypeaheadShowcase.tsx',
    ),
    'utf8',
  );
  const binding = builtinSearchBinding(source);
  expect(binding?.labels).toBe('fruit');
  expect(
    builtinSearchBinding(
      source.replace("label: 'Apple'", "label: 'My custom fruit'"),
    ),
  ).toBeUndefined();
  const code = ts.transpileModule(source, {
    compilerOptions: {jsx: ts.JsxEmit.React},
    transformers: {before: [inlineBuiltinSearch(ts, binding!)]},
  }).outputText;
  expect(code).toContain('React.createElement(__MiYooBuiltinSearch');
  expect(code).toContain("label: 'Apple'");
});
it('every reviewed module binds at least one search component in the build adapter', async () => {
  const plugin = builtinSearchVite(root);
  const transform = plugin.transform as (
    code: string,
    id: string,
  ) => Promise<{code: string}>;
  for (const item of manifest) {
    const file = path.join(root, item.path),
      source = readFileSync(file, 'utf8');
    const result = await transform(source, file);
    expect(result.code, item.path).toContain('withBuiltinSearch');
    expect(readFileSync(file, 'utf8')).toBe(source);
  }
});

it('every reviewed initial state matches its exact initializer in build and runtime adapters', async () => {
  const plugin = builtinSearchVite(root);
  const transform = plugin.transform as (
    code: string,
    id: string,
  ) => Promise<{code: string}>;
  for (const file of new Set(states.map(item => item.path))) {
    const source = readFileSync(path.join(root, file), 'utf8');
    const result = await transform(source, path.join(root, file));
    expect(result.code, file).toContain('useBuiltinState');
    if (file.startsWith('packages/cli/assets/templates/')) {
      const binding = builtinSearchBinding(source);
      expect(binding?.states?.length, file).toBeGreaterThan(0);
      const result = ts.transpileModule(source, {
        transformers: {before: [inlineBuiltinSearch(ts, binding!)]},
      }).outputText;
      expect(result, file).toContain('__MiYooUseBuiltinState');
    }
  }
});

it('binds editor models, reply drafts and literal samples without modifying enum values', async () => {
  const {default: models} =
    await import('../../../../docs/i18n/builtin-model-bindings.json');
  const plugin = builtinSearchVite(root);
  const transform = plugin.transform as (
    code: string,
    id: string,
  ) => Promise<{code: string}>;
  for (const item of models) {
    const source = readFileSync(path.join(root, item.path), 'utf8');
    expect(
      (await transform(source, path.join(root, item.path))).code,
    ).toContain('BuiltinModel');
    if (!item.path.startsWith('packages/cli/assets/templates/')) {
      continue;
    }
    const binding = builtinSearchBinding(source);
    expect(binding, item.path).toBeTruthy();
    const result = ts.transpileModule(source, {
      compilerOptions: {jsx: ts.JsxEmit.React},
      transformers: {before: [inlineBuiltinSearch(ts, binding!)]},
    }).outputText;
    expect(result, item.path).toMatch(
      /__MiYoo(?:UseBuiltinModel|UseBuiltinSubjectTranslator|BuiltinValue_)/,
    );
  }
});

it('recognizes generated copies by their full source and leaves same-named custom examples alone', async () => {
  const {createRequire} = await import('node:module');
  const require = createRequire(import.meta.url);
  const {transformSync} = require('@babel/core') as {
    transformSync: (source: string, options: unknown) => {code: string};
  };
  const plugin = require('../../../../scripts/builtin-search-babel.cjs');
  const original = readFileSync(
    path.join(
      root,
      'packages/cli/assets/templates/blocks/components/Typeahead/TypeaheadShowcase.tsx',
    ),
    'utf8',
  );
  const filename = path.join(
    root,
    'apps/docsite/src/generated/showcases/TypeaheadShowcase.tsx',
  );
  const options = {
    filename,
    babelrc: false,
    configFile: false,
    plugins: [plugin],
    parserOpts: {plugins: ['typescript', 'jsx']},
  };
  expect(transformSync(original, options).code).toContain('withBuiltinSearch');
  expect(
    transformSync(
      original.replace("label: 'Apple'", "label: 'User Home Apple'"),
      options,
    ).code,
  ).not.toContain('withBuiltinSearch');
});
