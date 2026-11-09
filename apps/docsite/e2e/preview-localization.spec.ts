// Copyright (c) MiYoo.

import {expect, test, type Page} from '@playwright/test';

async function previewFrame(page: Page) {
  await expect
    .poll(() =>
      page
        .frames()
        .some(frame => frame.url().includes('/playground/preview#nonce=')),
    )
    .toBe(true);
  return page
    .frames()
    .find(frame => frame.url().includes('/playground/preview#nonce='))!;
}

test('full-page AI landing keeps its width, editable input and language toggle', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/playground?template=ai-chat-landing');
  const frame = await previewFrame(page);
  const title = frame.locator('h1');
  await expect(title).toHaveText('我们从哪里开始？');
  const box = await title.boundingBox();
  expect(box!.width).toBeGreaterThan(250);
  expect(box!.height).toBeLessThan(150);
  const input = frame.locator('[contenteditable="true"]').first();
  await input.fill('保留我输入的内容');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(title).toHaveText('Where should we start?');
  // Wait past the editor debounce to detect accidental recompilation and lost draft state.
  await page.waitForTimeout(700);
  await expect(input).toHaveText('保留我输入的内容');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(title).toHaveText('我们从哪里开始？');
  await expect(input).toHaveText('保留我输入的内容');
  await page.screenshot({path: testInfo.outputPath('ai-landing-restored.png')});
  expect(errors).toEqual([]);
});

test('custom editor source and its rendered copy stay unchanged across language switches', async ({
  page,
}, testInfo) => {
  await page.goto('/playground?template=ai-chat-landing');
  const frame = await previewFrame(page);
  await expect(frame.locator('h1')).toHaveText('我们从哪里开始？');
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              monaco?: {editor: {getModels: () => unknown[]}};
            }
          ).monaco?.editor.getModels().length ?? 0,
      ),
    )
    .toBeGreaterThan(0);
  const source = `export default function Custom() { return <main><h1>Where should we start?</h1><input placeholder="Ask anything" defaultValue="Save" /></main>; }`;
  await page.evaluate(code => {
    (
      window as unknown as {
        monaco: {
          editor: {getModels: () => Array<{setValue: (value: string) => void}>};
        };
      }
    ).monaco.editor
      .getModels()[0]
      .setValue(code);
  }, source);
  await expect(frame.locator('h1')).toHaveText('Where should we start?');
  await expect(frame.locator('input')).toHaveAttribute(
    'placeholder',
    'Ask anything',
  );
  await expect(frame.locator('input')).toHaveValue('Save');
  await page.locator('[data-language-switcher]:visible').first().click();
  await page.locator('[data-language-switcher]:visible').first().click();
  await page.waitForTimeout(700);
  await expect(frame.locator('h1')).toHaveText('Where should we start?');
  expect(
    await page.evaluate(() =>
      (
        window as unknown as {
          monaco: {editor: {getModels: () => Array<{getValue: () => string}>}};
        }
      ).monaco.editor
        .getModels()[0]
        .getValue(),
    ),
  ).toBe(source);
  await page.screenshot({
    path: testInfo.outputPath('custom-copy-preserved.png'),
  });
});

test('phone preview keeps its layout and draft in dark mode', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/playground?template=ai-chat-landing');
  await page.getByRole('button', {name: '预览', exact: true}).click();
  const frame = await previewFrame(page);
  const title = frame.locator('h1');
  await expect(title).toHaveText('我们从哪里开始？');
  await expect(title).toBeVisible();
  const box = await title.boundingBox();
  expect(box!.width).toBeGreaterThan(200);
  expect(box!.height).toBeLessThan(180);
  await page.getByRole('button', {name: '切换到深色模式', exact: true}).click();
  await expect(frame.locator('[data-astryx-theme]').last()).toHaveAttribute(
    'data-theme',
    'dark',
  );
  const input = frame.locator('[contenteditable="true"]').first();
  await input.fill('手机输入保持不变');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(title).toHaveText('Where should we start?');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(title).toHaveText('我们从哪里开始？');
  await expect(input).toHaveText('手机输入保持不变');
  await page.screenshot({path: testInfo.outputPath('phone-dark-preview.png')});
});

test('gallery images load behind cookie protection without granting the iframe cookies', async ({
  page,
  context,
  baseURL,
}, testInfo) => {
  await context.addCookies([
    {
      name: 'preview-test-auth',
      value: 'session',
      url: baseURL!,
      sameSite: 'Lax',
    },
  ]);
  let authenticatedImages = 0;
  await page.route('**/template-assets/**', async route => {
    const headers = await route.request().allHeaders();
    if (!headers.cookie?.includes('preview-test-auth=session')) {
      await route.fulfill({
        status: 401,
        contentType: 'text/html',
        body: 'Authentication required',
      });
      return;
    }
    authenticatedImages++;
    await route.continue();
  });
  await page.goto('/playground?template=classic-gallery');
  const frame = await previewFrame(page);
  await expect(frame.locator('img')).toHaveCount(10);
  await expect
    .poll(() =>
      frame
        .locator('img')
        .evaluateAll(images =>
          images.every(
            image =>
              (image as HTMLImageElement).complete &&
              (image as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  expect(authenticatedImages).toBe(10);
  await expect(frame.locator('body')).toContainText('最细微的地方往往最动人');
  const isolation = await frame.evaluate(() => {
    // The production cookie compatibility guard returns an empty string;
    // storage and access to the parent remain denied by the browser sandbox.
    let cookie = '';
    let storage = false;
    let parent = false;
    try {
      cookie = document.cookie;
    } catch {
      /* opaque origin */
    }
    try {
      localStorage.getItem('preview-test-auth');
      storage = true;
    } catch {
      /* isolated */
    }
    try {
      void window.parent.document;
      parent = true;
    } catch {
      /* isolated */
    }
    return {cookie, storage, parent};
  });
  expect(isolation).toEqual({cookie: '', storage: false, parent: false});
  await page.screenshot({
    path: testInfo.outputPath('gallery-images-restored.png'),
  });
});
