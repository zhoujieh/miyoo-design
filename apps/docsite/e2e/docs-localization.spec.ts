// Copyright (c) MiYoo.

import {expect, test} from '@playwright/test';

for (const topic of [
  'getting-started',
  'authoring',
  'internationalization',
  'theme',
]) {
  test(`${topic} keeps source examples intact while switching document copy`, async ({
    page,
  }, info) => {
    await page.goto(`/docs/${topic}`);
    const heading = page.getByRole('heading', {level: 1}).last();
    await expect(heading).toBeVisible();
    expect(await heading.innerText()).toMatch(/[\u4e00-\u9fff]/);
    const code = page.locator('pre');
    await expect(code.first()).toBeAttached();
    const before = await code.allTextContents();
    expect(before.length).toBeGreaterThan(0);
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(heading).not.toContainText(/[\u4e00-\u9fff]/);
    expect(await code.allTextContents()).toEqual(before);
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(heading).toContainText(/[\u4e00-\u9fff]/);
    expect(await code.allTextContents()).toEqual(before);
    await page.screenshot({path: info.outputPath(`${topic}-chinese.png`)});
  });
}

test('mobile docs keep a readable article and translated table of contents in dark mode', async ({
  page,
}, info) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/docs/styling');
  await expect(page.getByRole('heading', {level: 1}).last()).toBeVisible();
  await expect(page.getByRole('combobox', {name: '本页内容'})).toBeVisible();
  await page.getByRole('button', {name: '切换到深色模式', exact: true}).click();
  await page.screenshot({path: info.outputPath('docs-phone-dark.png')});
});
