#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Guard against accidental direct modifications to `packages/core/`.
 *
 * Rules:
 * - Default: fail if `packages/core/` has uncommitted changes (staged,
 *   unstaged, or untracked) OR if commits in `<base>..HEAD` touch
 *   `packages/core/`.
 * - Allowed bypasses:
 *   1. Explicit environment flag `MIYOO_ALLOW_CORE_EDIT=1`.
 *   2. Upstream sync commits whose subject starts with `chore(upstream):` or
 *      `sync(upstream):`, or whose commit message contains
 *      `MiYoo-Allow-Core-Edit: true`.
 */

import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const UPSTREAM_SUBJECT_RE = /^(?:chore|sync)\(upstream\):/i;
const ALLOW_TRAILER_RE = /^MiYoo-Allow-Core-Edit:\s*true$/im;

function runGit(cwd, args) {
  return spawnSync('git', args, {cwd, encoding: 'utf8', stdio: 'pipe'});
}

function refExists(cwd, ref) {
  if (!ref || /^0+$/.test(ref)) return false;
  return runGit(cwd, ['cat-file', '-e', `${ref}^{commit}`]).status === 0;
}

function resolveBaseRef(cwd, env) {
  if (env.MIYOO_CORE_GUARD_BASE && refExists(cwd, env.MIYOO_CORE_GUARD_BASE)) {
    return env.MIYOO_CORE_GUARD_BASE;
  }
  if (env.GITHUB_BASE_REF) {
    const candidate = `origin/${env.GITHUB_BASE_REF}`;
    if (refExists(cwd, candidate)) {
      const mb = runGit(cwd, ['merge-base', 'HEAD', candidate]);
      if (mb.status === 0 && mb.stdout.trim()) return mb.stdout.trim();
    }
  }
  if (env.GITHUB_EVENT_BEFORE && refExists(cwd, env.GITHUB_EVENT_BEFORE)) {
    return env.GITHUB_EVENT_BEFORE;
  }
  if (
    env.GITHUB_ACTIONS === 'true' &&
    !env.GITHUB_BASE_REF &&
    refExists(cwd, 'HEAD^')
  ) {
    return 'HEAD^';
  }
  for (const candidate of ['origin/main', 'main']) {
    if (!refExists(cwd, candidate)) continue;
    const mb = runGit(cwd, ['merge-base', 'HEAD', candidate]);
    if (mb.status === 0 && mb.stdout.trim()) return mb.stdout.trim();
  }
  return null;
}

function isAllowedCommit(cwd, sha) {
  const show = runGit(cwd, ['show', '-s', '--format=%s%n%b', sha]);
  if (show.status !== 0) return false;
  const output = show.stdout;
  const firstLine = output.split(/\r?\n/, 1)[0] ?? '';
  return UPSTREAM_SUBJECT_RE.test(firstLine) || ALLOW_TRAILER_RE.test(output);
}

/**
 * Inspect `cwd` for disallowed changes under `packages/core/`.
 * Returns `{ok, bypassed, reason, violations, baseRef}`.
 */
export function checkCoreGuard({
  cwd = process.cwd(),
  env = process.env,
} = {}) {
  if (env.MIYOO_ALLOW_CORE_EDIT === '1') {
    return {
      ok: true,
      bypassed: true,
      reason: 'MIYOO_ALLOW_CORE_EDIT=1',
      violations: [],
      baseRef: null,
    };
  }

  const violations = [];

  // 1. Working tree changes (staged, unstaged, untracked non-ignored files).
  const status = runGit(cwd, [
    'status',
    '--porcelain=v1',
    '--untracked-files=normal',
    '--',
    'packages/core',
  ]);
  if (status.status !== 0) {
    return {
      ok: false,
      bypassed: false,
      reason: `git status failed: ${status.stderr.trim()}`,
      violations: [],
      baseRef: null,
    };
  }
  const dirtyLines = status.stdout
    .split(/\r?\n/)
    .map(line => line.trimEnd())
    .filter(Boolean);
  for (const line of dirtyLines) {
    violations.push(`working tree: ${line}`);
  }

  // 2. Committed changes in `<base>..HEAD` touching packages/core/.
  const baseRef = resolveBaseRef(cwd, env);
  if (baseRef) {
    const headResult = runGit(cwd, ['rev-parse', 'HEAD']);
    const headSha = headResult.status === 0 ? headResult.stdout.trim() : '';
    if (headSha && baseRef !== headSha) {
      const log = runGit(cwd, [
        'log',
        '--format=%H %s',
        `${baseRef}..HEAD`,
        '--',
        'packages/core',
      ]);
      if (log.status === 0) {
        const lines = log.stdout.split(/\r?\n/).filter(Boolean);
        for (const line of lines) {
          const spaceIdx = line.indexOf(' ');
          const sha = spaceIdx === -1 ? line : line.slice(0, spaceIdx);
          const subject = spaceIdx === -1 ? '' : line.slice(spaceIdx + 1);
          if (!isAllowedCommit(cwd, sha)) {
            violations.push(`commit ${sha.slice(0, 10)}: ${subject}`);
          }
        }
      }
    }
  }

  return {
    ok: violations.length === 0,
    bypassed: false,
    reason: violations.length === 0 ? 'clean' : 'packages/core modified',
    violations,
    baseRef,
  };
}

function main() {
  const result = checkCoreGuard();
  if (result.bypassed) {
    console.log(
      `⚠ MiYoo core guard bypassed (${result.reason}). Ensure any Core patch is intentional and recorded in UPSTREAM.md.`,
    );
    return;
  }
  if (!result.ok) {
    console.error('❌ Unauthorized packages/core/ modification detected:\n');
    for (const violation of result.violations) {
      console.error(`  ✗ ${violation}`);
    }
    console.error(
      '\nModify packages/miyoo-design/ instead of packages/core/. ' +
        'For intentional upstream syncs, use a `chore(upstream):` commit subject, ' +
        'add `MiYoo-Allow-Core-Edit: true`, or set MIYOO_ALLOW_CORE_EDIT=1.',
    );
    process.exit(1);
  }
  console.log(
    `✓ MiYoo core guard: OK (no unauthorized packages/core/ edits${result.baseRef ? ` since ${result.baseRef.slice(0, 10)}` : ''}).`,
  );
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  main();
}
