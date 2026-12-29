// Copyright (c) MiYoo.

import {createHash} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {afterAll, describe, expect, it} from 'vitest';
import {checkBrandTruth} from '../../bin/check-brand-truth.mjs';

const tempDirs = [];

afterAll(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

function makeFixture(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'miyoo-brand-cli-'));
  tempDirs.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), {recursive: true});
    fs.writeFileSync(abs, content, 'utf8');
  }
  return dir;
}

describe('miyoo-brand-check cross-repo CLI', () => {
  it('passes on a clean compliant fixture', () => {
    const svg = '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>';
    const sha = createHash('sha256').update(svg).digest('hex');
    const dir = makeFixture({
      'truth.json': JSON.stringify({
        bannedAssetPatterns: ['*.v0.svg'],
        brandAssets: {'miyoo-mark.svg': {path: 'public/miyoo-mark.svg', sha256: sha}},
        brandColors: {allowedIrisHexes: ['#764FD1', '#B091E2', '#522E9E']},
      }),
      'public/miyoo-mark.svg': svg,
      'src/app.css': '.brand { --accent-iris: #764FD1; }\n',
      'src/App.tsx': 'export const title = "全线官网设计规范";\n'.replace('。', ''),
    });

    const result = checkBrandTruth({
      targetDir: dir,
      truthPath: path.join(dir, 'truth.json'),
      verifyHashes: true,
    });
    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
  });

  it('reverse-intercepts all 5 deliberate rule violations', () => {
    const dir = makeFixture({
      'truth.json': JSON.stringify({
        bannedAssetPatterns: ['*.v0.svg'],
        brandAssets: {
          'miyoo-mark.svg': {
            path: 'public/miyoo-mark.svg',
            sha256: '0'.repeat(64),
          },
        },
        brandColors: {allowedIrisHexes: ['#764FD1', '#B091E2', '#522E9E']},
      }),
      // 1. Banned legacy asset + hash mismatch
      'public/legacy.v0.svg': '<svg/>',
      'public/miyoo-mark.svg': '<svg id="tampered"/>',
      // 2. Brand color drift (off-spec purple)
      'src/theme.css': '.x { --brand-iris: #8844ff; }\n.status-badge { background: #22c55e; }\n',
      // 3. Double-accent asset + id="accent-acute"
      'public/lockup-en-horizontal-accented-plum.svg': '<svg/>',
      'public/miyoo-lockup-en.svg': '<svg><path id="accent-acute" d="M0 0"/></svg>',
      // 4. Trailing Chinese period + 5. Undeclared green JSX Badge
      'src/Copy.tsx': [
        'export const label = "欢迎访问米由官网。";',
        'export const pill = <Badge variant="success">在线</Badge>;',
      ].join('\n'),
    });

    const result = checkBrandTruth({
      targetDir: dir,
      truthPath: path.join(dir, 'truth.json'),
      verifyHashes: true,
    });

    expect(result.ok).toBe(false);
    const joined = result.violations.join('\n');
    expect(joined).toContain('BANNED_ASSET');
    expect(joined).toContain('HASH_MISMATCH');
    expect(joined).toContain('BRAND_COLOR_DRIFT');
    expect(joined).toContain('DOUBLE_ACCENT_ASSET');
    expect(joined).toContain('DOUBLE_ACCENT_LOCKUP');
    expect(joined).toContain('TRAILING_CN_PERIOD');
    expect(joined).toContain('UNDECLARED_GREEN_BADGE_CSS');
    expect(joined).toContain('UNDECLARED_GREEN_BADGE_JSX');
  });
});
