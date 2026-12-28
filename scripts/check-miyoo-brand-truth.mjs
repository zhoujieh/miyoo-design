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

/**
 * Repo-internal brand structural integrity gate:
 * 1. Every endorsement / co-branding SVG in `brand/logos/endorsements/` and
 *    `apps/docsite/public/brand/kit/logos/` must carry `data-miyoo-generator="v2.1"`.
 * 2. Every file under `brand/logos/{lockups-horizontal,lockups-vertical,wordmarks,endorsements}`
 *    must exist byte-identically under `apps/docsite/public/brand/kit/logos/`.
 * 3. Every `LOGO_LIBRARY` category in `apps/miyoox-home/src/brand/brandAssets.ts`
 *    must have balanced `zh` and `en` entries, and every referenced `plum/reverse/mono`
 *    SVG path must exist in `apps/docsite/public/brand/kit/logos/`.
 * 4. Single-accent focus rule (EN):
 *    - No `lockup-en-*-accented*` double-accent files in `brand/logos/` or
 *      `apps/docsite/public/brand/kit/logos/`, and no references in `brandAssets.ts`.
 *    - `apps/docsite/public/miyoo-lockup-en.svg` and `apps/miyoox-home/public/miyoo-lockup-en.svg`
 *      must exist, be byte-identical, and must NOT contain a text `accent-acute` path.
 */
