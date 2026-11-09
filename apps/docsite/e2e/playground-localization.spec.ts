// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {expect, test} from '@playwright/test';

type MonacoWindow = Window & {monaco: typeof import('monaco-editor')};

test('official Chinese editor menus keep code and undo history across live language switches', async ({
  page,
}, info) => {
  await page.goto('/playground?template=ai-chat-landing');
  await page.waitForFunction(
    () =>
      (window as unknown as MonacoWindow).monaco?.editor.getModels().length > 0,
  );
  const original = await page.evaluate(() =>
    (window as unknown as MonacoWindow).monaco.editor.getModels()[0].getValue(),
  );
  await page
    .locator('.monaco-editor .view-lines')
    .first()
    .click({button: 'right'});
  await expect(page.getByRole('menuitem', {name: /格式化文档/})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const m = (window as unknown as MonacoWindow).monaco.editor.getModels()[0];
    m.pushStackElement();
    m.pushEditOperations(
      [],
      [
        {
          range: {
            startLineNumber: 1,
            startColumn: 1,
            endLineNumber: 1,
            endColumn: 1,
          },
          text: '// Home 用户输入\n',
        },
      ],
      () => null,
    );
    m.pushStackElement();
  });
  const edited = await page.evaluate(() =>
    (window as unknown as MonacoWindow).monaco.editor.getModels()[0].getValue(),
  );
  await page.locator('[data-language-switcher]:visible').first().click();
  await expect(
    page.getByRole('button', {name: 'Export', exact: true}),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      (window as unknown as MonacoWindow).monaco.editor
        .getModels()[0]
        .getValue(),
    ),
  ).toBe(edited);
  await page.locator('[data-language-switcher]:visible').first().click();
  await page.evaluate(() =>
    (window as unknown as MonacoWindow).monaco.editor.getModels()[0].undo(),
  );
  expect(
    await page.evaluate(() =>
      (window as unknown as MonacoWindow).monaco.editor
        .getModels()[0]
        .getValue(),
    ),
  ).toBe(original);
  await page.screenshot({path: info.outputPath('playground-chinese.png')});
});

test('export labels switch while share URLs and user theme names remain original', async ({
  page,
}, info) => {
  await page.goto('/playground?template=ai-chat-landing');
  // The editor canonicalizes its initial URL after the normal code debounce.
  await expect(page).toHaveURL(/#code=.+/);
  await page.getByRole('button', {name: '导出', exact: true}).click();
  await expect(page.getByText('导出主题文件', {exact: true})).toBeVisible();
  const field = page.getByRole('textbox', {name: '主题名称', exact: true});
  await field.fill('Home用户主题');
  const url = await page
    .getByRole('textbox', {name: '分享链接', exact: true})
    .inputValue();
  await page.locator('[data-language-switcher]:visible').first().click();
  await page.getByRole('button', {name: 'Export', exact: true}).click();
  await expect(
    page.getByRole('textbox', {name: 'Theme name', exact: true}),
  ).toHaveValue('Home用户主题');
  await expect(
    page.getByRole('textbox', {name: 'Share URL', exact: true}),
  ).toHaveValue(url);
  await page.locator('[data-language-switcher]:visible').first().click();
  await page.getByRole('button', {name: '导出', exact: true}).click();
  await expect(field).toHaveValue('Home用户主题');
  await page.screenshot({
    path: info.outputPath('playground-export-chinese.png'),
  });
});

test('an initial English choice loads official English menus', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('miyoo-docsite-locale', 'en'),
  );
  await page.goto('/playground?template=ai-chat-landing');
  await page.waitForFunction(
    () =>
      (window as unknown as MonacoWindow).monaco?.editor.getModels().length > 0,
  );
  await page
    .locator('.monaco-editor .view-lines')
    .first()
    .click({button: 'right'});
  await expect(
    page.getByRole('menuitem', {name: /Format Document/}),
  ).toBeVisible();
});
