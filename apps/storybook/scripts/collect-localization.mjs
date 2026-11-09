// Copyright (c) MiYoo.

/** Inventory actual CSF/docgen metadata from a built, locally served Storybook. */
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {chromium} from 'playwright';
import docsProseSelectors from '../.storybook/docs-prose-selectors.json' with {type: 'json'};

const origin = process.argv[2] ?? 'http://127.0.0.1:6006';
const output = resolve(
  process.argv[3] ?? 'artifacts/i18n/batch-7/storybook-content.json',
);
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE_PATH
    ? {executablePath: process.env.CHROMIUM_EXECUTABLE_PATH}
    : {}),
  args: process.env.CI ? ['--no-sandbox'] : [],
});
try {
  const context = await browser.newContext();
  await context.addInitScript(() =>
    localStorage.setItem('miyoo-docsite-locale', 'en'),
  );
  const page = await context.newPage();
  await page.goto(
    new URL(
      '/iframe.html?id=core-button--primary&viewMode=story&globals=siteLocale:en',
      origin,
    ).href,
  );
  await page.waitForFunction(() => window.__STORYBOOK_PREVIEW__?.storyStore);
  const inventory = await page.evaluate(async () => {
    const files =
      await window.__STORYBOOK_PREVIEW__.storyStore.loadAllCSFFiles();
    const rows = [];
    const emit = (source, path, field, id = null) => {
      if (typeof source === 'string' && source.trim())
        rows.push({source, path, field, id});
    };
    for (const [filePath, file] of Object.entries(files)) {
      const path = 'apps/storybook/' + filePath.replace(/^\.\//, '');
      const component = file.meta.component;
      const info = component?.__docgenInfo ?? component?.render?.__docgenInfo;
      if (info) {
        emit(info.description, path, 'component docgen description');
        for (const [name, prop] of Object.entries(info.props ?? {}))
          emit(prop.description, path, 'docgen property ' + name);
      }
      const descriptions = (parameters, id) => {
        emit(
          parameters?.docs?.description?.component,
          path,
          'component description',
          id,
        );
        emit(
          parameters?.docs?.description?.story,
          path,
          'story description',
          id,
        );
      };
      descriptions(file.meta.parameters);
      for (const [id, story] of Object.entries(file.stories)) {
        emit(story.name, path, 'derived story name', id);
        descriptions(story.parameters, id);
        for (const [name, arg] of Object.entries(story.argTypes ?? {}))
          emit(arg.description, path, 'argument description ' + name, id);
      }
    }
    return {fileCount: Object.keys(files).length, rows};
  });
  const index = await (
    await page.request.get(new URL('/index.json', origin).href)
  ).json();
  const entries = Object.values(index.entries);
  inventory.storyIndex = entries.filter(entry => entry.type === 'story');
  inventory.renderedRows = entries
    .filter(entry => entry.type === 'story')
    .map(entry => ({
      source: entry.name,
      path: 'apps/storybook/' + entry.importPath.replace(/^\.\//, ''),
      field: 'derived story name',
      id: entry.id,
    }));
  const docs = entries.filter(entry => entry.type === 'docs');
  inventory.renderedDocs = {total: docs.length, completed: 0, errors: []};
  let next = 0;
  await Promise.all(
    Array.from({length: 4}, async () => {
      const docPage = await context.newPage();
      try {
        while (next < docs.length) {
          const entry = docs[next++];
          try {
            await docPage.goto(
              new URL(
                '/iframe.html?id=' +
                  encodeURIComponent(entry.id) +
                  '&viewMode=docs&globals=siteLocale:en',
                origin,
              ).href,
            );
            await docPage.locator('.sbdocs-content > h1').waitFor();
            const fragments = await docPage.evaluate(selector => {
              const strings = [];
              const walk = node => {
                if (node.nodeType === Node.TEXT_NODE) {
                  if (node.data.trim()) strings.push({source: node.data, id: node.parentElement?.closest('.sb-anchor')?.id.replace(/^anchor--(?:primary--)?/, '')});
                  return;
                }
                if (
                  !(node instanceof Element) ||
                  node.matches(
                    'code, pre, script, style, textarea, [translate="no"]',
                  )
                )
                  return;
                node.childNodes.forEach(walk);
              };
              document.querySelectorAll(selector).forEach(walk);
              return strings;
            }, docsProseSelectors.join(', '));
            for (const source of fragments)
              inventory.renderedRows.push({
                source: source.source,
                path: 'apps/storybook/' + entry.importPath.replace(/^\.\//, ''),
                field: 'rendered documentation text',
                id: source.id || entry.id,
              });
            inventory.renderedDocs.completed++;
            if (inventory.renderedDocs.completed % 25 === 0)
              console.log(
                'Rendered docs:',
                inventory.renderedDocs.completed,
                '/',
                docs.length,
              );
          } catch (error) {
            inventory.renderedDocs.errors.push({
              id: entry.id,
              error: String(error),
            });
          }
        }
      } finally {
        await docPage.close();
      }
    }),
  );
  mkdirSync(dirname(output), {recursive: true});
  writeFileSync(output, JSON.stringify(inventory, null, 2) + '\n');
  if (inventory.renderedDocs.errors.length) process.exitCode = 1;
  console.log(
    `${inventory.fileCount} CSF files, ${inventory.rows.length} raw metadata entries; ${inventory.renderedDocs.completed} docs pages; ${inventory.renderedRows.length} rendered text entries → ${output}`,
  );
} finally {
  await browser.close();
}
