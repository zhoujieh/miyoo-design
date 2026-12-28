#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Verifies the packed `@zhoujieh/miyoo-design` tarball in an isolated temp dir:
 * - Packs the package via `pnpm miyoo:pack` (or inspects an explicit `--tgz`).
 * - Rejects raw `.tsx` / non-declaration `.ts` paths in `exports`.
 * - Verifies every `exports` subpath target and `.d.ts` declaration exists in
 *   the unpacked tarball, and every ESM JS entry actually loads in Node with
 *   workspace peer dependencies linked into the temp consumer directory.
 * - Verifies `@astryxdesign/*` `peerDependencies` match workspace versions
 *   (exact match for required peers; exact or `>=<version>` for optional CLI).
 * - Verifies `design-truth.json` is listed in `files` and `exports`, exists in
 *   the tarball, parses as valid JSON, contains required metadata & all 12
 *   brand asset entries (`path` + `sha256`), avoids local absolute paths, and
 *   matches real file SHA-256 digests in the repository.
 */

import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

import {
  checkPackageExports,
  probeLoadTargets,
} from './verify-exports.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const PKG_NAME = '@zhoujieh/miyoo-design';
const ARTIFACTS_DIR = join(ROOT, 'artifacts');

const WORKSPACE_PACKAGE_DIRS = [
  'packages/core',
  'packages/cli',
  'packages/themes/neutral',
];

const REQUIRED_BRAND_ASSETS = [
  'favicon.ico',
  'favicon.svg',
  'apple-touch-icon.png',
  'icon-192.png',
  'brand-icon.svg',
  'miyoo-mark.svg',
  'miyoo-lockup-en.svg',
  'miyoo-lockup-zh.svg',
  'miyoo-social.png',
  'wordmark-en-plain-plum.svg',
  'wordmark-zh-short-plum.svg',
  'wordmark-zh-full-plum.svg',
];

const RAW_SOURCE_EXT = /\.(?:tsx|mts|cts|ts)$/;
const LOCAL_ABS_PATH_PATTERN = /(?:^|["'\s])(?:\/Users\/|\/home\/|[A-Za-z]:\\)/;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function globSuffixToRegExp(pattern) {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`);
}

/** Collect every string target inside an `exports` map alongside its label. */
function collectExportStrings(value, pathParts = [], out = []) {
  if (typeof value === 'string') {
    out.push({label: pathParts.join('.'), value});
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectExportStrings(item, [...pathParts, `[${index}]`], out),
    );
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      collectExportStrings(nested, [...pathParts, key], out);
    }
  }
  return out;
}

/** Reject raw `.tsx`/`.ts` (non-`.d.ts`) paths in `exports`. */
export function findRawSourceExports(exportsMap) {
  const errors = [];
  if (!exportsMap || typeof exportsMap !== 'object') return errors;
  for (const [exportKey, value] of Object.entries(exportsMap)) {
    for (const {label, value: target} of collectExportStrings(value)) {
      const fullLabel = label
        ? `exports["${exportKey}"].${label}`
        : `exports["${exportKey}"]`;
      if (target.endsWith('.d.ts') || target.endsWith('.d.mts') || target.endsWith('.d.cts')) {
        continue;
      }
      if (RAW_SOURCE_EXT.test(target)) {
        errors.push(
          `${fullLabel} → ${target} (raw source extension is forbidden in public exports)`,
        );
      }
    }
  }
  return errors;
}

/** Ensure every code/CSS export entry declares a `types` target. */
export function findMissingTypesConditions(exportsMap) {
  const errors = [];
  if (!exportsMap || typeof exportsMap !== 'object') return errors;
  for (const [exportKey, value] of Object.entries(exportsMap)) {
    if (exportKey.endsWith('.json')) continue;
    if (typeof value === 'string') {
      if (/\.(?:js|mjs|cjs|css)$/.test(value)) {
        errors.push(
          `exports["${exportKey}"] → ${value} (missing "types" condition)`,
        );
      }
      continue;
    }
    if (value && typeof value === 'object') {
      if (typeof value.types !== 'string' || !value.types.endsWith('.d.ts')) {
        errors.push(
          `exports["${exportKey}"] (missing .d.ts "types" condition)`,
        );
      }
    }
  }
  return errors;
}

/** Read workspace `@astryxdesign/*` package versions keyed by package name. */
export function readWorkspaceVersions(root = ROOT) {
  const versions = new Map();
  for (const relDir of WORKSPACE_PACKAGE_DIRS) {
    const manifestPath = join(root, relDir, 'package.json');
    if (!existsSync(manifestPath)) continue;
    const manifest = readJson(manifestPath);
    if (manifest.name && manifest.version) {
      versions.set(manifest.name, manifest.version);
    }
  }
  return versions;
}

