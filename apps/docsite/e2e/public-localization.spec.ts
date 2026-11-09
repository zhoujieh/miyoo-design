// Copyright (c) MiYoo.

import {expect, test} from '@playwright/test';

test('public navigation, legal copy, metadata and WeChat help follow the selected language', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveTitle('米由设计');
  await expect(
    page
      .getByRole('navigation', {name: 'MiYoo Design 导航'})
      .getByRole('link', {name: '文档', exact: true}),
  ).toBeVisible();
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(page).toHaveTitle('MiYoo Design');
  const nav = page.getByRole('navigation', {name: 'MiYoo Design navigation'});
  await expect(
    nav.getByRole('link', {name: 'Components', exact: true}),
  ).toBeVisible();
  const account = page.getByRole('button', {
    name: 'WeChat official account',
    exact: true,
  });
  await account.scrollIntoViewIfNeeded();
  await account.focus();
  await expect(
    page.getByRole('dialog', {name: 'WeChat official account'}),
  ).toBeVisible();
  await expect(
    page.getByText('Scan in WeChat to follow the account'),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goto('/legal');
  await expect(page.getByRole('heading', {level: 1})).toHaveText(
    'Copyright & third-party licenses',
  );
  await expect(page).toHaveTitle(
    'Copyright & third-party licenses · MiYoo Design',
  );
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(page).toHaveTitle('版权与第三方许可 · MiYoo Design');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'MiYoo Design 的版权、许可证及内容归属说明。',
  );
  await page.screenshot({path: info.outputPath('legal-chinese.png')});
  expect(errors).toEqual([]);
});

test('Chinese search has a localized input, keyboard hints and empty results', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.getByRole('button', {name: '搜索', exact: true}).click();
  const dialog = page.getByRole('dialog', {name: '搜索文档、组件和模板'});
  const query = dialog.getByRole('combobox', {name: '搜索命令'});
  await query.fill('按钮');
  await expect(dialog.getByRole('option').first()).toBeVisible();
  await expect(dialog.getByRole('img', {name: '上箭头'})).toBeVisible();
  await query.fill('miyoo-no-such-result-179420');
  await expect(dialog.getByRole('option')).toHaveCount(0);
  await expect(dialog).toContainText('无结果');
  await page.screenshot({path: info.outputPath('search-empty-chinese.png')});
});

test('phone navigation and page titles remain localized in dark mode', async ({
  page,
}, info) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/');
  await page.getByRole('button', {name: '打开菜单', exact: true}).click();
  const drawer = page.getByRole('dialog');
  await expect(
    drawer.getByRole('link', {name: '模板', exact: true}),
  ).toBeVisible();
  await drawer.getByRole('link', {name: '模板', exact: true}).click();
  await expect(page).toHaveTitle('模板 · MiYoo Design');
  await page.getByRole('button', {name: '切换到深色模式', exact: true}).click();
  await page.screenshot({path: info.outputPath('phone-navigation-dark.png')});
});
