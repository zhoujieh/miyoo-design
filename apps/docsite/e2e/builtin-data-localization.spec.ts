// Copyright (c) MiYoo.

import {expect, test} from '@playwright/test';
const storybook = process.env.STORYBOOK_ORIGIN ?? 'http://127.0.0.1:6006';

test('builtin fruit search matches Chinese and English and keeps the chosen value', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-typeahead--default&viewMode=story`,
  );
  const input = page.getByRole('combobox');
  await input.fill('苹果');
  await page.getByRole('option', {name: '苹果', exact: true}).click();
  await expect(
    page.getByRole('button', {name: '水果 苹果', exact: true}),
  ).toBeVisible();
  await input.fill('Banana');
  await page.getByRole('option', {name: '香蕉', exact: true}).click();
  await expect(
    page.getByRole('button', {name: '水果 香蕉', exact: true}),
  ).toBeVisible();
});

test('slow builtin fruit source still completes and English retains authored labels', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-typeahead--loading&viewMode=story`,
  );
  const input = page.getByRole('combobox');
  await input.fill('葡萄');
  await expect(
    page.getByRole('option', {name: '葡萄', exact: true}),
  ).toBeVisible();
  await page.goto(
    `${storybook}/iframe.html?id=core-typeahead--default&viewMode=story&globals=siteLocale:en`,
  );
  await page.getByRole('combobox').fill('Apple');
  await expect(
    page.getByRole('option', {name: 'Apple', exact: true}),
  ).toBeVisible();
});

test('builtin editor seed and persisted JSON start Chinese and export the edited model', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(
    `${storybook}/iframe.html?id=richtext-richtexteditor--controlled-persistence&viewMode=story`,
  );
  const editor = page.locator('[contenteditable="true"]');
  await expect(editor).toContainText('敏捷的棕色狐狸跳过了懒狗。');
  await editor.fill('用户自己的 Home 和 Apple');
  await expect(page.locator('#storybook-root')).toContainText(
    '用户自己的 Home 和 Apple',
  );
  expect(errors).toEqual([]);
});

test('builtin serializer starts from one Chinese model and round-trips user Markdown', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=richtext-richtexteditor--markdown-serializers&viewMode=story`,
  );
  const field = page.locator('textarea');
  await expect(field).toHaveValue(/# 发布说明/);
  await expect(page.locator('[contenteditable="true"]')).toContainText(
    '发布说明',
  );
  await field.fill('# User Home\n\n**Apple** user text');
  await expect(page.locator('[contenteditable="true"]')).toContainText(
    'User Home',
  );
  await expect(page.locator('#storybook-root pre').first()).toContainText(
    'User Home',
  );
});

test('Storybook language changes preserve the edited rich text node and draft', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/?path=/story/richtext-richtexteditor--controlled-persistence`,
  );
  const frame = page.frameLocator('#storybook-preview-iframe');
  const editor = frame.locator('[contenteditable="true"]');
  await expect(editor).toContainText('敏捷的棕色狐狸');
  await editor.fill('User Home Apple 草稿');
  const original = await editor.elementHandle();
  await page.getByRole('button', {name: /示例语言/}).click();
  await page.getByText('English', {exact: true}).click();
  await expect(editor).toHaveText('User Home Apple 草稿');
  expect(
    await editor.evaluate((node, original) => node === original, original),
  ).toBe(true);
  await page.getByRole('button', {name: /示例语言/}).click();
  await page.getByText('简体中文', {exact: true}).last().click();
  await expect(editor).toHaveText('User Home Apple 草稿');
});

test('ordinary textarea defaults are Chinese while custom Controls values remain original', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-textarea--with-value&viewMode=story`,
  );
  await expect(page.getByRole('textbox')).toHaveValue(
    '这是文本域中的预填内容，用于展示组件如何处理已有文字。',
  );
  await page.goto(
    `${storybook}/iframe.html?id=core-textarea--with-value&viewMode=story&args=value:Home`,
  );
  await expect(page.getByRole('textbox')).toHaveValue('Home');
});

test('fixed long text RTL fixtures keep their original labels and selected value', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-typeahead--selected-value-in-a-content-sized-parent&viewMode=story`,
  );
  await expect(
    page.getByRole('button', {
      name: 'Selected Elderberry and Blackcurrant Preserve',
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('combobox', {name: 'Empty', exact: true}),
  ).toBeVisible();
});
