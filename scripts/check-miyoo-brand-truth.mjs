#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Brand truth verification gate for `miyoo:check`.
 *
 * - If an external design-truth script is available (via
 *   `MIYOO_DESIGN_TRUTH_SCRIPT` or `~/.orca/shared/scripts/check-design-truth.mjs`),
 *   delegate SHA-256 and banned-asset verification to it for each existing
 *   public directory (`apps/docsite/public`, `apps/miyoox-home/public`).
 * - Otherwise (e.g. external CI without `~/.orca/shared`), fall back to the
 *   built-in banned legacy filename check (`*.v0.svg`, `*.v0.ico`, `*.v0.png`,
 *   `*.v0.webp`) and log clearly that external hash verification was skipped.
 */

import {spawnSync} from 'node:child_process';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {basename, dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const DEFAULT_BANNED_PATTERNS = [
  '*.v0.svg',
  '*.v0.ico',
  '*.v0.png',
  '*.v0.webp',
];

const TARGET_DIRS = ['apps/docsite/public', 'apps/miyoox-home/public'];

function loadBannedPatterns(repoRoot) {
  const truthFile = join(repoRoot, 'packages/miyoo-design/design-truth.json');
  if (!existsSync(truthFile)) return DEFAULT_BANNED_PATTERNS;
  try {
    const parsed = JSON.parse(readFileSync(truthFile, 'utf8'));
    if (
      Array.isArray(parsed.bannedAssetPatterns) &&
      parsed.bannedAssetPatterns.length > 0
    ) {
      return parsed.bannedAssetPatterns;
    }
  } catch {
    // Fall back to default patterns if JSON cannot be parsed.
  }
  return DEFAULT_BANNED_PATTERNS;
}

function globToRegex(pattern) {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`, 'i');
}

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    if (
      entry.name === 'node_modules' ||
      entry.name === '.git' ||
      entry.name === 'dist'
    ) {
      continue;
    }
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function resolveExternalScript(env = process.env) {
  if (env.MIYOO_DESIGN_TRUTH_SCRIPT) {
    const candidate = resolve(env.MIYOO_DESIGN_TRUTH_SCRIPT);
    return existsSync(candidate) ? candidate : null;
  }
  const defaultScript = join(
    homedir(),
    '.orca/shared/scripts/check-design-truth.mjs',
  );
  return existsSync(defaultScript) ? defaultScript : null;
}

export function checkBrandTruth({
  repoRoot = ROOT,
  env = process.env,
  targetDirs = TARGET_DIRS,
} = {}) {
  const existingTargets = targetDirs
    .map(rel => ({rel, abs: resolve(repoRoot, rel)}))
    .filter(({abs}) => existsSync(abs));

  if (existingTargets.length === 0) {
    return {ok: true, mode: 'noop', checked: [], violations: []};
  }

  const externalScript = resolveExternalScript(env);
  if (externalScript) {
    const violations = [];
    for (const {rel, abs} of existingTargets) {
      const res = spawnSync(
        process.execPath,
        [externalScript, '--project', 'miyoo', '--target', abs],
        {encoding: 'utf8', stdio: 'pipe'},
      );
      if (res.stdout?.trim()) process.stdout.write(res.stdout);
      if (res.status !== 0) {
        if (res.stderr?.trim()) process.stderr.write(res.stderr);
        violations.push(`${rel}: external design-truth check failed (exit ${res.status})`);
      }
    }
    return {
      ok: violations.length === 0,
      mode: 'external',
      script: externalScript,
      checked: existingTargets.map(t => t.rel),
      violations,
    };
  }

  const bannedPatterns = loadBannedPatterns(repoRoot);
  const bannedRegexes = bannedPatterns.map(p => ({p, re: globToRegex(p)}));
  const violations = [];

  for (const {rel, abs} of existingTargets) {
    for (const file of walkFiles(abs)) {
      const base = basename(file);
      for (const {p, re} of bannedRegexes) {
        if (re.test(base)) {
          violations.push(
            `BANNED_ASSET: ${rel}/${relative(abs, file)} matches ${p}`,
          );
        }
      }
    }
  }

  return {
    ok: violations.length === 0,
    mode: 'fallback',
    patterns: bannedPatterns,
    checked: existingTargets.map(t => t.rel),
    violations,
  };
}

function main() {
  const result = checkBrandTruth();
  if (!result.ok) {
    console.error('❌ MiYoo brand truth check failed:\n');
    for (const v of result.violations) {
      console.error(`  ✗ ${v}`);
    }
    process.exit(1);
  }
  if (result.mode === 'external') {
    console.log(
      `✓ MiYoo brand truth: OK (external SHA-256 + banned-asset check on ${result.checked.join(', ')}).`,
    );
  } else if (result.mode === 'fallback') {
    console.log(
      `✓ MiYoo brand truth: OK (fallback banned-asset check [${result.patterns.join(', ')}] on ${result.checked.join(', ')}; external SHA-256 check skipped — ~/.orca/shared script not found).`,
    );
  } else {
    console.log('✓ MiYoo brand truth: OK (no target public directories found).');
  }
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  main();
}
