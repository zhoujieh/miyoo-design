// Copyright (c) MiYoo.

import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readStaticValue} from './lib/i18n-audit.mjs';
import {stripCodeExampleCopyrightHeader} from '../src/lib/codeExamples.ts';

const root = new URL('../', import.meta.url);
const read = (path, symbol) => {
  const file = fileURLToPath(new URL(path, root));
  return readStaticValue(readFileSync(file, 'utf8'), symbol, file);
};
const sources = [
  ...read('src/generated/templateRegistry.ts', 'templates'),
  ...read('src/generated/blockRegistry.ts', 'blocks'),
  {source: read('src/app/playground/defaultCode.ts', 'DEFAULT_CODE')},
];
const hashes = [...new Set(sources.filter(item => item.source).map(item => {
  const source = stripCodeExampleCopyrightHeader(item.source).replace(/\r\n?/g, '\n').trim();
  return createHash('sha256').update(source).digest('hex');
}))].sort();
if (!hashes.length) throw new Error('No built-in preview sources were generated');
writeFileSync(new URL('src/generated/previewLocalizationSources.json', root), JSON.stringify(hashes, null, 2) + '\n');
console.log(`Preview localization: ${hashes.length} built-in sources; edited/custom source stays untranslated.`);

const searchBindings = JSON.parse(readFileSync(new URL('../../docs/i18n/builtin-search-bindings.json', root), 'utf8'))
  .filter(binding => binding.path.startsWith('packages/cli/assets/templates/'))
  .map(binding => ({
    ...binding,
    source: stripCodeExampleCopyrightHeader(readFileSync(new URL('../../' + binding.path, root), 'utf8')).replace(/\r\n?/g, '\n').trim(),
  }));
const stateBindings = JSON.parse(readFileSync(new URL('../../docs/i18n/builtin-state-bindings.json', root), 'utf8'))
  .filter(binding => binding.path.startsWith('packages/cli/assets/templates/'));
for (const state of stateBindings) {
  let binding = searchBindings.find(binding => binding.path === state.path);
  if (!binding) {
    binding = {path: state.path, component: '', sources: [], labels: 'interface', source: stripCodeExampleCopyrightHeader(readFileSync(new URL('../../' + state.path, root), 'utf8')).replace(/\r\n?/g, '\n').trim()};
    searchBindings.push(binding);
  }
  (binding.states ??= []).push({binding: state.binding, original: state.original, chinese: state.chinese});
}
const modelBindings = JSON.parse(readFileSync(new URL('../../docs/i18n/builtin-model-bindings.json', root), 'utf8'))
  .filter(binding => binding.path.startsWith('packages/cli/assets/templates/'));
for (const model of modelBindings) {
  let binding = searchBindings.find(binding => binding.path === model.path);
  if (!binding) {
    binding = {path: model.path, component: '', sources: [], labels: 'interface', source: stripCodeExampleCopyrightHeader(readFileSync(new URL('../../' + model.path, root), 'utf8')).replace(/\r\n?/g, '\n').trim()};
    searchBindings.push(binding);
  }
  if (model.model) binding.model = model.model;
  if (model.subject) binding.subject = model.subject;
  if (model.values) binding.values = model.values;
}
writeFileSync(new URL('src/generated/previewBuiltinSearchBindings.json', root), JSON.stringify(searchBindings, null, 2) + '\n');
