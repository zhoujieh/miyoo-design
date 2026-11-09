// Copyright (c) MiYoo.

import {expect, test, type Page} from '@playwright/test';

async function preview(page: Page) {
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

test('site component search accepts Chinese and preserves its selection', async ({
  page,
}) => {
  await page.goto('/components/Typeahead');
  const example = page.locator('#example-TypeaheadShowcase');
  await expect(example).toBeVisible();
  await example.scrollIntoViewIfNeeded();
  const input = example.getByRole('combobox');
  await input.fill('苹果');
  await expect(
    page.getByRole('option', {name: '苹果', exact: true}),
  ).toBeVisible();
  await page.getByRole('option', {name: '苹果', exact: true}).click();
  await expect(
    example.getByRole('button', {name: '水果 苹果', exact: true}),
  ).toBeVisible();
});

test('isolated builtin settings search supports Chinese and preserves its selected data across language changes', async ({
  page,
}) => {
  await page.goto('/playground?template=settings');
  const frame = await preview(page);
  const input = frame.getByRole('combobox');
  await expect(input).toBeVisible();
  await input.fill('密码');
  await frame.getByRole('option', {name: '更改密码', exact: true}).click();
  await expect(frame.getByRole('button', {name: /更改密码/})).toBeVisible();
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(frame.getByRole('button', {name: /更改密码/})).toBeVisible();
});

test('Chinese builtin form values survive language switches and user editing', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/playground?template=form-wizard-vertical');
  const frame = await preview(page);
  const textarea = frame.locator('textarea').first();
  await expect(textarea).toHaveValue(/一位退休速记员/);
  await textarea.fill('User Home Apple 自定义简介');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(textarea).toHaveValue('User Home Apple 自定义简介');
  expect(errors).toEqual([]);
});

test('saved English starts builtin form data in English without hydration errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    if (window.top === window)
      localStorage.setItem('miyoo-docsite-locale', 'en');
  });
  await page.goto('/playground?template=form-wizard-vertical');
  const frame = await preview(page);
  await expect(frame.locator('textarea').first()).toHaveValue(
    /When a retired stenographer/,
  );
  expect(errors).toEqual([]);
});

test('saved English also seeds server-rendered component samples before preserving the draft on a toggle', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    if (window.top === window)
      localStorage.setItem('miyoo-docsite-locale', 'en');
  });
  await page.goto('/components/TextArea');
  const example = page.locator('#example-TextAreaCharacterCount');
  await example.scrollIntoViewIfNeeded();
  const field = example.getByRole('textbox');
  await expect(field).toHaveValue(/Excited to announce/);
  await field.fill('User Home Apple');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(field).toHaveValue('User Home Apple');
  expect(errors).toEqual([]);
});

test.describe('phone builtin data', () => {
  test.use({
    viewport: {width: 390, height: 844},
    isMobile: true,
    hasTouch: true,
  });
  test('portal search names are Chinese and a newly created Home tag stays user content', async ({
    page,
  }) => {
    await page.goto('/components/Tokenizer');
    const example = page.locator('#example-TokenizerCreatable');
    await example.scrollIntoViewIfNeeded();
    await example
      .getByRole('button')
      .filter({hasText: '输入标签并按 Enter...'})
      .click();
    const dialog = page.getByRole('dialog');
    const input = dialog.getByRole('textbox', {name: /搜索.*标签/});
    await input.fill('Home');
    await dialog.getByRole('button', {name: /添加.*Home/}).click();
    await dialog.getByRole('button', {name: '保存', exact: true}).click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(example.getByText('Home', {exact: true})).toBeVisible();
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(example.getByText('Home', {exact: true})).toBeVisible();
  });
});

test('footer enters static preview apps through document navigation without RSC 404 requests', async ({
  page,
}) => {
  const rsc: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (
      /\/(storybook|sandbox)\//.test(url.pathname) &&
      url.searchParams.has('_rsc')
    )
      rsc.push(url.pathname);
  });
  await page.goto('/');
  await page.locator('a[href="/storybook/"]').first().click();
  await expect(page).toHaveURL(/\/storybook\/$/);
  await expect(page.locator('#storybook-explorer-tree')).toBeVisible();
  await page.goto('/');
  await page.locator('a[href="/sandbox/"]').first().click();
  await expect(page).toHaveURL(/\/sandbox\/$/);
  await expect(
    page.getByRole('heading', {name: 'Astryx 沙盒', exact: true}),
  ).toBeVisible();
  expect(rsc).toEqual([]);
});
