#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Real-browser deterministic verification gate for `apps/miyoox-home` (miyoox.com):
 * 1. Serves `apps/miyoox-home/dist` on `127.0.0.1` with a random ephemeral port
 *    (SPA fallback to `index.html` for `/brand` etc.).
 * 2. Visits `/` and `/brand` at 390x844 (narrow mobile) and 1440x900 (desktop).
 * 3. Asserts zero horizontal overflow (`scrollWidth <= innerWidth + 1`).
 * 4. Inspects visible badge/pill elements for undeclared green computed colors
 *    (`alpha > 0.05 && g > r + 20 && g > b + 20`). `<canvas>` / shader regions
 *    are explicitly excluded.
 *
 * Self-test flags:
 *   --self-test-overflow     Injects a 480px element at 390px and confirms detection.
 *   --self-test-green-badge  Injects a green badge and confirms detection.
 */

import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {createServer} from 'node:http';
import {homedir} from 'node:os';
import {dirname, extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DEFAULT_DIST_DIR = join(ROOT, 'apps/miyoox-home/dist');

const ROUTES = ['/', '/brand'];
const VIEWPORTS = [
  {name: 'mobile-390x844', width: 390, height: 844},
  {name: 'desktop-1440x900', width: 1440, height: 900},
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
};

export function parseCssColor(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().toLowerCase();
  if (!s || s === 'transparent') return {r: 0, g: 0, b: 0, a: 0};

  const hex = s.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) {
      h = h
        .split('')
        .map(ch => ch + ch)
        .join('');
    }
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }

  const rgb = s.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/,
  );
  if (rgb) {
    return {
      r: Number(rgb[1]),
      g: Number(rgb[2]),
      b: Number(rgb[3]),
      a: rgb[4] === undefined ? 1 : Number(rgb[4]),
    };
  }

  return null;
}

export function isGreenDominantColor(
  raw,
  {minAlpha = 0.05, delta = 20} = {},
) {
  const parsed = typeof raw === 'string' ? parseCssColor(raw) : raw;
  if (!parsed) return false;
  return (
    parsed.a > minAlpha &&
    parsed.g > parsed.r + delta &&
    parsed.g > parsed.b + delta
  );
}

export function evaluateOverflow({scrollWidth, innerWidth, tolerance = 1}) {
  const overflowPx = Math.max(0, scrollWidth - innerWidth);
  return {
    ok: scrollWidth <= innerWidth + tolerance,
    overflowPx,
  };
}

export function createStaticServer(distDir) {
  const resolvedDist = resolve(distDir);
  const indexHtml = join(resolvedDist, 'index.html');

  const server = createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let pathname = decodeURIComponent(reqUrl.pathname);
    if (pathname === '/') pathname = '/index.html';

    const candidate = resolve(resolvedDist, `.${pathname}`);
    if (
      candidate !== resolvedDist &&
      !candidate.startsWith(`${resolvedDist}${sep}`)
    ) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    let filePath = candidate;
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      if (!extname(pathname)) {
        filePath = indexHtml;
      } else {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
    }

    try {
      const data = readFileSync(filePath);
      const mime =
        MIME_TYPES[extname(filePath).toLowerCase()] ||
        'application/octet-stream';
      res.writeHead(200, {'Content-Type': mime});
      res.end(data);
    } catch {
      res.writeHead(500);
      res.end('Internal server error');
    }
  });

  return server;
}

