// Copyright (c) Meta Platforms, Inc. and affiliates.

import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';

const docsiteDir = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const repoRoot = resolve(docsiteDir, '../..');

interface PackageManifest {
  name?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

function readJson(filePath: string): PackageManifest {
  return JSON.parse(readFileSync(filePath, 'utf8')) as PackageManifest;
}

function collectWorkspacePackageNames(): Map<string, string> {
  const names = new Map<string, string>();
  const parents = ['packages', 'packages/themes'];
  for (const parent of parents) {
    const parentDir = join(repoRoot, parent);
    if (!existsSync(parentDir)) {
      continue;
    }
    for (const entry of readdirSync(parentDir, {withFileTypes: true})) {
      if (!entry.isDirectory()) {
        continue;
      }
      const pkgJson = join(parentDir, entry.name, 'package.json');
      if (!existsSync(pkgJson)) {
        continue;
      }
      const manifest = readJson(pkgJson);
      if (manifest.name && manifest.version) {
        names.set(manifest.name, manifest.version);
      }
    }
  }
  return names;
}

describe('docsite workspace dependency lock', () => {
  it('declares all in-repo @astryxdesign/* and @zhoujieh/miyoo-design deps as workspace:*', () => {
    const workspacePackages = collectWorkspacePackageNames();
    const docsiteManifest = readJson(join(docsiteDir, 'package.json'));
    const sections = [
      'dependencies',
      'devDependencies',
      'optionalDependencies',
    ] as const;

    const offenders: string[] = [];
    for (const section of sections) {
      const deps = docsiteManifest[section] ?? {};
      for (const [name, spec] of Object.entries(deps)) {
        const isTargetScope =
          name.startsWith('@astryxdesign/') ||
          name === '@zhoujieh/miyoo-design';
        if (!isTargetScope) {
          continue;
        }
        if (!workspacePackages.has(name)) {
          continue;
        }
        if (spec !== 'workspace:*') {
          offenders.push(
            `${section}.${name} = "${spec}" (expected "workspace:*")`,
          );
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('resolves @astryxdesign/core and @zhoujieh/miyoo-design to local workspace versions', () => {
    const coreWorkspaceManifest = readJson(
      join(repoRoot, 'packages/core/package.json'),
    );
    const coreResolvedManifest = readJson(
      join(docsiteDir, 'node_modules/@astryxdesign/core/package.json'),
    );
    expect(coreResolvedManifest.version).toBe(coreWorkspaceManifest.version);

    const miyooWorkspaceManifest = readJson(
      join(repoRoot, 'packages/miyoo-design/package.json'),
    );
    const miyooResolvedManifest = readJson(
      join(docsiteDir, 'node_modules/@zhoujieh/miyoo-design/package.json'),
    );
    expect(miyooResolvedManifest.version).toBe(miyooWorkspaceManifest.version);
  });
});
