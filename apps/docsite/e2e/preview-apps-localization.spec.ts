// Copyright (c) MiYoo.

import {expect, test} from '@playwright/test';

const storybook = process.env.STORYBOOK_ORIGIN ?? 'http://127.0.0.1:6006';
const sandbox = process.env.SANDBOX_ORIGIN ?? 'http://127.0.0.1:6007/sandbox';

test('Storybook preserves diff source keywords and file paths', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=lab-diffviewer--default&viewMode=story`,
  );
  const source = page.locator('.astryx-diff-viewer > div[id]').first();
  await expect(source).toContainText("from './types'");
  await expect(source).toContainText(
    'Sum the price of every item in the cart.',
  );
  await expect(page.locator('.astryx-diff-viewer-path').first()).toHaveText(
    'src/cart/total.ts',
  );
});

test('Storybook localizes tooltips including inline portals and preserves custom tooltip text', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-tooltip--default&viewMode=story`,
  );
  await page.getByRole('button').first().hover();
  await expect(page.getByRole('tooltip')).toContainText('这是一条帮助提示');
  await page.goto(
    `${storybook}/iframe.html?id=core-tooltip--text-node-inline&viewMode=story`,
  );
  await page.getByText('隐私政策', {exact: true}).hover();
  await expect(page.getByRole('tooltip')).toContainText(
    '你的数据已加密，绝不共享',
  );
  await page.goto(
    `${storybook}/iframe.html?id=core-tooltip--default&viewMode=story&args=content:Home`,
  );
  await page.getByRole('button', {name: 'Hover me', exact: true}).hover();
  await expect(page.getByRole('tooltip')).toHaveText('Home');
});

test('Storybook translates dynamic Markdown fragments and fallback notification bodies', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-chat--density-comparison&viewMode=story`,
  );
  await expect(page.locator('#storybook-root')).toContainText(
    '密度。适合空间有限的侧栏和面板。',
  );
  await expect(page.locator('#storybook-root')).toContainText('均衡');
  await expect(page.locator('#storybook-root')).not.toContainText('density.');
  await page.goto(
    `${storybook}/iframe.html?id=core-toast--no-provider&viewMode=story&globals=astryxTheme:none`,
  );
  await page.getByRole('button', {name: '显示通知', exact: true}).click();
  await expect(page.locator('[data-astryx-toast-fallback]')).toContainText(
    '没有提供器也能正常工作！',
  );
  await page.goto(
    `${storybook}/iframe.html?id=core-toast--no-provider&viewMode=story`,
  );
  await page.getByRole('button', {name: '显示通知', exact: true}).click();
  await expect(page.locator('[data-astryx-toast-fallback]')).toHaveCount(0);
  await expect(
    page.getByText('没有提供器也能正常工作！', {exact: true}).first(),
  ).toBeVisible();
});

test('Storybook preserves custom control text and the original frame ancestry', async ({
  page,
}) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-button--primary&viewMode=story&args=label:Home`,
  );
  await expect(
    page.getByRole('button', {name: 'Home', exact: true}),
  ).toBeVisible();
  await expect(
    page.locator('#storybook-root > [data-astryx-theme] > div[dir]'),
  ).toHaveCount(1);
  await page.goto(
    `${storybook}/iframe.html?id=core-button--primary&viewMode=story&globals=astryxTheme:none`,
  );
  await expect(
    page.getByRole('button', {name: '主按钮', exact: true}),
  ).toBeVisible();
  await expect(page.locator('#storybook-root > div[dir]')).toHaveCount(1);
  await expect(page.locator('#storybook-root [data-astryx-theme]')).toHaveCount(
    0,
  );
});

