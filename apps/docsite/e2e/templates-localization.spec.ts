// Copyright (c) MiYoo.

import {expect, test, type Page} from '@playwright/test';

const preview = (page: Page) => page.locator('dialog[open]').first();

async function languageController(page: Page) {
  const control = await page.context().newPage();
  await control.goto('/');
  return control;
}

test('gallery keeps all ten images and the home category translation', async ({
  page,
}, info) => {
  await page.goto('/templates?preview=classic-gallery');
  const dialog = preview(page);
  await expect(dialog).toBeVisible();
  const images = dialog.locator('img');
  await expect(images).toHaveCount(10);
  await expect
    .poll(() =>
      images.evaluateAll(
        nodes =>
          nodes.filter(
            img =>
              img instanceof HTMLImageElement &&
              img.complete &&
              img.naturalWidth > 0,
          ).length,
      ),
    )
    .toBe(10);
  await expect(
    dialog.getByRole('button', {name: '家居', exact: true}),
  ).toBeVisible();
  await expect(dialog).not.toContainText('We believe the smallest details');
  await page.screenshot({path: info.outputPath('gallery-chinese.png')});
});

test('settings keeps original names and localizes missing values and privacy guidance', async ({
  page,
}, info) => {
  await page.goto('/templates?preview=settings-sidebar');
  const dialog = preview(page);
  await expect(dialog).toContainText('Alex Johnson');
  await expect(dialog).toContainText('未提供');
  await expect(dialog).toContainText('为什么不显示我的信息？');
  await expect(dialog).not.toContainText("Why isn't my info shown here?");
  await dialog.getByRole('button', {name: '隐私', exact: true}).click();
  await expect(dialog).toContainText('撰写评价时，选择要公开分享的内容。');
  await page.screenshot({
    path: info.outputPath('settings-privacy-chinese.png'),
  });
});

test('AI transcript switches its formatted copy while preserving code, anchors and the draft', async ({
  page,
}, info) => {
  await page.goto('/templates?preview=ai-chat');
  const dialog = preview(page);
  await expect(dialog).toContainText('找到问题了。在');
  await expect(dialog).not.toContainText('Found the issue. In');
  const code = dialog.locator('pre');
  await expect(code.first()).toBeAttached();
  const originalCode = await code.allTextContents();
  const headings = dialog.locator(
    '.astryx-markdown :is(h1,h2,h3,h4,h5,h6)[id]',
  );
  const originalIds = await headings.evaluateAll(nodes =>
    nodes.map(node => node.id),
  );
  const input = dialog.locator('[contenteditable="true"]:visible').first();
  await input.fill('Home *literal* 用户输入');
  const control = await languageController(page);
  await control.locator('[data-language-switcher]:visible').first().click();
  await expect(dialog).toContainText('Found the issue. In');
  expect(await code.allTextContents()).toEqual(originalCode);
  expect(
    await headings.evaluateAll(nodes => nodes.map(node => node.id)),
  ).toEqual(originalIds);
  await expect(input).toHaveText('Home *literal* 用户输入');
  await control.locator('[data-language-switcher]:visible').first().click();
  await expect(dialog).toContainText('找到问题了。在');
  expect(await code.allTextContents()).toEqual(originalCode);
  await expect(input).toHaveText('Home *literal* 用户输入');
  await control.close();
  await page.screenshot({path: info.outputPath('ai-transcript-chinese.png')});
});

test('navigation tooltip is localized and copied install commands retain the exact slug', async ({
  page,
  context,
}, info) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/templates?preview=product-detail');
  const dialog = preview(page);
  const next = dialog.getByRole('button', {name: '下一个模板', exact: true});
  await next.hover();
  await expect(page.getByRole('tooltip')).toContainText('下一个：');
  await next.click();
  await expect(page).not.toHaveURL(/preview=product-detail(?:&|$)/);
  const slug = new URL(page.url()).searchParams.get('preview');
  await dialog.getByRole('button', {name: /^复制.*命令$/}).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    `npx @astryxdesign/cli template ${slug} ./src/app/${slug}`,
  );
  await page.screenshot({
    path: info.outputPath('template-controls-chinese.png'),
  });
});

test.describe('phone checkout', () => {
  test.use({
    viewport: {width: 390, height: 844},
    isMobile: true,
    hasTouch: true,
    colorScheme: 'dark',
  });
  test('validation and a language change preserve entered values in dark mode', async ({
    page,
  }, info) => {
    await page.goto('/templates?preview=checkout-wizard');
    const dialog = preview(page);
    await dialog.getByRole('button', {name: '继续', exact: true}).click();
    await expect(
      dialog.getByRole('textbox', {name: '电子邮件', exact: true}),
    ).toBeVisible();
    await dialog.getByRole('button', {name: '继续', exact: true}).click();
    await expect(dialog).toContainText('请输入用于接收订单更新的电子邮箱。');
    const input = dialog.locator('input[type="text"]:visible').first();
    await input.fill('Home 用户输入');
    const control = await languageController(page);
    await control.locator('[data-language-switcher]:visible').first().click();
    await expect(input).toHaveValue('Home 用户输入');
    await expect(dialog).toContainText(
      'Enter an email address for order updates.',
    );
    await control.locator('[data-language-switcher]:visible').first().click();
    await expect(input).toHaveValue('Home 用户输入');
    await control.close();
    await page.screenshot({path: info.outputPath('checkout-phone-dark.png')});
  });
});
