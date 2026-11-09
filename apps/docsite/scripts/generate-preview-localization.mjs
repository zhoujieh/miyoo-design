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
