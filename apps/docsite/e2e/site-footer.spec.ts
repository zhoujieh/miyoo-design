// Copyright (c) MiYoo.

import {readFileSync} from 'node:fs';
import path from 'node:path';
import {expect, test, type Page} from '@playwright/test';

const channels = [
  ['GitHub', 'https://github.com/zhoujieh'],
  ['X', 'https://x.com/Nickolas_Jee'],
  ['小红书', 'https://xhslink.cn/o/AVqwQrfswZL'],
] as const;

const socialNav = (page: Page) =>
  page.getByRole('navigation', {name: 'MiYoo 社交渠道'});
const qrCard = (page: Page) =>
  page.getByRole('dialog', {name: '微信公众号', exact: true});

async function openFooter(page: Page) {
  await page.goto('/');
  await socialNav(page).scrollIntoViewIfNeeded();
}

async function checkChannels(page: Page) {
  const nav = socialNav(page);
  await expect(nav.getByRole('link')).toHaveCount(3);
  await expect(nav.getByRole('button')).toHaveCount(1);
  for (const [name, href] of channels) {
    const link = nav.getByRole('link', {name, exact: true});
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  await expect(
    nav.getByRole('button', {name: '微信公众号', exact: true}),
  ).toBeVisible();
  const footer = page.getByRole('contentinfo');
  await expect(
    footer.getByRole('link', {name: /^(米由设计|MiYoo Design)$/}),
  ).toHaveAttribute('href', '/');
  await expect(footer.locator('a[href="/legal"]')).toBeVisible();
  await expect(
    footer.getByRole('link', {name: '湘ICP备2026024787号-2'}),
  ).toHaveAttribute('href', 'https://beian.miit.gov.cn/');
  await expect(
    footer.getByRole('link', {name: '湘公网安备43072602000277号'}),
  ).toHaveAttribute(
    'href',
    `${'https://beian.mps.gov.cn/'}#/query/webSearch?code=43072602000277`,
  );
  await expect(
    footer.getByText(/©\d{4} (米由设计|MiYoo Design)/),
  ).toBeVisible();
}

async function checkQr(page: Page) {
  const image = qrCard(page).getByRole('img', {name: '微信公众号二维码'});
  await expect(image).toBeVisible();
  await expect
    .poll(() =>
      image.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth,
      ),
    )
    .toBe(430);
  expect(
    await image.evaluate((img: HTMLImageElement) => ({
      width: img.naturalWidth,
      height: img.naturalHeight,
    })),
  ).toEqual({width: 430, height: 430});
  const rect = await image.boundingBox();
  expect(rect).not.toBeNull();
  if (!rect) {
    throw new Error('QR image has no rendered bounds');
  }
  expect(rect.width).toBeCloseTo(rect.height, 0);
  expect(await image.getAttribute('src')).toBe('/images/miyoo-wechat-qr.jpg');
  const response = await page.request.get('/images/miyoo-wechat-qr.jpg');
  expect(response.ok()).toBe(true);
  expect(
    (await response.body()).equals(
      readFileSync(
        path.resolve(__dirname, '../public/images/miyoo-wechat-qr.jpg'),
      ),
    ),
  ).toBe(true);
  const card = await qrCard(page).boundingBox();
  const viewport = page.viewportSize();
  if (!card || !viewport) {
    throw new Error('QR card has no rendered viewport bounds');
  }
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(viewport.width);
}

test('desktop hover, transfer to QR, leave and Escape use the shared hover card', async ({
  page,
}, testInfo) => {
  await openFooter(page);
  await checkChannels(page);
  const trigger = socialNav(page).getByRole('button', {
    name: '微信公众号',
    exact: true,
  });
  await trigger.hover();
  await expect(qrCard(page)).toBeVisible();
  await checkQr(page);
  await qrCard(page).getByRole('img').hover();
  await page.screenshot({path: testInfo.outputPath('footer-desktop-qr.png')});
  // Stay beyond the shared hide delay to catch premature dismissal in the gap.
  await page.waitForTimeout(400);
  await expect(qrCard(page)).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(qrCard(page)).toBeHidden();
  await trigger.hover();
  await expect(qrCard(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(qrCard(page)).toBeHidden();
});

test('keyboard focus opens the QR and Escape closes it without trapping focus', async ({
  page,
}) => {
  await openFooter(page);
  const trigger = socialNav(page).getByRole('button', {
    name: '微信公众号',
    exact: true,
  });
  await socialNav(page).getByRole('link', {name: 'X', exact: true}).focus();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(qrCard(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(qrCard(page)).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    socialNav(page).getByRole('link', {name: '小红书', exact: true}),
  ).toBeFocused();
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of [320, 390]) {
    test.describe(`touch ${width}px ${colorScheme}`, () => {
      test.use({
        viewport: {width, height: 844},
        isMobile: true,
        hasTouch: true,
        colorScheme,
      });
      test('four channels fit, tapping opens, QR stays open, outside tap and Escape dismiss', async ({
        page,
      }, testInfo) => {
        await openFooter(page);
        await checkChannels(page);
        const nav = socialNav(page);
        const buttons = await nav.locator('a,button').evaluateAll(es =>
          es.map(el => {
            const rect = el.getBoundingClientRect();
            return {
              x: rect.x,
              right: rect.right,
              y: rect.y,
              height: rect.height,
            };
          }),
        );
        expect(buttons).toHaveLength(4);
        for (const button of buttons) {
          expect(button.x).toBeGreaterThanOrEqual(0);
          expect(button.right).toBeLessThanOrEqual(width);
          expect(button.y).toBeCloseTo(buttons[0].y, 0);
        }
        const trigger = nav.getByRole('button', {
          name: '微信公众号',
          exact: true,
        });
        await trigger.tap();
        await expect(qrCard(page)).toBeVisible();
        await checkQr(page);
        await qrCard(page).getByRole('img').tap();
        await expect(qrCard(page)).toBeVisible();
        await page.screenshot({path: testInfo.outputPath('footer-qr.png')});
        await page
          .getByRole('contentinfo')
          .getByText(/©\d{4} (米由设计|MiYoo Design)/)
          .tap();
        await expect(qrCard(page)).toBeHidden();
        await trigger.tap();
        await expect(qrCard(page)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(qrCard(page)).toBeHidden();
      });
    });
  }
}

test('desktop dark theme keeps the four channels aligned at narrow and wide widths', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({colorScheme: 'dark'});
  for (const width of [769, 1024, 1440]) {
    await page.setViewportSize({width, height: 1000});
    await openFooter(page);
    await checkChannels(page);
    const controls = await socialNav(page)
      .locator('a,button')
      .evaluateAll(es =>
        es.map(el => {
          const rect = el.getBoundingClientRect();
          return {
            left: rect.left,
            right: rect.right,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          };
        }),
      );
    for (const control of controls) {
      expect(control.left).toBeGreaterThanOrEqual(0);
      expect(control.right).toBeLessThanOrEqual(width);
      expect(control.top).toBeCloseTo(controls[0].top, 0);
      expect(control.width).toBeCloseTo(controls[0].width, 0);
      expect(control.height).toBeCloseTo(controls[0].height, 0);
    }
  }
  await socialNav(page)
    .getByRole('button', {name: '微信公众号', exact: true})
    .hover();
  await checkQr(page);
  await page.screenshot({
    path: testInfo.outputPath('footer-desktop-dark-qr.png'),
  });
});