async function waitForStablePage(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

async function inspectPage(page, {route, viewport}) {
  const overflowData = await page.evaluate(() => {
    const innerWidth = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const offenders = [];

    function describeEl(el) {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : '';
      const cls =
        typeof el.className === 'string' && el.className.trim()
          ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
          : '';
      return `${tag}${id}${cls}`;
    }

    if (scrollWidth > innerWidth + 1) {
      const all = document.querySelectorAll('body *');
      for (const el of all) {
        if (el.tagName === 'CANVAS') continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const delta = Math.round((rect.right - innerWidth) * 100) / 100;
        if (delta > 1) {
          offenders.push({selector: describeEl(el), rightDelta: delta});
        }
      }
      offenders.sort((a, b) => b.rightDelta - a.rightDelta);
    }

    return {
      innerWidth,
      scrollWidth,
      offenders: offenders.slice(0, 10),
    };
  });

  const overflowResult = evaluateOverflow({
    scrollWidth: overflowData.scrollWidth,
    innerWidth: overflowData.innerWidth,
    tolerance: 1,
  });

  const rawBadges = await page.evaluate(() => {
    const selector =
      '[class*="badge"], [class*="pill"], .astryx-badge, [data-badge]';
    const els = document.querySelectorAll(selector);
    const items = [];

    function describeEl(el) {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : '';
      const cls =
        typeof el.className === 'string' && el.className.trim()
          ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
          : '';
      return `${tag}${id}${cls}`;
    }

    for (const el of els) {
      if (el.tagName === 'CANVAS' || el.closest('canvas')) continue;
      const style = getComputedStyle(el);
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        Number(style.opacity) === 0
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      items.push({
        selector: describeEl(el),
        text: (el.textContent || '').trim().slice(0, 40),
        backgroundColor: style.backgroundColor,
        color: style.color,
      });
    }
    return items;
  });

  const greenViolations = [];
  for (const badge of rawBadges) {
    if (isGreenDominantColor(badge.backgroundColor)) {
      greenViolations.push({
        route,
        viewport: viewport.name,
        selector: badge.selector,
        text: badge.text,
        property: 'backgroundColor',
        value: badge.backgroundColor,
      });
    }
    if (isGreenDominantColor(badge.color)) {
      greenViolations.push({
        route,
        viewport: viewport.name,
        selector: badge.selector,
        text: badge.text,
        property: 'color',
        value: badge.color,
      });
    }
  }

  return {
    overflow: overflowResult.ok
      ? null
      : {
          route,
          viewport: viewport.name,
          scrollWidth: overflowData.scrollWidth,
          innerWidth: overflowData.innerWidth,
          overflowPx: overflowResult.overflowPx,
          offenders: overflowData.offenders,
        },
    greenViolations,
    badgeCount: rawBadges.length,
  };
}

function findFallbackChromiumExecutable(env = process.env) {
  if (env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH && existsSync(env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)) {
    return env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }

  const cacheRoots = [
    env.PLAYWRIGHT_BROWSERS_PATH,
    join(homedir(), 'Library/Caches/ms-playwright'),
    join(homedir(), '.cache/ms-playwright'),
  ].filter(Boolean);

  for (const root of cacheRoots) {
    if (!existsSync(root)) continue;
    const dirs = readdirSync(root)
      .filter(name => /^chromium(?:_headless_shell)?-\d+$/.test(name))
      .sort()
      .reverse();
    for (const dir of dirs) {
      const candidates = [
        join(root, dir, 'chrome-headless-shell-mac-arm64/chrome-headless-shell'),
        join(root, dir, 'chrome-headless-shell-mac-x64/chrome-headless-shell'),
        join(root, dir, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'),
        join(root, dir, 'chrome-linux/chrome'),
      ];
      for (const candidate of candidates) {
        if (existsSync(candidate)) return candidate;
      }
    }
  }

  const systemCandidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ];
  for (const candidate of systemCandidates) {
    if (existsSync(candidate)) return candidate;
  }

  return null;
}

async function launchChromium(chromium) {
  try {
    return await chromium.launch({headless: true});
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (!/Executable doesn't exist/i.test(message)) throw err;
    const fallback = findFallbackChromiumExecutable();
    if (!fallback) throw err;
    return chromium.launch({headless: true, executablePath: fallback});
  }
}

async function runVerification({
  distDir = DEFAULT_DIST_DIR,
  selfTestOverflow = false,
  selfTestGreenBadge = false,
} = {}) {
  const indexHtml = join(distDir, 'index.html');
  if (!existsSync(distDir) || !existsSync(indexHtml)) {
    console.error(
      `❌ Missing build output at ${distDir}. Run: pnpm --filter @miyoo/miyoox-home build`,
    );
    process.exit(1);
  }

  const {chromium} = await import('playwright');
  const server = createStaticServer(distDir);
  await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  let browser;
  try {
    browser = await launchChromium(chromium);
    const context = await browser.newContext();
    const page = await context.newPage();

    if (selfTestOverflow) {
      await page.setViewportSize({width: 390, height: 844});
      await page.goto(`${baseUrl}/`, {waitUntil: 'domcontentloaded'});
      await waitForStablePage(page);
      await page.evaluate(() => {
        document.documentElement.style.overflowX = 'visible';
        document.body.style.overflowX = 'visible';
        const el = document.createElement('div');
        el.id = 'self-test-overflow-box';
        el.style.width = '480px';
        el.style.height = '24px';
        el.style.position = 'relative';
        el.textContent = 'overflow-probe';
        document.body.appendChild(el);
      });
      const res = await inspectPage(page, {
        route: '/',
        viewport: {name: 'mobile-390x844', width: 390, height: 844},
      });
      if (res.overflow) {
        console.log(
          `✓ Self-test overflow caught: scrollWidth=${res.overflow.scrollWidth} > innerWidth=${res.overflow.innerWidth} (offenders: ${res.overflow.offenders.map(o => `${o.selector} +${o.rightDelta}px`).join(', ')})`,
        );
        return 0;
      }
      console.error('❌ Self-test overflow FAILED: 480px element was not detected.');
      return 1;
    }

    if (selfTestGreenBadge) {
      await page.setViewportSize({width: 390, height: 844});
      await page.goto(`${baseUrl}/`, {waitUntil: 'domcontentloaded'});
      await waitForStablePage(page);
      await page.evaluate(() => {
        const el = document.createElement('span');
        el.id = 'self-test-green-badge';
        el.className = 'temp-status-badge';
        el.textContent = 'Live';
        el.style.display = 'inline-block';
        el.style.padding = '4px 8px';
        el.style.backgroundColor = 'rgb(34, 197, 94)';
        el.style.color = '#ffffff';
        document.body.appendChild(el);
      });
      const res = await inspectPage(page, {
        route: '/',
        viewport: {name: 'mobile-390x844', width: 390, height: 844},
      });
      if (res.greenViolations.length > 0) {
        const v = res.greenViolations[0];
        console.log(
          `✓ Self-test green badge caught: ${v.selector} ${v.property}=${v.value}`,
        );
        return 0;
      }
      console.error('❌ Self-test green badge FAILED: green badge was not detected.');
      return 1;
    }

    const overflowFailures = [];
    const greenFailures = [];
    let totalBadges = 0;

    for (const viewport of VIEWPORTS) {
      await page.setViewportSize({width: viewport.width, height: viewport.height});
      for (const route of ROUTES) {
        await page.goto(`${baseUrl}${route}`, {waitUntil: 'domcontentloaded'});
        await waitForStablePage(page);
        const res = await inspectPage(page, {route, viewport});
        totalBadges += res.badgeCount;
        if (res.overflow) overflowFailures.push(res.overflow);
        if (res.greenViolations.length > 0) {
          greenFailures.push(...res.greenViolations);
        }
      }
    }

    if (overflowFailures.length > 0 || greenFailures.length > 0) {
      console.error('❌ MiYoo home verify failed:\n');
      for (const f of overflowFailures) {
        const details = f.offenders
          .map(o => `${o.selector} (+${o.rightDelta}px)`)
          .join(', ');
        console.error(
          `  ✗ OVERFLOW ${f.route} [${f.viewport}]: scrollWidth=${f.scrollWidth} > innerWidth=${f.innerWidth} (+${f.overflowPx}px)${details ? ` — ${details}` : ''}`,
        );
      }
      for (const g of greenFailures) {
        console.error(
          `  ✗ GREEN_BADGE ${g.route} [${g.viewport}]: ${g.selector} "${g.text}" ${g.property}=${g.value}`,
        );
      }
      return 1;
    }

    console.log(
      `✓ MiYoo home verify: OK (${ROUTES.join(', ')} × ${VIEWPORTS.map(v => v.name).join(', ')}; 0 overflow, 0 undeclared green badges across ${totalBadges} visible badge/pill elements; canvas/shader excluded).`,
    );
    return 0;
  } finally {
    await browser?.close();
    await new Promise(resolveClose => server.close(resolveClose));
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const exitCode = await runVerification({
    selfTestOverflow: args.has('--self-test-overflow'),
    selfTestGreenBadge: args.has('--self-test-green-badge'),
  });
  process.exit(exitCode);
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