export function checkBrandIntegrity({repoRoot = ROOT} = {}) {
  const violations = [];
  const brandLogosRoot = join(repoRoot, 'brand/logos');
  const docsiteLogosDir = join(repoRoot, 'apps/docsite/public/brand/kit/logos');
  const expectedGeneratorAttr = 'data-miyoo-generator="v2.1"';
  const subdirs = [
    'lockups-horizontal',
    'lockups-vertical',
    'wordmarks',
    'endorsements',
  ];

  // 1 & 2: Generator signature for endorsements + byte parity across source & docsite runtime.
  for (const sub of subdirs) {
    const srcDir = join(brandLogosRoot, sub);
    if (!existsSync(srcDir)) {
      violations.push(`MISSING_DIR: brand/logos/${sub}`);
      continue;
    }
    const svgs = readdirSync(srcDir).filter(f => f.endsWith('.svg'));
    for (const file of svgs) {
      const srcPath = join(srcDir, file);
      const dstPath = join(docsiteLogosDir, file);
      const srcContent = readFileSync(srcPath, 'utf8');

      if (sub === 'endorsements' && !srcContent.includes(expectedGeneratorAttr)) {
        violations.push(
          `STALE_ENDORSEMENT: brand/logos/endorsements/${file} missing ${expectedGeneratorAttr}`,
        );
      }

      if (!existsSync(dstPath)) {
        violations.push(
          `MISSING_RUNTIME_SVG: apps/docsite/public/brand/kit/logos/${file} (from brand/logos/${sub})`,
        );
        continue;
      }

      const dstContent = readFileSync(dstPath, 'utf8');
      if (srcContent !== dstContent) {
        violations.push(
          `PARITY_MISMATCH: brand/logos/${sub}/${file} != apps/docsite/public/brand/kit/logos/${file}`,
        );
      }
      if (sub === 'endorsements' && !dstContent.includes(expectedGeneratorAttr)) {
        violations.push(
          `STALE_ENDORSEMENT: apps/docsite/public/brand/kit/logos/${file} missing ${expectedGeneratorAttr}`,
        );
      }
    }
  }

  // Also ensure no stale un-signed endorsement/cobranding SVG lingers in docsite runtime.
  if (existsSync(docsiteLogosDir)) {
    for (const file of readdirSync(docsiteLogosDir)) {
      if (
        (file.startsWith('endorsement-') || file.startsWith('cobranding-')) &&
        file.endsWith('.svg')
      ) {
        const content = readFileSync(join(docsiteLogosDir, file), 'utf8');
        if (!content.includes(expectedGeneratorAttr)) {
          violations.push(
            `STALE_ENDORSEMENT: apps/docsite/public/brand/kit/logos/${file} missing ${expectedGeneratorAttr}`,
          );
        }
      }
    }
  }

  // 3: Parse LOGO_LIBRARY in brandAssets.ts for zh/en parity and real file existence.
  const brandAssetsPath = join(
    repoRoot,
    'apps/miyoox-home/src/brand/brandAssets.ts',
  );
  if (existsSync(brandAssetsPath)) {
    const src = readFileSync(brandAssetsPath, 'utf8');
    const blockMatch = src.match(
      /export const LOGO_LIBRARY:[\s\S]*?=\s*\[([\s\S]*?)\n\];/,
    );
    if (!blockMatch) {
      violations.push(
        'PARSE_ERROR: Could not locate LOGO_LIBRARY in apps/miyoox-home/src/brand/brandAssets.ts',
      );
    } else {
      const entryRegex = /\{([^{}]+)\}/g;
      const byCategory = new Map();
      let m;
      while ((m = entryRegex.exec(blockMatch[1])) !== null) {
        const body = m[1];
        const id = body.match(/id:\s*'([^']+)'/)?.[1];
        const category = body.match(/category:\s*'([^']+)'/)?.[1];
        const locale = body.match(/locale:\s*'([^']+)'/)?.[1];
        if (!id || !category) continue;
        if (!locale) {
          violations.push(
            `MISSING_LOCALE: LOGO_LIBRARY entry "${id}" missing explicit locale field`,
          );
          continue;
        }
        if (!byCategory.has(category)) {
          byCategory.set(category, {zh: 0, en: 0, all: 0});
        }
        byCategory.get(category)[locale] =
          (byCategory.get(category)[locale] ?? 0) + 1;

        for (const variantKey of ['plum', 'reverse', 'mono']) {
          const assetPath = body.match(
            new RegExp(`${variantKey}:\\s*'([^']+)'`),
          )?.[1];
          if (assetPath) {
            const absAsset = join(repoRoot, 'apps/docsite/public', assetPath);
            if (!existsSync(absAsset)) {
              violations.push(
                `MISSING_ASSET: LOGO_LIBRARY "${id}".${variantKey} -> ${assetPath} not found`,
              );
            }
          }
        }
      }

      for (const reqCat of ['horizontal', 'vertical', 'wordmark', 'endorsement']) {
        const counts = byCategory.get(reqCat);
        if (!counts || counts.zh === 0 || counts.en === 0) {
          violations.push(
            `LOCALE_GAP: LOGO_LIBRARY category "${reqCat}" must contain both zh and en entries (got ${JSON.stringify(counts ?? {})})`,
          );
        }
      }
    }

    // 4a: Ban double-accent lockup references in brandAssets.ts.
    if (/lockup-en-[^'"`\s]*accented/.test(src)) {
      violations.push(
        'DOUBLE_ACCENT_REF: apps/miyoox-home/src/brand/brandAssets.ts must not reference lockup-en-*-accented*',
      );
    }
  }

  // 4b: Ban double-accent lockup files in brand/logos/ subdirs and docsite runtime dir.
  const isBannedDoubleAccent = name => /^lockup-en-.*accented/i.test(name);
  for (const sub of subdirs) {
    const srcDir = join(brandLogosRoot, sub);
    if (!existsSync(srcDir)) continue;
    for (const file of readdirSync(srcDir)) {
      if (isBannedDoubleAccent(file)) {
        violations.push(
          `DOUBLE_ACCENT_ASSET: brand/logos/${sub}/${file} violates single-accent focus rule`,
        );
      }
    }
  }
  if (existsSync(docsiteLogosDir)) {
    for (const file of readdirSync(docsiteLogosDir)) {
      if (isBannedDoubleAccent(file)) {
        violations.push(
          `DOUBLE_ACCENT_ASSET: apps/docsite/public/brand/kit/logos/${file} violates single-accent focus rule`,
        );
      }
    }
  }

  // 4c: Verify root EN lockup masks are unaccented and byte-identical across docsite & home.
  const docsiteLockupEn = join(repoRoot, 'apps/docsite/public/miyoo-lockup-en.svg');
  const homeLockupEn = join(repoRoot, 'apps/miyoox-home/public/miyoo-lockup-en.svg');
  if (existsSync(docsiteLockupEn)) {
    const docContent = readFileSync(docsiteLockupEn, 'utf8');
    if (/id=["']accent-acute["']/.test(docContent)) {
      violations.push(
        'DOUBLE_ACCENT_LOCKUP: apps/docsite/public/miyoo-lockup-en.svg must not contain id="accent-acute"',
      );
    }
    if (existsSync(homeLockupEn)) {
      const homeContent = readFileSync(homeLockupEn, 'utf8');
      if (/id=["']accent-acute["']/.test(homeContent)) {
        violations.push(
          'DOUBLE_ACCENT_LOCKUP: apps/miyoox-home/public/miyoo-lockup-en.svg must not contain id="accent-acute"',
        );
      }
      if (docContent !== homeContent) {
        violations.push(
          'PARITY_MISMATCH: apps/docsite/public/miyoo-lockup-en.svg != apps/miyoox-home/public/miyoo-lockup-en.svg',
        );
      }
    }
  }

  // 5: Verify sub-brand assets parity between brand/logos/subbrands/memo and docsite runtime.
  const memoSubSrc = join(brandLogosRoot, 'subbrands/memo');
  const memoSubDst = join(docsiteLogosDir, 'subbrands/memo');
  if (existsSync(memoSubSrc)) {
    for (const file of readdirSync(memoSubSrc)) {
      if (file.startsWith('.')) continue;
      const srcPath = join(memoSubSrc, file);
      const dstPath = join(memoSubDst, file);
      if (!existsSync(dstPath)) {
        violations.push(
          `MISSING_RUNTIME_SUBBRAND: apps/docsite/public/brand/kit/logos/subbrands/memo/${file}`,
        );
        continue;
      }
      if (!readFileSync(srcPath).equals(readFileSync(dstPath))) {
        violations.push(
          `PARITY_MISMATCH: brand/logos/subbrands/memo/${file} != apps/docsite/public/brand/kit/logos/subbrands/memo/${file}`,
        );
      }
    }
  }

  return {ok: violations.length === 0, violations};
}

/**
 * Deterministic copy gate: disallow trailing Chinese period `。` at the end
 * of copy strings, multiline template lines, and JSX text nodes in
 * `apps/miyoox-home/src/` and core docsite Chinese copy files.
 */
export function checkNoTrailingCnPeriod({repoRoot = ROOT} = {}) {
  const violations = [];
  const homeSrc = join(repoRoot, 'apps/miyoox-home/src');
  const landingDir = join(
    repoRoot,
    'apps/docsite/src/app/(site)/_landing/miyoo',
  );
  const targets = [
    ...(existsSync(homeSrc)
      ? walkFiles(homeSrc).filter(f => /\.(ts|tsx|js|jsx|mjs)$/.test(f))
      : []),
    ...(existsSync(landingDir)
      ? walkFiles(landingDir).filter(f => /\.(ts|tsx|js|jsx|mjs)$/.test(f))
      : []),
    join(repoRoot, 'apps/docsite/src/lib/siteConfig.ts'),
    join(repoRoot, 'apps/docsite/src/lib/i18n/chrome.zh-CN.ts'),
    join(repoRoot, 'apps/docsite/src/lib/i18n/content.zh-CN.ts'),
  ].filter(f => existsSync(f));

  const trailingRe = /。(\s*(?:\\n|['"`]|<|$))/;

  for (const abs of targets) {
    const rel = relative(repoRoot, abs);
    const lines = readFileSync(abs, 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.includes('。')) continue;
      // Ignore single-line comments
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue;
      // Ignore explicit leading-period fragments like '。使用'
      let idx = -1;
      while ((idx = line.indexOf('。', idx + 1)) !== -1) {
        const prev = line[idx - 1];
        if (prev === "'" || prev === '"' || prev === '`') continue;
        const rest = line.slice(idx);
        if (trailingRe.test(rest)) {
          violations.push(
            `TRAILING_CN_PERIOD: ${rel}:${i + 1}: ${trimmed.slice(0, 120)}`,
          );
          break;
        }
      }
    }
  }

  return {ok: violations.length === 0, violations};
}

function main() {
  const result = checkBrandTruth();
  const integrity = checkBrandIntegrity();
  const noPeriod = checkNoTrailingCnPeriod();
  const allViolations = [
    ...result.violations,
    ...integrity.violations,
    ...noPeriod.violations,
  ];

  if (!result.ok || !integrity.ok || !noPeriod.ok) {
    console.error('❌ MiYoo brand truth check failed:\n');
    for (const v of allViolations) {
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
  console.log(
    '✓ MiYoo brand integrity: OK (v2.1 endorsement signatures, runtime SVG parity, LOGO_LIBRARY zh/en completeness).',
  );
  console.log(
    '✓ MiYoo copy rule: OK (no trailing Chinese period `。` in miyoox-home/src, docsite landing, and core docsite zh-CN files).',
  );
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  main();
}
