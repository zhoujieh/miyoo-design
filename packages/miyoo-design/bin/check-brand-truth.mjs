#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Cross-repo brand truth verification CLI & library shipped with
 * `@zhoujieh/miyoo-design`.
 *
 * Covers 5 deterministic checks in one pass:
 * 1. Banned legacy assets (`*.v0.svg/ico/png/webp`) & SHA-256 hash parity
 *    against `design-truth.json` (when target files exist).
 * 2. Brand primary color drift (flags off-spec purple hexes near iris/brand/
 *    accent declarations instead of `#764FD1` / `#B091E2` / `#522E9E` scale).
 * 3. Single-accent rule (`MiYoó` vs `MiYoo`: bans `lockup-en-*-accented*`
 *    files/refs and `id="accent-acute"` in root EN lockups).
 * 4. Chinese copy trailing period `。` ban.
 * 5. Undeclared green badge / green status pill ban.
 */

import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_TRUTH_PATH = resolve(__dirname, '..', 'design-truth.json');

const DEFAULT_BANNED_PATTERNS = [
  '*.v0.svg',
  '*.v0.ico',
  '*.v0.png',
  '*.v0.webp',
];

const DEFAULT_ALLOWED_IRIS_HEXES = new Set([
  '#f7f4fd',
  '#f1ecfc',
  '#dfd3f7',
  '#b091e2',
  '#926eda',
  '#764fd1',
  '#623bb7',
  '#522e9e',
  '#3e2178',
  '#2a1552',
]);

const KNOWN_GREEN_HEXES = new Set([
  '#22c55e',
  '#10b981',
  '#16a34a',
  '#198100',
  '#388360',
  '#4fb285',
  '#15803d',
  '#059669',
  '#047857',
  '#34d399',
  '#4ade80',
  '#86efac',
]);

const BADGE_NAME_RE = /(?:badge|pill|status-dot|live-dot)/i;
const GREEN_TOKEN_RE = /--color-(?:success(?:-[\w-]+)?|[\w-]*green(?:-[\w-]+)?)\b/i;
const JSX_GREEN_BADGE_RE =
  /<Badge\b[^>]*\bvariant\s*=\s*(?:["'`](?:green|success|soft-success)["'`]|\{\s*["'`](?:green|success|soft-success)["'`]\s*\})/g;

