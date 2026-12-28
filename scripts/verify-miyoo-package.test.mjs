// Copyright (c) MiYoo.

import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterAll, describe, expect, it} from 'vitest';

import {
  checkPeerAlignment,
  findMissingTypesConditions,
  findRawSourceExports,
  readWorkspaceVersions,
  validateDesignTruth,
  validateUnitlessLeadingTokens,
  verifyTarball,
} from './verify-miyoo-package.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tempDirs = [];

afterAll(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

function makeTempDir(prefix = 'miyoo-pkg-test-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

describe('findRawSourceExports', () => {
  it('blocks .tsx and non-declaration .ts paths in exports', () => {
    expect(
      findRawSourceExports({
        './templates/miyoo-provider': './templates/miyoo-provider.tsx',
        './raw': {import: './src/index.ts'},
      }),
    ).toEqual([
      'exports["./templates/miyoo-provider"] → ./templates/miyoo-provider.tsx (raw source extension is forbidden in public exports)',
      'exports["./raw"].import → ./src/index.ts (raw source extension is forbidden in public exports)',
    ]);
  });

  it('allows compiled .js, .css, .json, and .d.ts paths', () => {
    expect(
      findRawSourceExports({
        '.': {types: './dist/index.d.ts', import: './dist/index.js'},
        './MiYooProvider': {
          types: './dist/MiYooProvider.d.ts',
          import: './dist/MiYooProvider.js',
        },
        './theme.css': {
          types: './themes/miyoo/miyoo.css.d.ts',
          default: './themes/miyoo/miyoo.css',
        },
        './design-truth.json': './design-truth.json',
      }),
    ).toEqual([]);
  });
});

describe('findMissingTypesConditions', () => {
  it('flags code/CSS exports missing a .d.ts types condition', () => {
    expect(
      findMissingTypesConditions({
        './a': './dist/a.js',
        './b': {import: './dist/b.js'},
        './design-truth.json': './design-truth.json',
      }),
    ).toEqual([
      'exports["./a"] → ./dist/a.js (missing "types" condition)',
      'exports["./b"] (missing .d.ts "types" condition)',
    ]);
  });
});

describe('checkPeerAlignment', () => {
  const versions = new Map([
    ['@astryxdesign/core', '0.7.28'],
    ['@astryxdesign/theme-neutral', '0.7.28'],
    ['@astryxdesign/cli', '0.7.28'],
  ]);

  it('accepts exact required peers and exact or >= optional cli peer', () => {
    expect(
      checkPeerAlignment(
        {
          peerDependencies: {
            '@astryxdesign/core': '0.7.28',
            '@astryxdesign/theme-neutral': '0.7.28',
            '@astryxdesign/cli': '>=0.7.28',
            react: '>=19.0.0 <20',
          },
          peerDependenciesMeta: {'@astryxdesign/cli': {optional: true}},
        },
        versions,
      ),
    ).toEqual([]);
  });

  it('rejects ranges or mismatched versions on required peers and stale cli ranges', () => {
    const errors = checkPeerAlignment(
      {
        peerDependencies: {
          '@astryxdesign/core': '^0.7.28',
          '@astryxdesign/theme-neutral': '0.7.11',
          '@astryxdesign/cli': '>=0.7.11',
        },
        peerDependenciesMeta: {'@astryxdesign/cli': {optional: true}},
      },
      versions,
    );
    expect(errors).toEqual([
      'peerDependencies.@astryxdesign/core is "^0.7.28"; expected exact workspace version "0.7.28"',
      'peerDependencies.@astryxdesign/theme-neutral is "0.7.11"; expected exact workspace version "0.7.28"',
      'peerDependencies.@astryxdesign/cli is ">=0.7.11"; expected "0.7.28" or ">=0.7.28" to match workspace',
    ]);
  });
});

describe('validateDesignTruth', () => {
  const baseManifest = {
    files: ['design-truth.json'],
    exports: {'./design-truth.json': './design-truth.json'},
  };

  it('fails when design-truth.json is missing or invalid JSON', () => {
    const dir = makeTempDir();
    expect(
      validateDesignTruth(dir, baseManifest, {checkRepoAssets: false}),
    ).toEqual(['design-truth.json is missing from the unpacked tarball']);

    fs.writeFileSync(path.join(dir, 'design-truth.json'), '{bad json');
    expect(
      validateDesignTruth(dir, baseManifest, {checkRepoAssets: false})[0],
    ).toContain('not valid JSON');
  });

  it('rejects missing files/exports wiring, local absolute paths, and sha256 mismatches', () => {
    const dir = makeTempDir();
    const repoDir = makeTempDir('miyoo-repo-');
    fs.mkdirSync(path.join(repoDir, 'apps/docsite/public'), {recursive: true});
    fs.writeFileSync(path.join(repoDir, 'apps/docsite/public/favicon.ico'), 'real');
    fs.writeFileSync(
      path.join(dir, 'design-truth.json'),
      JSON.stringify({
        version: 1,
        owner: 'Mori UED',
        repository: '/Users/someone/miyoo-design',
        distribution: '@zhoujieh/miyoo-design',
        brandAssets: {
          'favicon.ico': {
            path: 'apps/docsite/public/favicon.ico',
            sha256: '0'.repeat(64),
          },
        },
        defaultThemes: {},
        bannedAssetPatterns: ['*.v0.svg'],
      }),
    );
    const errors = validateDesignTruth(
      dir,
      {files: [], exports: {}},
      {repoRoot: repoDir, checkRepoAssets: true},
    );
    expect(errors).toEqual(
      expect.arrayContaining([
        'package.json "files" must include "design-truth.json"',
        'package.json "exports" must explicitly export "./design-truth.json" → "./design-truth.json"',
        'design-truth.json must not contain local absolute paths',
        expect.stringContaining('brandAssets["favicon.ico"].sha256 mismatch'),
      ]),
    );
  });

  it('validates the real repository design-truth.json (including all 12 sha256 digests) and manifest', () => {
    const pkgDir = path.join(ROOT, 'packages', 'miyoo-design');
    const manifest = JSON.parse(
      fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'),
    );
    expect(findRawSourceExports(manifest.exports)).toEqual([]);
    expect(findMissingTypesConditions(manifest.exports)).toEqual([]);
    expect(checkPeerAlignment(manifest, readWorkspaceVersions(ROOT))).toEqual(
      [],
    );
    expect(
      validateDesignTruth(pkgDir, manifest, {
        repoRoot: ROOT,
        checkRepoAssets: true,
      }),
    ).toEqual([]);
  });
});

describe('validateUnitlessLeadingTokens', () => {
  it('accepts unitless numbers and var(--text-*-leading) references', () => {
    const dir = makeTempDir('miyoo-leading-ok-');
    fs.writeFileSync(
      path.join(dir, 'theme.css'),
      `
        /* --text-ignored-leading: 20px; */
        :root {
          --text-body-leading: 1.5385;
          --text-micro-leading: 1.4;
          --text-label-leading: var(--text-field-label-leading);
          --text-int-leading: 2;
        }
      `,
    );
    expect(validateUnitlessLeadingTokens(dir, ['theme.css'])).toEqual([]);
  });

  it('rejects leading tokens with px, rem, em, or % units', () => {
    const dir = makeTempDir('miyoo-leading-bad-');
    fs.writeFileSync(
      path.join(dir, 'theme.css'),
      `
        :root {
          --text-body-leading: 20px;
          --text-caption-leading: 1.25rem;
          --text-micro-leading: 1.4em;
          --text-mono-sm-leading: 120%;
        }
      `,
    );
    const errors = validateUnitlessLeadingTokens(dir, ['theme.css']);
    expect(errors).toEqual([
      'theme.css: --text-body-leading has invalid value "20px" (must be a unitless number or var(--text-*-leading))',
      'theme.css: --text-caption-leading has invalid value "1.25rem" (must be a unitless number or var(--text-*-leading))',
      'theme.css: --text-micro-leading has invalid value "1.4em" (must be a unitless number or var(--text-*-leading))',
      'theme.css: --text-mono-sm-leading has invalid value "120%" (must be a unitless number or var(--text-*-leading))',
    ]);
  });

  it('reports missing target CSS files', () => {
    const dir = makeTempDir('miyoo-leading-missing-');
    expect(
      validateUnitlessLeadingTokens(dir, ['themes/canvas/canvas.css']),
    ).toEqual(['themes/canvas/canvas.css is missing from the unpacked tarball']);
  });
});

describe('verifyTarball cleanup on failure', () => {
  it('cleans up its temporary unpack directory even when verification fails', () => {
    const stageDir = makeTempDir('miyoo-tar-stage-');
    const pkgDir = path.join(stageDir, 'package');
    fs.mkdirSync(pkgDir, {recursive: true});
    fs.writeFileSync(
      path.join(pkgDir, 'package.json'),
      JSON.stringify({
        name: '@zhoujieh/miyoo-design',
        exports: {'./bad': './src/bad.tsx'},
      }),
    );
    const tgzPath = path.join(stageDir, 'broken.tgz');
    execFileSync('tar', ['-czf', tgzPath, '-C', stageDir, 'package']);

    const tempParent = makeTempDir('miyoo-verify-parent-');
    const result = verifyTarball({
      tgzPath,
      repoRoot: ROOT,
      tempParent,
      checkRepoAssets: false,
    });

    expect(result.ok).toBe(false);
    expect(result.errors.some(e => e.includes('.tsx'))).toBe(true);
    expect(fs.readdirSync(tempParent)).toEqual([]);
  });
});