test('Storybook keeps its official manager usable and translates example labels', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${storybook}/?path=/story/core-button--primary`);
  const frame = page.frameLocator('#storybook-preview-iframe');
  await expect(
    frame.getByRole('button', {name: '主按钮', exact: true}),
  ).toBeVisible();
  await expect(page.getByText('Controls', {exact: true}).first()).toBeVisible();
  await expect(page.getByText('主要', {exact: true}).first()).toBeVisible();
  await page.screenshot({
    path: info.outputPath('storybook-manager-chinese.png'),
  });
  expect(errors).toEqual([]);
});

test('Storybook docs translate prose and preserve API columns, anchors and values', async ({
  page,
}, info) => {
  await page.goto(
    `${storybook}/iframe.html?id=core-button--docs&viewMode=docs`,
  );
  const row = page
    .locator('.docblock-argstable tbody tr')
    .filter({has: page.getByText('ref', {exact: true})});
  await expect(row).toContainText('转发到根元素的引用');
  await expect(row).toContainText('ReactRef');
  await expect(
    page.getByRole('heading', {name: 'Button', exact: true}),
  ).toBeVisible();
  await expect(page.locator('#primary')).toContainText('主要');
  const control = page.locator('input[value="submit"]').first();
  await expect(control).toHaveAttribute('value', 'submit');
  await page.screenshot({path: info.outputPath('storybook-docs-chinese.png')});
  await page.goto(
    `${storybook}/iframe.html?id=core-button--docs&viewMode=docs&globals=siteLocale:en`,
  );
  await expect(row).toContainText('Ref forwarded to the root element');
  await expect(page.locator('#primary')).toContainText('Primary');
});

test('Storybook completes original play assertions before presenting Chinese without remounting selection', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(
    `${storybook}/iframe.html?id=core-typeahead--incremental-results&viewMode=story`,
  );
  await expect(
    page.getByRole('combobox', {name: '分配给', exact: true}),
  ).toBeVisible();
  await expect(
    page.getByRole('button', {name: '分配给 Benita Ruiz', exact: true}),
  ).toBeVisible();
  await expect(page.getByText('4 项结果', {exact: true})).toBeAttached();
  expect(errors).toEqual([]);
});

test('Storybook hydration fixture markup remains intact before hydrateRoot', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(
    `${storybook}/iframe.html?id=core-calendarhydration--one-month&viewMode=story`,
  );
  await page.getByRole('button', {name: 'Server render', exact: true}).click();
  const markup = await page.getByTestId('host').innerHTML();
  await page.evaluate(
    () => new Promise<void>(resolve => requestAnimationFrame(() => resolve())),
  );
  expect(await page.getByTestId('host').innerHTML()).toBe(markup);
  await page.getByRole('button', {name: 'Hydrate', exact: true}).click();
  await expect(page.locator('output')).toHaveAttribute(
    'data-phase',
    'hydrated',
  );
  await expect(page.locator('output')).toHaveAttribute('data-errors', '0');
  await expect(page.getByTestId('host').getByRole('grid')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Sandbox keeps search input and navigation while switching languages', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${sandbox}/`);
  await expect(
    page.getByRole('heading', {name: 'Astryx 沙盒', exact: true}),
  ).toBeVisible();
  const field = page.getByRole('textbox').first();
  await field.fill('Home');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(page).toHaveTitle('Astryx Sandbox');
  await expect(field).toHaveValue('Home');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(page).toHaveTitle('Astryx 沙盒');
  await expect(field).toHaveValue('Home');
  await field.fill('移动端原型');
  await expect(
    page.getByRole('heading', {name: '移动端原型', exact: true}),
  ).toBeVisible();
  await page
    .getByRole('link')
    .filter({has: page.getByRole('heading', {name: '移动端原型', exact: true})})
    .click();
  await expect(page).toHaveURL(/mobile-prototypes/);
  await page.screenshot({path: info.outputPath('sandbox-chinese.png')});
  expect(errors).toEqual([]);
});

test('Sandbox hydrates a saved English choice before applying locale effects', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() =>
    localStorage.setItem('miyoo-docsite-locale', 'en'),
  );
  await page.goto(`${sandbox}/`);
  await expect(
    page.getByRole('heading', {name: 'Astryx Sandbox', exact: true}),
  ).toBeVisible();
  await expect(page).toHaveTitle('Astryx Sandbox');
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(
    page.getByRole('heading', {name: 'Astryx 沙盒', exact: true}),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe('phone Sandbox', () => {
  test.use({
    viewport: {width: 390, height: 844},
    isMobile: true,
    hasTouch: true,
    colorScheme: 'dark',
  });
  test('dark mode and navigation preserve a Chinese search across languages', async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${sandbox}/`);
    await page.getByRole('button', {name: '浅色模式', exact: true}).click();
    await page.getByRole('menuitem', {name: '深色', exact: true}).click();
    await expect(
      page.getByRole('button', {name: '深色模式', exact: true}),
    ).toBeVisible();
    const field = page.getByRole('textbox').first();
    await field.fill('卡片');
    await expect(
      page.getByRole('heading', {name: '卡片示例', exact: true}),
    ).toBeVisible();
    await page.locator('[data-language-switcher]:visible').first().click();
    await expect(
      page.getByRole('textbox', {name: 'Search', exact: true}),
    ).toHaveValue('卡片');
    await expect(
      page.getByRole('heading', {name: 'Card Examples', exact: true}),
    ).toBeVisible();
    await page.locator('[data-language-switcher]:visible').first().click();
    await page.getByRole('button', {name: '打开导航', exact: true}).click();
    await page.getByRole('button', {name: '关闭导航', exact: true}).click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(field).toHaveValue('卡片');
    await expect(
      page.getByRole('heading', {name: '卡片示例', exact: true}),
    ).toBeVisible();
    await page.screenshot({path: info.outputPath('sandbox-phone-dark.png')});
    expect(errors).toEqual([]);
  });
});
