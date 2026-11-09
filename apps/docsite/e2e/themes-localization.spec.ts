// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {expect, test} from '@playwright/test';

test('theme storefront localizes visible data and keeps field values and theme selection across languages', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/themes?theme=matcha');
  await expect(page.getByText('草莓抹茶', {exact: true}).first()).toBeVisible();
  await expect(
    page.getByText('茶道级抹茶，可选燕麦奶或全脂奶', {exact: true}),
  ).toBeVisible();
  await expect(
    page.getByRole('textbox', {name: '到期日', exact: true}),
  ).toBeVisible();
  const field = page.getByRole('textbox', {name: '卡号', exact: true});
  await expect(field).toHaveValue('');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(
    page.getByText('Strawberry Matcha', {exact: true}).first(),
  ).toBeVisible();
  await expect(
    page.getByRole('textbox', {name: 'Card number', exact: true}),
  ).toHaveValue('');
  await expect(page).toHaveURL(/theme=matcha/);
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(field).toHaveValue('');
  await expect(page.getByText('草莓抹茶', {exact: true}).first()).toBeVisible();
  await page.screenshot({path: info.outputPath('theme-matcha-chinese.png')});
  expect(errors).toEqual([]);
});

test('design token tables translate headings and keep CSS names and values intact', async ({
  page,
}, info) => {
  await page.goto('/docs/typography');
  await expect(
    page.getByRole('columnheader', {name: '示例', exact: true}).first(),
  ).toBeVisible();
  const code = page.locator('code');
  const original = (await code.allTextContents()).sort();
  const source = await page.locator('pre').allTextContents();
  await expect(page.getByText('展示文字 1', {exact: true})).toBeVisible();
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(
    page.getByRole('columnheader', {name: 'Sample', exact: true}),
  ).toBeVisible();
  expect((await code.allTextContents()).sort()).toEqual(original);
  expect(await page.locator('pre').allTextContents()).toEqual(source);
  await page.locator('[data-language-switcher]:visible').first().click();
  expect((await code.allTextContents()).sort()).toEqual(original);
  expect(await page.locator('pre').allTextContents()).toEqual(source);
  await page.screenshot({path: info.outputPath('token-tables-chinese.png')});
});

test.describe('phone theme explorer', () => {
  test.use({
    viewport: {width: 390, height: 844},
    isMobile: true,
    hasTouch: true,
    colorScheme: 'dark',
  });
  test('theme selection, images and language switching keep the preview usable', async ({
    page,
  }, info) => {
    await page.goto('/themes?theme=butter');
    await expect(
      page.getByText('黄油可颂', {exact: true}).first(),
    ).toBeVisible();
    const images = page.locator('img');
    await expect
      .poll(() =>
        images.evaluateAll(
          nodes =>
            nodes.filter(
              node =>
                node instanceof HTMLImageElement &&
                (!node.complete || node.naturalWidth === 0),
            ).length,
        ),
      )
      .toBe(0);
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(
      page.getByText('Butter Croissant', {exact: true}).first(),
    ).toBeVisible();
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(
      page.getByText('黄油可颂', {exact: true}).first(),
    ).toBeVisible();
    await page.screenshot({path: info.outputPath('theme-phone-dark.png')});
  });
});

test('theme editor keeps edited scale values and CSS identifiers while switching labels', async ({
  page,
}, info) => {
  await page.goto('/playground?template=ai-chat-landing');
  await page.getByRole('button', {name: '主题编辑器', exact: true}).click();
  const size = page.getByRole('spinbutton', {name: '字号', exact: true});
  await size.fill('16');
  await size.press('Tab');
  await expect(size).toHaveValue('16');
  await page.getByRole('combobox', {name: '字号比例', exact: true}).click();
  await expect(
    page.getByRole('option', {name: '1.200 — 小三度', exact: true}),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(
    page.getByRole('spinbutton', {name: 'Type size', exact: true}),
  ).toHaveValue('16');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(size).toHaveValue('16');
  await page.getByRole('button', {name: '高级', exact: true}).click();
  await expect(
    page.getByText('--color-accent', {exact: true}).first(),
  ).toBeVisible();
  await page.screenshot({path: info.outputPath('theme-editor-chinese.png')});
});
