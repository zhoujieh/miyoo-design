// Copyright (c) MiYoo.

import {parseChangelogMarkdown, type ChangelogEntry} from './changelog.js';

export interface SiteChangelogViewProps {
  /** Pre-parsed changelog entries. */
  entries?: ChangelogEntry[];
  /** Raw `CHANGELOG.md` markdown string (parsed when `entries` is omitted). */
  markdown?: string;
  /** Maximum number of releases to display. */
  maxEntries?: number;
  /** Empty state text when no entries are found. */
  emptyText?: string;
  className?: string;
}

/**
 * Timeline view rendering standard Keep-a-Changelog entries.
 */
export function SiteChangelogView({
  entries,
  markdown,
  maxEntries,
  emptyText = '暂无更新记录',
  className,
}: SiteChangelogViewProps) {
  const parsed = entries ?? (markdown ? parseChangelogMarkdown(markdown) : []);
  const visible =
    maxEntries !== undefined ? parsed.slice(0, maxEntries) : parsed;

  if (visible.length === 0) {
    return (
      <div
        className={`miyoo-site-changelog${className ? ` ${className}` : ''}`}
        data-empty="true">
        <p style={{margin: 0, color: 'var(--miyoo-site-ink-muted)'}}>
          {emptyText}
        </p>
      </div>
    );
  }

  return (
    <div className={`miyoo-site-changelog${className ? ` ${className}` : ''}`}>
      {visible.map(entry => (
        <article
          key={`${entry.version}-${entry.date ?? 'undated'}`}
          className="miyoo-site-changelog-entry">
          <div className="miyoo-site-changelog-meta">
            <h3 className="miyoo-site-changelog-version">v{entry.version}</h3>
            {entry.date ? (
              <time className="miyoo-site-changelog-date" dateTime={entry.date}>
                {entry.date}
              </time>
            ) : null}
          </div>

          <div className="miyoo-site-changelog-body">
            {entry.sections.map(section => (
              <div key={section.title}>
                <h4 className="miyoo-site-changelog-section-title">
                  {section.title}
                </h4>
                <ul className="miyoo-site-changelog-list">
                  {section.items.map((item, idx) => (
                    <li key={`${section.title}-${idx}`}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
