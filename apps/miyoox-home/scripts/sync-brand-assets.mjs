// Copyright (c) MiYoo.

/**
 * Incrementally mirrors the single-source brand runtime assets from
 * `apps/docsite/public/brand/` into `apps/miyoox-home/public/brand/`.
 *
 * Cross-platform pure Node.js (`node:fs`), zero external dependencies.
 * Copies only missing or modified (size/mtime) files and prunes stale files.
 */

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SOURCE_DIR = path.resolve(SCRIPT_DIR, '../../docsite/public/brand');
const TARGET_DIR = path.resolve(SCRIPT_DIR, '../public/brand');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, {recursive: true});
  }
}

function sameFileMetadata(srcStat, dstStat) {
  return (
    srcStat.size === dstStat.size &&
    Math.abs(srcStat.mtimeMs - dstStat.mtimeMs) < 2
  );
}

function syncDirectory(srcDir, dstDir, stats) {
  ensureDir(dstDir);

  const srcEntries = fs.readdirSync(srcDir, {withFileTypes: true});
  const srcNames = new Set(srcEntries.map(entry => entry.name));

  // Prune stale entries in target that no longer exist in source.
  for (const dstEntry of fs.readdirSync(dstDir, {withFileTypes: true})) {
    if (!srcNames.has(dstEntry.name)) {
      const stalePath = path.join(dstDir, dstEntry.name);
      fs.rmSync(stalePath, {recursive: true, force: true});
      stats.removed += 1;
    }
  }

  for (const entry of srcEntries) {
    if (entry.name === '.DS_Store') {
      continue;
    }

    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);

    if (entry.isDirectory()) {
      if (fs.existsSync(dstPath) && !fs.statSync(dstPath).isDirectory()) {
        fs.rmSync(dstPath, {force: true});
      }
      syncDirectory(srcPath, dstPath, stats);
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const srcStat = fs.statSync(srcPath);
    let needsCopy = true;
    if (fs.existsSync(dstPath)) {
      const dstStat = fs.statSync(dstPath);
      if (dstStat.isFile() && sameFileMetadata(srcStat, dstStat)) {
        needsCopy = false;
      } else if (dstStat.isDirectory()) {
        fs.rmSync(dstPath, {recursive: true, force: true});
      }
    }

    if (needsCopy) {
      fs.copyFileSync(srcPath, dstPath);
      fs.utimesSync(dstPath, srcStat.atime, srcStat.mtime);
      stats.copied += 1;
    } else {
      stats.unchanged += 1;
    }
  }
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(
      `[sync-brand-assets] Source directory missing: ${SOURCE_DIR}`,
    );
    process.exit(1);
  }

  const stats = {copied: 0, unchanged: 0, removed: 0};
  syncDirectory(SOURCE_DIR, TARGET_DIR, stats);
  console.log(
    `[sync-brand-assets] Ready (${stats.copied} copied, ${stats.unchanged} up-to-date, ${stats.removed} removed) -> ${path.relative(process.cwd(), TARGET_DIR)}`,
  );
}

main();