/**
 * Validate `peerDependencies` `@astryxdesign/*` entries against workspace versions.
 * Required peers must match exactly. Optional `@astryxdesign/cli` must match
 * either exact `<version>` or `>=<version>`.
 */
export function checkPeerAlignment(manifest, workspaceVersions) {
  const errors = [];
  const peers = manifest.peerDependencies ?? {};
  const meta = manifest.peerDependenciesMeta ?? {};
  for (const [name, spec] of Object.entries(peers)) {
    if (!name.startsWith('@astryxdesign/')) continue;
    const expected = workspaceVersions.get(name);
    if (!expected) {
      errors.push(
        `peerDependencies.${name} is "${spec}", but no workspace package version was found`,
      );
      continue;
    }
    const isOptionalCli =
      name === '@astryxdesign/cli' && meta[name]?.optional === true;
    if (isOptionalCli) {
      if (spec !== expected && spec !== `>=${expected}`) {
        errors.push(
          `peerDependencies.${name} is "${spec}"; expected "${expected}" or ">=${expected}" to match workspace`,
        );
      }
      continue;
    }
    if (spec !== expected) {
      errors.push(
        `peerDependencies.${name} is "${spec}"; expected exact workspace version "${expected}"`,
      );
    }
  }
  return errors;
}

/** Validate `design-truth.json` manifest wiring, schema, privacy, paths, and sha256. */
export function validateDesignTruth(
  unpackedPkgDir,
  manifest,
  {repoRoot = ROOT, checkRepoAssets = true} = {},
) {
  const errors = [];
  const filesList = Array.isArray(manifest.files) ? manifest.files : [];
  if (!filesList.includes('design-truth.json')) {
    errors.push('package.json "files" must include "design-truth.json"');
  }
  const exported = manifest.exports?.['./design-truth.json'];
  const exportedPath =
    typeof exported === 'string' ? exported : exported?.default;
  if (exportedPath !== './design-truth.json') {
    errors.push(
      'package.json "exports" must explicitly export "./design-truth.json" → "./design-truth.json"',
    );
  }

  const truthPath = join(unpackedPkgDir, 'design-truth.json');
  if (!existsSync(truthPath)) {
    errors.push('design-truth.json is missing from the unpacked tarball');
    return errors;
  }

  const raw = readFileSync(truthPath, 'utf8');
  if (LOCAL_ABS_PATH_PATTERN.test(raw)) {
    errors.push('design-truth.json must not contain local absolute paths');
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    errors.push(
      `design-truth.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
    );
    return errors;
  }

  for (const field of [
    'version',
    'owner',
    'distribution',
    'brandAssets',
    'defaultThemes',
    'bannedAssetPatterns',
  ]) {
    if (data[field] == null) {
      errors.push(`design-truth.json is missing required field "${field}"`);
    }
  }

  const assets = data.brandAssets;
  if (!assets || typeof assets !== 'object' || Array.isArray(assets)) {
    errors.push('design-truth.json "brandAssets" must be an object');
    return errors;
  }

  const bannedMatchers = (
    Array.isArray(data.bannedAssetPatterns) ? data.bannedAssetPatterns : []
  ).map(globSuffixToRegExp);

  for (const key of REQUIRED_BRAND_ASSETS) {
    const entry = assets[key];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      errors.push(
        `design-truth.json brandAssets is missing object entry "${key}"`,
      );
      continue;
    }
    if (typeof entry.path !== 'string' || !entry.path) {
      errors.push(`design-truth.json brandAssets["${key}"].path is missing`);
    }
    if (typeof entry.sha256 !== 'string' || !SHA256_HEX_RE.test(entry.sha256)) {
      errors.push(
        `design-truth.json brandAssets["${key}"].sha256 is invalid or missing`,
      );
    }
  }

  for (const [key, entry] of Object.entries(assets)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      if (!REQUIRED_BRAND_ASSETS.includes(key)) {
        errors.push(
          `design-truth.json brandAssets["${key}"] must be an object with "path" and "sha256"`,
        );
      }
      continue;
    }
    const {path: relPath, sha256} = entry;
    if (typeof relPath !== 'string' || !relPath) {
      if (!REQUIRED_BRAND_ASSETS.includes(key)) {
        errors.push(
          `design-truth.json brandAssets["${key}"].path must be a string`,
        );
      }
      continue;
    }
    if (relPath.startsWith('/') || relPath.includes('..')) {
      errors.push(
        `design-truth.json brandAssets["${key}"].path must be a repo-relative path (${relPath})`,
      );
      continue;
    }
    const baseName = relPath.split('/').pop() ?? relPath;
    if (bannedMatchers.some(re => re.test(baseName))) {
      errors.push(
        `design-truth.json brandAssets["${key}"].path matches bannedAssetPatterns (${relPath})`,
      );
    }
    if (typeof sha256 !== 'string' || !SHA256_HEX_RE.test(sha256)) {
      if (!REQUIRED_BRAND_ASSETS.includes(key)) {
        errors.push(
          `design-truth.json brandAssets["${key}"].sha256 must be a 64-char lowercase hex digest`,
        );
      }
      continue;
    }
    if (checkRepoAssets) {
      const absPath = join(repoRoot, relPath);
      if (!existsSync(absPath)) {
        errors.push(
          `design-truth.json brandAssets["${key}"] does not exist in repo (${relPath})`,
        );
        continue;
      }
      const actualSha = createHash('sha256')
        .update(readFileSync(absPath))
        .digest('hex');
      if (actualSha !== sha256) {
        errors.push(
          `design-truth.json brandAssets["${key}"].sha256 mismatch (expected ${sha256}, actual ${actualSha})`,
        );
      }
    }
  }

  return errors;
}

const LEADING_CSS_TARGETS = [
  'themes/canvas/canvas-semantic.css',
  'themes/canvas/canvas.css',
  'themes/miyoo/miyoo.css',
];
const LEADING_DECL_RE = /(--text-[a-z0-9-]+-leading)\s*:\s*([^;}]+?)(?=\s*[;}]|$)/gi;
const UNITLESS_NUMBER_RE = /^\d+(?:\.\d+)?$/;
const LEADING_VAR_REF_RE = /^var\(--text-[a-z0-9-]+-leading\)$/;

/** Ensure every `--text-*-leading` declaration in theme CSS is unitless or references another leading token. */
export function validateUnitlessLeadingTokens(pkgDir, targetFiles = LEADING_CSS_TARGETS) {
  const errors = [];
  for (const relPath of targetFiles) {
    const absPath = join(pkgDir, relPath);
    if (!existsSync(absPath)) {
      errors.push(`${relPath} is missing from the unpacked tarball`);
      continue;
    }
    const stripped = readFileSync(absPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const match of stripped.matchAll(LEADING_DECL_RE)) {
      const prop = match[1];
      const value = match[2].trim();
      if (!UNITLESS_NUMBER_RE.test(value) && !LEADING_VAR_REF_RE.test(value)) {
        errors.push(
          `${relPath}: ${prop} has invalid value "${value}" (must be a unitless number or var(--text-*-leading))`,
        );
      }
    }
  }
  return errors;
}

/** Symlink workspace peer/runtime dependencies next to the unpacked tarball. */
function linkConsumerNodeModules(tempRoot, repoRoot) {
  const consumerNodeModules = join(tempRoot, 'node_modules');
  const scopeDir = join(consumerNodeModules, '@astryxdesign');
  mkdirSync(scopeDir, {recursive: true});

  const links = [
    [join(repoRoot, 'packages', 'core'), join(scopeDir, 'core')],
    [join(repoRoot, 'packages', 'themes', 'neutral'), join(scopeDir, 'theme-neutral')],
    [join(repoRoot, 'node_modules', 'react'), join(consumerNodeModules, 'react')],
    [join(repoRoot, 'node_modules', 'react-dom'), join(consumerNodeModules, 'react-dom')],
    [
      join(repoRoot, 'packages', 'miyoo-design', 'node_modules', 'motion'),
      join(consumerNodeModules, 'motion'),
    ],
    [join(repoRoot, 'node_modules', 'motion'), join(consumerNodeModules, 'motion')],
  ];
  for (const [target, linkPath] of links) {
    if (!existsSync(target)) continue;
    try {
      lstatSync(linkPath);
      continue;
    } catch {
      // Does not exist yet; create symlink.
    }
    symlinkSync(target, linkPath, 'dir');
  }
}

function packTarball(repoRoot) {
  mkdirSync(ARTIFACTS_DIR, {recursive: true});
  const pkg = readJson(join(repoRoot, 'packages', 'miyoo-design', 'package.json'));
  const expectedFile = `zhoujieh-miyoo-design-${pkg.version}.tgz`;
  const expectedPath = join(ARTIFACTS_DIR, expectedFile);
  rmSync(expectedPath, {force: true});

  const result = spawnSync('pnpm', ['miyoo:pack'], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: 'pipe',
  });
  if (result.status !== 0) {
    throw new Error(
      `pnpm miyoo:pack failed (exit ${result.status}):\n${result.stderr || result.stdout}`,
    );
  }
  if (existsSync(expectedPath)) return expectedPath;
  const fallback = readdirSync(ARTIFACTS_DIR).find(
    name => name.startsWith('zhoujieh-miyoo-design-') && name.endsWith('.tgz'),
  );
  if (!fallback) {
    throw new Error(`No tarball produced in ${ARTIFACTS_DIR}`);
  }
  return join(ARTIFACTS_DIR, fallback);
}

function parseArgs(argv) {
  let tgzPath = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--tgz' && argv[i + 1]) {
      tgzPath = resolve(argv[++i]);
    }
  }
  return {tgzPath};
}

/**
 * Unpack and verify `tgzPath` in an isolated temp directory under `tempParent`,
 * always cleaning up the temp directory in `finally` even when verification fails.
 */
export function verifyTarball({
  tgzPath,
  repoRoot = ROOT,
  tempParent = tmpdir(),
  checkRepoAssets = true,
}) {
  const tempRoot = mkdtempSync(join(tempParent, 'miyoo-pkg-verify-'));
  const errors = [];
  let exportCount = 0;
  let targetCount = 0;

  try {
    const extract = spawnSync('tar', ['-xzf', tgzPath, '-C', tempRoot], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    if (extract.status !== 0) {
      throw new Error(`Failed to extract ${tgzPath}: ${extract.stderr}`);
    }

    const unpackedPkgDir = join(tempRoot, 'package');
    const manifestPath = join(unpackedPkgDir, 'package.json');
    if (!existsSync(manifestPath)) {
      throw new Error('Unpacked tarball is missing package/package.json');
    }
    const manifest = readJson(manifestPath);
    exportCount = Object.keys(manifest.exports ?? {}).length;

    if (manifest.name !== PKG_NAME) {
      errors.push(`Expected package name "${PKG_NAME}", got "${manifest.name}"`);
    }

    // 1. Disallow raw source files (.tsx/.ts) in public exports.
    errors.push(...findRawSourceExports(manifest.exports));

    // 2. Require .d.ts declarations for every code/CSS export entry.
    errors.push(...findMissingTypesConditions(manifest.exports));

    // 3. Check all top-level fields and export targets exist in the tarball.
    for (const field of ['main', 'module', 'types']) {
      if (manifest[field] && !existsSync(resolve(unpackedPkgDir, manifest[field]))) {
        errors.push(`${field} → ${manifest[field]} (file not found in tarball)`);
      }
    }
    const {errors: exportErrors, targets} = checkPackageExports(
      unpackedPkgDir,
      manifest.name,
      manifest.exports ?? {},
    );
    targetCount = targets.length;
    errors.push(...exportErrors.map(line => line.trim()));

    // 4. Verify ESM runtime targets load cleanly from the unpacked tarball.
    linkConsumerNodeModules(tempRoot, repoRoot);
    const loadFailures = probeLoadTargets(targets);
    for (const failure of loadFailures) {
      errors.push(
        `${failure.label} → ${failure.value} (${failure.loader}) failed to load: ${failure.code}`,
      );
    }

    // 5. Verify @astryxdesign/* peerDependencies match workspace versions.
    const workspaceVersions = readWorkspaceVersions(repoRoot);
    errors.push(...checkPeerAlignment(manifest, workspaceVersions));

    // 6. Verify design-truth.json exists, is valid JSON, and matches repo assets & sha256.
    errors.push(
      ...validateDesignTruth(unpackedPkgDir, manifest, {
        repoRoot,
        checkRepoAssets,
      }),
    );

    // 7. Verify all `--text-*-leading` theme declarations are unitless ratios (or var refs).
    errors.push(...validateUnitlessLeadingTokens(unpackedPkgDir));

    return {ok: errors.length === 0, errors, exportCount, targetCount};
  } finally {
    rmSync(tempRoot, {recursive: true, force: true});
  }
}

function main() {
  const {tgzPath: explicitTgz} = parseArgs(process.argv.slice(2));
  const tgzPath = explicitTgz ?? packTarball(ROOT);
  const result = verifyTarball({tgzPath, repoRoot: ROOT});

  if (!result.ok) {
    console.error(`❌ ${PKG_NAME} tarball verification failed (${tgzPath}):\n`);
    for (const err of result.errors) {
      console.error(`  ✗ ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `✓ ${PKG_NAME} tarball OK: ${result.exportCount} exports, ` +
      `${result.targetCount} ESM load target(s), peer versions aligned, design-truth.json valid, leading tokens unitless.`,
  );
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  main();
}
