// Copyright (c) MiYoo.

import {expect, test} from '@playwright/test';

for (const name of [
  'DateInput',
  'AlertDialog',
  'Markdown',
  'Tokenizer',
  'Comments',
  'RichTextEditor',
]) {
  test(`${name} translates reference prose and preserves imports and example source`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/components/${name}`);
    await expect(page).toHaveTitle(
      `${name.replace(/([a-z])([A-Z])/g, '$1 $2')} · MiYoo Design`,
    );
    await expect(
      page.getByRole('heading', {name: '使用方法', exact: true}),
    ).toBeVisible();
    const code = page.locator('pre');
    await expect(code.first()).toBeAttached();
    const originals = await code.allTextContents();
    expect(originals.join('\n')).toContain('@astryxdesign/');
    const firstTable = page.getByRole('table').first();
    if (name === 'DateInput') {
      await expect(
        page.getByText('开始日期', {exact: true}).first(),
      ).toBeVisible();
      await expect(page.getByPlaceholder('选择日期').first()).toBeVisible();
      await expect(firstTable).toContainText('必需');
      await expect(firstTable).not.toContainText('Required:');
      await expect(firstTable).toContainText('日期');
    }
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(
      page.getByRole('heading', {name: 'Usage', exact: true}),
    ).toBeVisible();
    expect(await code.allTextContents()).toEqual(originals);
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(
      page.getByRole('heading', {name: '使用方法', exact: true}),
    ).toBeVisible();
    expect(await code.allTextContents()).toEqual(originals);
    expect(errors).toEqual([]);
    await page.screenshot({path: info.outputPath(`${name}-chinese.png`)});
  });
}

test('accessibility guidance and WCAG links are translated while preserving contrast ratios', async ({
  page,
}, info) => {
  await page.goto('/components/Button?tab=accessibility');
  await expect(
    page.getByRole('heading', {name: '颜色对比度', exact: true}).first(),
  ).toBeVisible();
  const tables = page.getByRole('table');
  await expect(tables.first()).toContainText('4.5:1');
  await expect(tables.first()).toContainText('文本标签');
  await expect(tables.first()).not.toContainText('Rest');
  await expect(
    page.getByRole('link', {name: 'WCAG 1.4.3：对比度（最低要求）'}).first(),
  ).toHaveAttribute(
    'href',
    'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html',
  );
  await page.screenshot({path: info.outputPath('accessibility-chinese.png')});
});

test('phone property controls preserve user-entered literal values in dark mode', async ({
  page,
}, info) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/components/TextInput?tab=properties');
  await expect(page).toHaveTitle(/Text Input · MiYoo Design/);
  await page.getByRole('button', {name: '切换到深色模式', exact: true}).click();
  const textInputs = page.locator('input[type="text"]:visible');
  await expect(textInputs.first()).toBeVisible();
  await textInputs.first().fill('Home Button 用户内容');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(textInputs.first()).toHaveValue('Home Button 用户内容');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(textInputs.first()).toHaveValue('Home Button 用户内容');
  await page.screenshot({path: info.outputPath('component-phone-dark.png')});
});

for (const phone of [false, true]) {
  test.describe(`dropdown ${phone ? 'phone' : 'desktop'}`, () => {
    test.use(
      phone
        ? {viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true}
        : {viewport: {width: 1440, height: 1000}},
    );
    test('opened state stays localized', async ({page}, info) => {
      if (phone) {
        await page.setViewportSize({width: 390, height: 844});
      }
      await page.goto('/components/DropdownMenu');
      if (phone) {
        await page
          .getByRole('button', {name: '切换到深色模式', exact: true})
          .click();
      }
      await page
        .getByRole('button', {name: '操作', exact: true})
        .first()
        .click();
      await expect(
        page.getByRole('menuitem', {name: '编辑', exact: true}).first(),
      ).toBeVisible();
      await expect(
        page.getByRole('menuitem', {name: '复制', exact: true}).first(),
      ).toBeVisible();
      await expect(
        page.getByRole('menuitem', {name: '删除', exact: true}).first(),
      ).toBeVisible();
      await page.screenshot({
        path: info.outputPath(`menu-${phone ? 'phone-dark' : 'desktop'}.png`),
      });
      await page.keyboard.press('Escape');
      await page.locator('[data-language-switcher]:visible').first().click();
      await page
        .getByRole('button', {name: 'Actions', exact: true})
        .first()
        .click();
      await expect(
        page.getByRole('menuitem', {name: 'Edit', exact: true}).first(),
      ).toBeVisible();
    });
  });
}
