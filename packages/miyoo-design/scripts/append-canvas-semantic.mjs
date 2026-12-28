#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Appends `themes/canvas/canvas-semantic.css` to the generated
 * `themes/canvas/canvas.css` so consumers only need to import
 * `@zhoujieh/miyoo-design/themes/canvas.css` to receive the full
 * single-source light/dark semantic tokens, typography scale, materials,
 * chart/status ramps, and borderless native Astryx skins.
 *
 * Idempotent: any previously appended block is stripped before re-appending.
 */

import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = resolve(__dirname, '..');
const CANVAS_CSS_PATH = resolve(PKG_ROOT, 'themes/canvas/canvas.css');
const SEMANTIC_CSS_PATH = resolve(PKG_ROOT, 'themes/canvas/canvas-semantic.css');
const START_MARKER = '/* === miyoo-canvas-semantic:start === */';
const END_MARKER = '/* === miyoo-canvas-semantic:end === */';

const rawCanvasCss = readFileSync(CANVAS_CSS_PATH, 'utf8');
const semanticCss = readFileSync(SEMANTIC_CSS_PATH, 'utf8').trim();

const markerIndex = rawCanvasCss.indexOf(START_MARKER);
const baseCanvasCss =
  markerIndex === -1
    ? rawCanvasCss.trimEnd()
    : rawCanvasCss.slice(0, markerIndex).trimEnd();

const merged = [
  baseCanvasCss,
  '',
  START_MARKER,
  semanticCss,
  END_MARKER,
  '',
].join('\n');

writeFileSync(CANVAS_CSS_PATH, merged, 'utf8');
console.log('✓ Appended canvas-semantic.css into themes/canvas/canvas.css');
