// Guard MiYoo's production documentation against losing authored Chinese text.
// Run after generate-data.mjs; preserves English code and API names.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = readFileSync(join(root, 'src/generated/authorTranslationsZhCN.ts'), 'utf8');
const marker = 'export const authorZhCN: Readonly<Record<string, string>> = ';
const start = file.indexOf(marker);
assert(start !== -1, 'Missing generated authored Chinese catalog');
const serialized = file.slice(start + marker.length).trim().replace(/;$/, '');
const catalog = JSON.parse(serialized);
const keys = Object.keys(catalog);
assert(keys.length >= 120, 'Expected at least 120 reviewed Chinese doc translations');

const required = [
  'ButtonGroup joins related actions into a single connected control. Use it when multiple buttons represent related choices or operations that belong together visually, like copy/cut/paste, or undo/redo.',
  'Layout direction of the button group.',
  'Seven radius tokens, from 0px to 9999px.',
  'Fifteen spacing tokens, from 0 to 3rem (0px to 48px at the default 16px root).',
  '`Icon`\'s `icon` prop takes a built-in meaning name or a direct SVG component (`IconType`). So do the icon slots that components render through `Icon`, such as `TextInput`\'s `startIcon` and a `DropdownMenu` item\'s `icon`; each component\'s props say which. `Button` and `IconButton` take an element, such as `<Icon icon="close" />`. The built-in meanings below are resolved through the global icon registry.',
];
for (const key of required) {
  const zh = catalog[key];
  assert(typeof zh === 'string' && /[一-龥]/u.test(zh),
    'Missing Chinese translation for: ' + key.slice(0, 80));
  assert(!zh.includes('{@'), 'Unresolved CLI macro in translation: ' + key.slice(0, 50));
}
console.log('MiYoo authored Chinese documentation: ' + keys.length + ' source messages, 5 critical references verified.');
