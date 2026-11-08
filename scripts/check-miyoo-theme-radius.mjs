// Copyright (c) MiYoo.
// Run after miyoo:build. Theme-layer radius shorthands override Core edge rules.

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const source = read('packages/miyoo-design/themes/miyoo/miyooTheme.ts');
const built = read('packages/miyoo-design/themes/miyoo/miyoo.js');
const css = read('packages/miyoo-design/themes/miyoo/miyoo.css');
const website = read('apps/docsite/src/themes/astryxTheme.ts');

const start = built.indexOf('  components: ');
const end = built.indexOf('\n  },\n  __onDark:', start);
assert(start !== -1 && end !== -1, 'Built MiYoo theme components must exist');
const components = JSON.parse(
  built.slice(start + '  components: '.length, end + 4),
);
const radiusTargets = [
  'button', 'card', 'banner', 'text-input', 'text-area', 'selector',
  'dialog', 'popover', 'hover-card', 'chat-composer',
];
for (const name of radiusTargets) {
  assert(!Object.hasOwn(components[name]?.base ?? {}, 'borderRadius'),
    name + ' must let Core own its stateful border radius');
}

assert.doesNotMatch(source, /['"]borderRadius['"]\s*:/,
  'Use radius tokens rather than blanket component shapes');
assert.doesNotMatch(built, /"borderRadius"\s*:/,
  'Built JS must match the source radius policy');
assert.doesNotMatch(css, /\bborder-radius\s*:/,
  'Built CSS must not override Core border-radius longhands');
for (const token of ['--radius-element', '--radius-container', '--radius-chat']) {
  assert(css.includes(token + ': '), 'Missing radius token: ' + token);
}
assert(css.includes('--astryx-card-padding: var(--spacing-3);'), 'Card padding lost');
assert(css.includes('--astryx-section-padding: var(--spacing-3);'), 'Section padding lost');
assert(css.includes('--astryx-dialog-padding: var(--spacing-4);'), 'Dialog padding lost');

const websiteButton = website.match(/button:\s*\{\s*base:\s*\{([^}]+)\}/)?.[1];
assert(websiteButton, 'Website button theme missing');
assert.match(websiteButton,
  /^\s*':not\(\.astryx-button-group \*, \.astryx-input-group \*\)':\s*\{\s*borderRadius:\s*'var\(--radius-full\)',?\s*$/,
  'Website pills must use the public radius property only outside connected groups');
assert(!websiteButton.includes('--_button-radius'),
  'Website theme must not author private component variables');

console.log('MiYoo theme radius cascade: OK (10 targets, built assets, website pills)');
