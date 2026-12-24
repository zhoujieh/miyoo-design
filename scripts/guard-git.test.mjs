// Copyright (c) MiYoo.

import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterAll, describe, expect, it} from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOOK = path.join(ROOT, '.claude', 'hooks', 'guard-git.sh');
const tempRepos = [];

afterAll(() => {
  for (const dir of tempRepos) {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

function initRepo(branch = 'main') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'miyoo-guard-git-'));
  tempRepos.push(dir);
  execFileSync('git', ['init', '-b', branch], {cwd: dir, stdio: 'pipe'});
  execFileSync('git', ['config', 'user.email', 'test@example.com'], {cwd: dir, stdio: 'pipe'});
  execFileSync('git', ['config', 'user.name', 'Test'], {cwd: dir, stdio: 'pipe'});
  fs.writeFileSync(path.join(dir, 'README.md'), 'hi\n');
  execFileSync('git', ['add', '.'], {cwd: dir, stdio: 'pipe'});
  execFileSync('git', ['commit', '-m', 'init'], {cwd: dir, stdio: 'pipe'});
  return dir;
}

function runHook(command, cwd = ROOT) {
  const res = spawnSync(HOOK, [], {
    cwd,
    input: JSON.stringify({tool_input: {command}}),
    encoding: 'utf8',
    stdio: 'pipe',
  });
  const stdout = res.stdout.trim();
  const decision = stdout ? JSON.parse(stdout) : null;
  return {status: res.status, decision, stderr: res.stderr};
}

describe('.claude/hooks/guard-git.sh', () => {
  it('denies force push, explicit main push, and Closes/Fixes/Resolves #n with Hook JSON', () => {
    for (const cmd of [
      'git push origin main',
      'git push origin HEAD:refs/heads/main',
      'git push --force origin feat/x',
      'git push -uf origin feat/x',
      "git commit -m 'fix: done (Closes #12)'",
      "git commit -m 'fix: wip (fixes #3)'",
      "git commit -m 'feat: wip (Resolves #99)'",
    ]) {
      const {status, decision} = runHook(cmd);
      expect(status, cmd).toBe(0);
      expect(decision?.hookSpecificOutput?.hookEventName, cmd).toBe('PreToolUse');
      expect(decision?.hookSpecificOutput?.permissionDecision, cmd).toBe('deny');
    }
  });

  it('denies bare git push when current branch is main (cwd and -C)', () => {
    const mainRepo = initRepo('main');
    for (const cmd of ['git push', 'git push -u', 'git push origin']) {
      const {status, decision} = runHook(cmd, mainRepo);
      expect(status, cmd).toBe(0);
      expect(decision?.hookSpecificOutput?.permissionDecision, cmd).toBe('deny');
    }
    const viaFlag = runHook(`git -C ${mainRepo} push`, os.tmpdir());
    expect(viaFlag.status).toBe(0);
    expect(viaFlag.decision?.hookSpecificOutput?.permissionDecision).toBe('deny');
  });

  it('allows bare push on feature branch, explicit feature push, and Refs #n commits', () => {
    const featRepo = initRepo('feat/gates');
    for (const cmd of [
      'git push',
      'git push origin feat/gates',
      'git push origin feat/gates && echo main',
      "git commit -m 'chore(gates): check (Refs #12)'",
    ]) {
      const {status, decision} = runHook(cmd, featRepo);
      expect(status, cmd).toBe(0);
      expect(decision, cmd).toBeNull();
    }
  });
});
