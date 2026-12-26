#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Guard against scaling icons with CSS `transform: scale(...)`, which thickens
 * strokes and blurs crisp vector edges. Use explicit pixel `size` (e.g.
 * `<CrispIcon size={20}>`) instead.
 */

import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {dirname, extname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DEFAULT_SCAN_DIR = join(ROOT, 'packages/miyoo-design/src');

const SOURCE_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.css']);
const ICON_FILE_RE = /icon/i;
const CSS_SCALE_RE = /\bscale(?:X|Y|3d)?\s*\(/i;
const MOTION_SCALE_RE = /\bscale\s*:\s*(?!['"]?none\b)/i;
const ICON_HINT_RE = /\b(?:icon|svg|crispicon)\b/i;

function walkSourceFiles(dir, out = []) {
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    if (
      entry.name === '__tests__' ||
      entry.name === 'node_modules' ||
      entry.name === 'dist'
    ) {
      continue;
    }
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, out);
      continue;
    }
    if (entry.name.endsWith('.test.ts') || entry.name.endsWith('.test.tsx')) {
      continue;
    }
    if (entry.name.endsWith('.doc.mjs')) continue;
    if (SOURCE_EXTS.has(extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

export function checkIconScaleGuard({scanDir = DEFAULT_SCAN_DIR} = {}) {
  if (!existsSync(scanDir)) {
    return {ok: true, scanned: 0, violations: []};
  }
  const files = walkSourceFiles(scanDir);
  const violations = [];

  for (const file of files) {
    const rel = relative(ROOT, file);
    const isIconFile = ICON_FILE_RE.test(relative(scanDir, file));
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (
        trimmed.startsWith('//') ||
        trimmed.startsWith('*') ||
        trimmed.startsWith('/*')
      ) {
        return;
      }
      if (
        CSS_SCALE_RE.test(line) &&
        (isIconFile || ICON_HINT_RE.test(line))
      ) {
        violations.push(
          `${rel}:${index + 1}: avoid CSS scale() on icons; use <CrispIcon size={px}> instead`,
        );
      } else if (isIconFile && MOTION_SCALE_RE.test(line)) {
        violations.push(
          `${rel}:${index + 1}: avoid motion scale transform in icon primitives; use explicit size in px`,
        );
      }
    });
  }

  return {
    ok: violations.length === 0,
    scanned: files.length,
    violations,
  };
}

function main() {
  const result = checkIconScaleGuard();
  if (!result.ok) {
    console.error('❌ MiYoo icon scale guard failed:\n');
    for (const v of result.violations) {
      console.error(`  ✗ ${v}`);
    }
    process.exit(1);
  }
  console.log(
    `✓ MiYoo icon scale guard: OK (${result.scanned} source files checked, no icon scale() misuse).`,
  );
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  main();
}
