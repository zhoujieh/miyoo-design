// Copyright (c) MiYoo.

export interface ChangelogSection {
  title: string;
  items: string[];
}

export interface ChangelogEntry {
  version: string;
  date?: string;
  sections: ChangelogSection[];
}

/**
 * Parse a Keep-a-Changelog style `CHANGELOG.md` into structured entries.
 * Supports headers like `## [0.3.2] - 2026-12-28` or `## 0.3.2`.
 */
export function parseChangelogMarkdown(markdown: string): ChangelogEntry[] {
  const lines = markdown.split(/\r?\n/);
  const entries: ChangelogEntry[] = [];
  let currentEntry: ChangelogEntry | null = null;
  let currentSection: ChangelogSection | null = null;

  const entryRe =
    /^##\s+\[?([^\]\s]+)\]?(?:\s*[-–—]\s*(\d{4}-\d{2}-\d{2}))?\s*$/;
  const sectionRe = /^###\s+(.+?)\s*$/;
  const bulletRe = /^[-*]\s+(.+)$/;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    const entryMatch = line.match(entryRe);
    if (entryMatch) {
      currentEntry = {
        version: entryMatch[1].replace(/^v/i, ''),
        ...(entryMatch[2] ? {date: entryMatch[2]} : {}),
        sections: [],
      };
      entries.push(currentEntry);
      currentSection = null;
      continue;
    }

    if (!currentEntry) {
      continue;
    }

    const sectionMatch = line.match(sectionRe);
    if (sectionMatch) {
      currentSection = {title: sectionMatch[1], items: []};
      currentEntry.sections.push(currentSection);
      continue;
    }

    const bulletMatch = line.match(bulletRe);
    if (bulletMatch) {
      if (!currentSection) {
        currentSection = {title: '更新', items: []};
        currentEntry.sections.push(currentSection);
      }
      currentSection.items.push(bulletMatch[1].trim());
    }
  }

  return entries;
}

export interface CheckSiteChangelogSyncOptions {
  /** Version string from root `package.json`. */
  pkgVersion: string;
  /** Raw `CHANGELOG.md` markdown content. */
  changelogMarkdown: string;
  /** Optional version string displayed on the website. */
  siteVersion?: string;
}

export interface CheckSiteChangelogSyncResult {
  ok: boolean;
  latestChangelogVersion: string | null;
  errors: string[];
}

function normalizeVersion(v: string): string {
  return v.trim().replace(/^v/i, '');
}

/**
 * Pure check ensuring root `package.json` version, top `CHANGELOG.md` entry,
 * and optional website displayed version stay in strict sync.
 */
export function checkSiteChangelogSync({
  pkgVersion,
  changelogMarkdown,
  siteVersion,
}: CheckSiteChangelogSyncOptions): CheckSiteChangelogSyncResult {
  const errors: string[] = [];
  const entries = parseChangelogMarkdown(changelogMarkdown).filter(
    e => e.version.toLowerCase() !== 'unreleased',
  );
  const latest = entries[0]?.version ?? null;
  const normPkg = normalizeVersion(pkgVersion);

  if (!latest) {
    errors.push('CHANGELOG.md 中未解析到任何正式版本条目');
  } else if (normalizeVersion(latest) !== normPkg) {
    errors.push(
      `CHANGELOG.md 最新版本 (${latest}) 与 package.json (${normPkg}) 不一致`,
    );
  }

  if (siteVersion !== undefined && normalizeVersion(siteVersion) !== normPkg) {
    errors.push(
      `站点展示版本 (${normalizeVersion(siteVersion)}) 与 package.json (${normPkg}) 不一致`,
    );
  }

  return {
    ok: errors.length === 0,
    latestChangelogVersion: latest,
    errors,
  };
}
