// Copyright (c) MiYoo.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {afterAll, describe, expect, it} from 'vitest';

import {checkMiyooxHomeNoUndeclaredGreenBadge} from './check-miyoo-brand-truth.mjs';

const tempDirs = [];

afterAll(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

function makeFixture(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'miyoo-green-badge-'));
  tempDirs.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), {recursive: true});
    fs.writeFileSync(abs, content, 'utf8');
  }
  return dir;
}

describe('checkMiyooxHomeNoUndeclaredGreenBadge', () => {
  it('passes for neutral monochrome badges and non-badge styles', () => {
    const dir = makeFixture({
      'apps/miyoox-home/src/components/Demo.tsx': [
        'export function Demo() {',
        '  return <Badge variant="neutral">Beta</Badge>;',
        '}',
      ].join('\n'),
      'apps/miyoox-home/src/styles/demo.css': [
        '.status-badge { color: #141318; background: #e8e7ec; }',
        '.hero-accent-panel { background: #22c55e; }',
      ].join('\n'),
    });

    const result = checkMiyooxHomeNoUndeclaredGreenBadge({repoRoot: dir});
    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
  });

  it('blocks JSX <Badge variant="green|success|soft-success">', () => {
    const dir = makeFixture({
      'apps/miyoox-home/src/components/Bad.tsx': [
        'export function Bad() {',
        '  return (',
        '    <>',
        '      <Badge variant="green">A</Badge>',
        '      <Badge variant="success">B</Badge>',
        "      <Badge variant={'soft-success'}>C</Badge>",
        '      <Badge',
        '        variant="success"',
        '      >D</Badge>',
        '    </>',
        '  );',
        '}',
      ].join('\n'),
    });

    const result = checkMiyooxHomeNoUndeclaredGreenBadge({repoRoot: dir});
    expect(result.ok).toBe(false);
    expect(result.violations.length).toBe(4);
    expect(result.violations[0]).toContain(
      'apps/miyoox-home/src/components/Bad.tsx',
    );
  });

  it('blocks CSS badge/pill/status-dot/live-dot rules with green tokens or colors', () => {
    const dir = makeFixture({
      'apps/miyoox-home/src/styles/bad.css': [
        '.my-badge { background: var(--color-success-bg); }',
        '.status-pill { color: #22c55e; }',
        '.live-dot { background-color: rgb(34, 197, 94); }',
        '.status-dot { background: #388360; }',
        '.ok-badge { border-color: var(--color-brand-green); }',
      ].join('\n'),
    });

    const result = checkMiyooxHomeNoUndeclaredGreenBadge({repoRoot: dir});
    expect(result.ok).toBe(false);
    expect(result.violations.length).toBe(5);
    expect(result.violations[0]).toContain('apps/miyoox-home/src/styles/bad.css');
  });

  it('blocks JSX inline green style on badge/pill elements', () => {
    const dir = makeFixture({
      'apps/miyoox-home/src/components/InlineBad.tsx': [
        'export function InlineBad() {',
        '  return <span className="status-pill" style={{background: "#10b981"}}>Live</span>;',
        '}',
      ].join('\n'),
    });

    const result = checkMiyooxHomeNoUndeclaredGreenBadge({repoRoot: dir});
    expect(result.ok).toBe(false);
    expect(result.violations.length).toBeGreaterThanOrEqual(1);
    expect(result.violations[0]).toContain(
      'apps/miyoox-home/src/components/InlineBad.tsx',
    );
  });

  it('skips generated theme files and comments', () => {
    const dir = makeFixture({
      'apps/miyoox-home/src/themes/portalTheme.css':
        '.badge { background: #22c55e; }\n',
      'apps/miyoox-home/src/themes/portal.js':
        'export const x = `<Badge variant="green">x</Badge>`;\n',
      'apps/miyoox-home/src/themes/portal.d.ts':
        '// <Badge variant="success">x</Badge>\n',
      'apps/miyoox-home/src/components/Commented.tsx': [
        '// <Badge variant="green">ignored</Badge>',
        '/* <Badge variant="success">ignored</Badge> */',
        'export const ok = true;',
      ].join('\n'),
    });

    const result = checkMiyooxHomeNoUndeclaredGreenBadge({repoRoot: dir});
    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
  });
});
