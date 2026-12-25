// Copyright (c) MiYoo.

import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {afterAll, describe, expect, it} from 'vitest';

import {checkCoreGuard} from './check-miyoo-core-guard.mjs';

const tempRepos = [];

afterAll(() => {
  for (const dir of tempRepos) {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

function git(cwd, args) {
  return execFileSync('git', args, {cwd, encoding: 'utf8', stdio: 'pipe'}).trim();
}

function initRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'miyoo-core-guard-'));
  tempRepos.push(dir);
  git(dir, ['init', '-b', 'main']);
  git(dir, ['config', 'user.email', 'test@example.com']);
  git(dir, ['config', 'user.name', 'Test']);
  fs.mkdirSync(path.join(dir, 'packages/core/src'), {recursive: true});
  fs.mkdirSync(path.join(dir, 'packages/miyoo-design/src'), {recursive: true});
  fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 1;\n');
  fs.writeFileSync(path.join(dir, 'packages/miyoo-design/src/index.ts'), 'export const b = 1;\n');
  git(dir, ['add', '.']);
  git(dir, ['commit', '-m', 'chore: initial commit']);
  return dir;
}

describe('checkCoreGuard', () => {
  it('passes on a clean branch without packages/core edits', () => {
    const dir = initRepo();
    git(dir, ['checkout', '-b', 'feat/miyoo-only']);
    fs.writeFileSync(path.join(dir, 'packages/miyoo-design/src/index.ts'), 'export const b = 2;\n');
    git(dir, ['add', '.']);
    git(dir, ['commit', '-m', 'feat(miyoo): update extension']);

    const result = checkCoreGuard({cwd: dir, env: {}});
    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
  });

  it('blocks uncommitted edits and untracked files in packages/core', () => {
    const dir = initRepo();
    fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 2;\n');
    fs.writeFileSync(path.join(dir, 'packages/core/src/new.ts'), 'export const c = 3;\n');

    const result = checkCoreGuard({cwd: dir, env: {}});
    expect(result.ok).toBe(false);
    expect(result.violations).toHaveLength(2);
    expect(result.violations[0]).toContain('working tree:');
  });

  it('blocks regular commits touching packages/core relative to main', () => {
    const dir = initRepo();
    git(dir, ['checkout', '-b', 'fix/sneaky-core']);
    fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 9;\n');
    git(dir, ['add', '.']);
    git(dir, ['commit', '-m', 'fix: tweak core directly']);

    const result = checkCoreGuard({cwd: dir, env: {}});
    expect(result.ok).toBe(false);
    expect(result.violations).toHaveLength(1);
    expect(result.violations[0]).toContain('fix: tweak core directly');
  });

  it('blocks commits touching packages/core on main via GITHUB_EVENT_BEFORE', () => {
    const dir = initRepo();
    const beforeSha = git(dir, ['rev-parse', 'HEAD']);
    fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 42;\n');
    git(dir, ['add', '.']);
    git(dir, ['commit', '-m', 'fix: pushed straight to main']);

    const result = checkCoreGuard({
      cwd: dir,
      env: {GITHUB_ACTIONS: 'true', GITHUB_EVENT_BEFORE: beforeSha},
    });
    expect(result.ok).toBe(false);
    expect(result.baseRef).toBe(beforeSha);
    expect(result.violations[0]).toContain('fix: pushed straight to main');
  });

  it('falls back to HEAD^ when GITHUB_ACTIONS=true and GITHUB_EVENT_BEFORE is missing or zero', () => {
    const dir = initRepo();
    fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 77;\n');
    git(dir, ['add', '.']);
    git(dir, ['commit', '-m', 'fix: missing before sha on main']);

    const result = checkCoreGuard({
      cwd: dir,
      env: {GITHUB_ACTIONS: 'true', GITHUB_EVENT_BEFORE: '0'.repeat(40)},
    });
    expect(result.ok).toBe(false);
    expect(result.baseRef).toBe('HEAD^');
    expect(result.violations[0]).toContain('fix: missing before sha on main');
  });

  it('allows upstream sync commits and MiYoo-Allow-Core-Edit trailer commits', () => {
    const dir = initRepo();
    git(dir, ['checkout', '-b', 'upstream/astryx-v0.7.29']);
    fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 29;\n');
    git(dir, ['add', '.']);
    git(dir, ['commit', '-m', 'chore(upstream): upgrade Astryx baseline']);

    expect(checkCoreGuard({cwd: dir, env: {}}).ok).toBe(true);

    fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 30;\n');
    git(dir, ['add', '.']);
    git(dir, [
      'commit',
      '-m',
      'fix(core): documented patch',
      '-m',
      'MiYoo-Allow-Core-Edit: true',
    ]);

    expect(checkCoreGuard({cwd: dir, env: {}}).ok).toBe(true);
  });

  it('allows bypassing explicitly via MIYOO_ALLOW_CORE_EDIT=1', () => {
    const dir = initRepo();
    fs.writeFileSync(path.join(dir, 'packages/core/src/index.ts'), 'export const a = 99;\n');

    const result = checkCoreGuard({
      cwd: dir,
      env: {MIYOO_ALLOW_CORE_EDIT: '1'},
    });
    expect(result.ok).toBe(true);
    expect(result.bypassed).toBe(true);
  });
});