function globToRegex(pattern) {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`, 'i');
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    if (
      entry.name === 'node_modules' ||
      entry.name === '.git' ||
      entry.name === 'dist' ||
      entry.name === '.next'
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

function loadTruth(truthPath = DEFAULT_TRUTH_PATH) {
  if (!existsSync(truthPath)) return {};
  try {
    return JSON.parse(readFileSync(truthPath, 'utf8'));
  } catch {
    return {};
  }
}

function parseHexToRgb(raw) {
  const s = raw.trim().toLowerCase();
  const hex = s.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) {
      h = h
        .split('')
        .map(ch => ch + ch)
        .join('');
    }
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }
  const rgb = s.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/,
  );
  if (rgb) {
    return {
      r: Number(rgb[1]),
      g: Number(rgb[2]),
      b: Number(rgb[3]),
      a: rgb[4] === undefined ? 1 : Number(rgb[4]),
    };
  }
  return null;
}

function isGreenColorLiteral(raw) {
  const lower = raw.trim().toLowerCase();
  if (KNOWN_GREEN_HEXES.has(lower)) return true;
  const parsed = parseHexToRgb(lower);
  if (!parsed) return false;
  return parsed.a > 0.05 && parsed.g > parsed.r + 20 && parsed.g > parsed.b + 20;
}

function isPurpleLikeHex(raw) {
  const parsed = parseHexToRgb(raw);
  if (!parsed || parsed.a <= 0.1) return false;
  // Purple/violet: blue is dominant, red is meaningfully elevated over green.
  return (
    parsed.b >= 110 &&
    parsed.r >= 70 &&
    parsed.b > parsed.g + 35 &&
    parsed.r > parsed.g + 15
  );
}

function stripBlockCommentsPreserveLines(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, match =>
    match.replace(/[^\n]/g, ' '),
  );
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

/**
 * Run all 5 cross-repo MiYoo brand truth checks against `targetDir`.
 */
export function checkBrandTruth({
  targetDir = process.cwd(),
  truthPath = DEFAULT_TRUTH_PATH,
  verifyHashes = false,
} = {}) {
  const resolvedRoot = resolve(targetDir);
  const truth = loadTruth(truthPath);
  const bannedPatterns =
    Array.isArray(truth.bannedAssetPatterns) && truth.bannedAssetPatterns.length > 0
      ? truth.bannedAssetPatterns
      : DEFAULT_BANNED_PATTERNS;
  const bannedRegexes = bannedPatterns.map(p => ({p, re: globToRegex(p)}));

  const allowedIris = new Set(
    Array.isArray(truth.brandColors?.allowedIrisHexes)
      ? truth.brandColors.allowedIrisHexes.map(h => h.toLowerCase())
      : [...DEFAULT_ALLOWED_IRIS_HEXES],
  );

  const violations = [];
  const files = walkFiles(resolvedRoot);

  // Rule 1a: Banned legacy assets + Rule 3a: Double-accent filenames
  for (const abs of files) {
    const base = basename(abs);
    const rel = relative(resolvedRoot, abs).replace(/\\/g, '/');
    for (const {p, re} of bannedRegexes) {
      if (re.test(base)) {
        violations.push(`BANNED_ASSET: ${rel} matches ${p}`);
      }
    }
    if (/^lockup-en-.*accented/i.test(base)) {
      violations.push(
        `DOUBLE_ACCENT_ASSET: ${rel} violates single-accent focus rule (MiYoó vs MiYoo)`,
      );
    }
    if (base === 'miyoo-lockup-en.svg') {
      const content = readFileSync(abs, 'utf8');
      if (/id=["']accent-acute["']/.test(content)) {
        violations.push(
          `DOUBLE_ACCENT_LOCKUP: ${rel} must not contain id="accent-acute"`,
        );
      }
    }
  }

  // Rule 1b: Optional SHA-256 verification against design-truth.json entries
  if (verifyHashes && truth.brandAssets && typeof truth.brandAssets === 'object') {
    for (const [key, entry] of Object.entries(truth.brandAssets)) {
      if (!entry?.path || !entry?.sha256) continue;
      const abs = join(resolvedRoot, entry.path);
      if (!existsSync(abs)) continue;
      const actual = createHash('sha256').update(readFileSync(abs)).digest('hex');
      if (actual !== entry.sha256) {
        violations.push(
          `HASH_MISMATCH: ${entry.path} (${key}) expected ${entry.sha256}, got ${actual}`,
        );
      }
    }
  }

  // Rules 2, 3b, 4, 5 across source files
  const trailingPeriodRe = /。(\s*(?:\\n|['"`]|<|$))/;
  const brandColorLineRe =
    /(?:--[\w-]*(?:iris|brand|accent)[\w-]*|(?:brand|iris|accent)(?:Primary|Color|Dark|Deep|Hex)?)\s*[:=]/i;
  const hexRe = /#[0-9a-fA-F]{6}\b/g;

  for (const abs of files) {
    if (!/\.(ts|tsx|js|jsx|mjs|css)$/.test(abs)) continue;
    const rel = relative(resolvedRoot, abs).replace(/\\/g, '/');
    const raw = readFileSync(abs, 'utf8');
    const rawLines = raw.split(/\r?\n/);
    const stripped = stripBlockCommentsPreserveLines(raw);
    const isCodeFile = !abs.endsWith('.css');

    // Rule 3b: Double-accent ref in source
    if (isCodeFile && /lockup-en-[^'"`\s]*accented/.test(raw)) {
      violations.push(
        `DOUBLE_ACCENT_REF: ${rel} references banned lockup-en-*-accented* asset`,
      );
    }

    // Rule 2: Brand primary color drift
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];
      const trimmed = line.trim();
      if (
        trimmed.startsWith('//') ||
        trimmed.startsWith('*') ||
        line.includes('miyoo-allow-color')
      ) {
        continue;
      }
      if (!brandColorLineRe.test(line)) continue;
      hexRe.lastIndex = 0;
      let m;
      while ((m = hexRe.exec(line)) !== null) {
        const lower = m[0].toLowerCase();
        if (!allowedIris.has(lower) && isPurpleLikeHex(lower)) {
          violations.push(
            `BRAND_COLOR_DRIFT: ${rel}:${i + 1}: off-spec purple ${m[0]} (use #764FD1 / #B091E2 / #522E9E scale)`,
          );
        }
      }
    }

    // Rule 4: No trailing Chinese period `。`
    if (isCodeFile) {
      for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];
        if (!line.includes('。')) continue;
        const trimmed = line.trim();
        if (
          trimmed.startsWith('//') ||
          trimmed.startsWith('*') ||
          line.includes('miyoo-allow-period')
        ) {
          continue;
        }
        let idx = -1;
        while ((idx = line.indexOf('。', idx + 1)) !== -1) {
          const prev = line[idx - 1];
          if (prev === "'" || prev === '"' || prev === '`') continue;
          if (trailingPeriodRe.test(line.slice(idx))) {
            violations.push(
              `TRAILING_CN_PERIOD: ${rel}:${i + 1}: ${trimmed.slice(0, 120)}`,
            );
            break;
          }
        }
      }
    }

    // Rule 5: Undeclared green badges
    if (abs.endsWith('.css')) {
      const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
      let match;
      while ((match = ruleRe.exec(stripped)) !== null) {
        const selector = match[1].trim();
        const body = match[2];
        if (!BADGE_NAME_RE.test(selector)) continue;
        const bodyOffset = match.index + match[1].length + 1;
        const bodyLines = body.split(/\r?\n/);
        const baseLine = lineNumberAt(stripped, bodyOffset);
        for (let i = 0; i < bodyLines.length; i++) {
          const lineNo = baseLine + i;
          const origLine = rawLines[lineNo - 1] ?? '';
          if (origLine.includes('miyoo-allow-green-badge')) continue;
          const tokenMatch = bodyLines[i].match(GREEN_TOKEN_RE);
          const colorHits = [];
          if (tokenMatch) colorHits.push(tokenMatch[0]);
          const colorRe = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)/g;
          let cm;
          while ((cm = colorRe.exec(bodyLines[i])) !== null) {
            if (isGreenColorLiteral(cm[0])) colorHits.push(cm[0]);
          }
          if (colorHits.length > 0) {
            violations.push(
              `UNDECLARED_GREEN_BADGE_CSS: ${rel}:${lineNo}: "${selector.slice(0, 60)}" uses ${colorHits.join(', ')}`,
            );
          }
        }
      }
    } else {
      const noLineComments = stripped
        .split('\n')
        .map(line =>
          line.trimStart().startsWith('//') ? ' '.repeat(line.length) : line,
        )
        .join('\n');
      JSX_GREEN_BADGE_RE.lastIndex = 0;
      let jsxMatch;
      while ((jsxMatch = JSX_GREEN_BADGE_RE.exec(noLineComments)) !== null) {
        const lineNo = lineNumberAt(noLineComments, jsxMatch.index);
        const origLine = rawLines[lineNo - 1] ?? '';
        if (origLine.includes('miyoo-allow-green-badge')) continue;
        violations.push(
          `UNDECLARED_GREEN_BADGE_JSX: ${rel}:${lineNo}: ${origLine.trim().slice(0, 120)}`,
        );
      }
    }
  }

  return {
    ok: violations.length === 0,
    targetDir: resolvedRoot,
    truthPath,
    violations,
  };
}

function parseArgs(argv) {
  let targetDir = process.cwd();
  let truthPath = DEFAULT_TRUTH_PATH;
  let verifyHashes = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--target' && argv[i + 1]) {
      targetDir = argv[++i];
    } else if (arg === '--truth' && argv[i + 1]) {
      truthPath = argv[++i];
    } else if (arg === '--verify-hashes') {
      verifyHashes = true;
    }
  }
  return {targetDir, truthPath, verifyHashes};
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  const opts = parseArgs(process.argv.slice(2));
  const result = checkBrandTruth(opts);
  if (!result.ok) {
    console.error('❌ miyoo-brand-check failed:\n');
    for (const v of result.violations) {
      console.error(`  ✗ ${v}`);
    }
    process.exit(1);
  }
  console.log(`✓ miyoo-brand-check: OK (${result.targetDir})`);
}
