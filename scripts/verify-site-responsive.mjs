#!/usr/bin/env node
// Copyright (c) MiYoo.

/**
 * Reusable cross-site mobile responsive & overflow verification script.
 *
 * Usage:
 *   node scripts/verify-site-responsive.mjs --url http://127.0.0.1:4173 --routes /,/brand
 *   node scripts/verify-site-responsive.mjs --dist apps/miyoox-home/dist --routes /,/brand
 *   node scripts/verify-site-responsive.mjs --dist apps/miyoox-home/dist --self-test-overflow
 *
 * Viewports: 375x812, 390x844, 768x1024, 1280x800
 * Assertions:
 * - Zero horizontal overflow (`scrollWidth <= clientWidth + 1`)
 * - Core headings (`h1`) and primary CTAs not clipped past right edge
 * - Zero `console.error` and zero `pageerror`
 */

import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {createServer} from 'node:http';
import {homedir} from 'node:os';
import {extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

export const RESPONSIVE_VIEWPORTS = [
  {name: '375x812', width: 375, height: 812},
  {name: '390x844', width: 390, height: 844},
  {name: '768x1024', width: 768, height: 1024},
  {name: '1280x800', width: 1280, height: 800},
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
  '.mp4': 'video/mp4',
};

export function evaluateOverflow({scrollWidth, clientWidth, tolerance = 1}) {
  const overflowPx = Math.max(0, scrollWidth - clientWidth);
  return {
    ok: scrollWidth <= clientWidth + tolerance,
    overflowPx,
  };
}

function createStaticServer(distDir) {
  const resolvedDist = resolve(distDir);
  const indexHtml = join(resolvedDist, 'index.html');

  return createServer((req, res) => {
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
      const nestedIndex = join(filePath, 'index.html');
      if (existsSync(nestedIndex)) {
        filePath = nestedIndex;
      } else if (!extname(pathname) && existsSync(indexHtml)) {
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
}

function parseArgs(argv) {
  const urls = [];
  let routes = ['/'];
  let distDir = null;
  let selfTestOverflow = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--url' && argv[i + 1]) {
      urls.push(
        ...argv[++i]
          .split(',')
          .map(s => s.trim())
          .filter(Boolean),
      );
    } else if (arg === '--routes' && argv[i + 1]) {
      routes = argv[++i]
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    } else if (arg === '--dist' && argv[i + 1]) {
      distDir = argv[++i];
    } else if (arg === '--self-test-overflow') {
      selfTestOverflow = true;
    }
  }

  return {urls, routes, distDir, selfTestOverflow};
}

async function waitForStable(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

async function inspectViewport(page, {url, viewport, selfTestOverflow}) {
  const consoleErrors = [];
  const pageErrors = [];
  const onConsole = msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  };
  const onPageError = err => pageErrors.push(String(err));

  page.on('console', onConsole);
  page.on('pageerror', onPageError);

  try {
    await page.setViewportSize({width: viewport.width, height: viewport.height});
    await page.goto(url, {waitUntil: 'domcontentloaded', timeout: 30000});
    await waitForStable(page);

    if (selfTestOverflow && viewport.width <= 390) {
      await page.evaluate(() => {
        const el = document.createElement('div');
        el.id = 'miyoo-self-test-overflow';
        el.setAttribute('data-primary-cta', 'true');
        el.style.position = 'fixed';
        el.style.top = '0';
        el.style.left = '0';
        el.style.width = '520px';
        el.style.height = '10px';
        el.textContent = 'overflow-probe';
        document.documentElement.appendChild(el);
      });
    }

    const report = await page.evaluate(() => {
      const clientWidth = document.documentElement.clientWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      const offenders = [];

      function describe(el) {
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : '';
        const cls =
          typeof el.className === 'string' && el.className.trim()
            ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
            : '';
        return `${tag}${id}${cls}`;
      }

      if (scrollWidth > clientWidth + 1) {
        for (const el of document.querySelectorAll('body *')) {
          if (el.tagName === 'CANVAS') continue;
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const delta = Math.round((rect.right - clientWidth) * 100) / 100;
          if (delta > 1) {
            offenders.push({selector: describe(el), rightDelta: delta});
          }
        }
        offenders.sort((a, b) => b.rightDelta - a.rightDelta);
      }

      const clipped = [];
      const keySelectors = 'h1, [data-primary-cta], a.btn-primary, button.btn-primary';
      for (const el of document.querySelectorAll(keySelectors)) {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.right > clientWidth + 1.5) {
          clipped.push({
            selector: describe(el),
            text: (el.textContent || '').trim().slice(0, 40),
            rightDelta: Math.round((rect.right - clientWidth) * 100) / 100,
          });
        }
      }

      return {
        clientWidth,
        scrollWidth,
        offenders: offenders.slice(0, 5),
        clipped: clipped.slice(0, 5),
      };
    });

    const overflow = evaluateOverflow({
      scrollWidth: report.scrollWidth,
      clientWidth: report.clientWidth,
    });

    return {
      url,
      viewport: viewport.name,
      overflowOk: overflow.ok,
      overflowPx: overflow.overflowPx,
      offenders: report.offenders,
      clipped: report.clipped,
      consoleErrors,
      pageErrors,
      ok:
        overflow.ok &&
        report.clipped.length === 0 &&
        consoleErrors.length === 0 &&
        pageErrors.length === 0,
    };
  } finally {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
  }
}

function findFallbackChromiumExecutable(env = process.env) {
  if (
    env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH &&
    existsSync(env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)
  ) {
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
  return undefined;
}

async function main() {
  const {urls, routes, distDir, selfTestOverflow} = parseArgs(
    process.argv.slice(2),
  );

  if (!distDir && urls.length === 0) {
    console.error(
      'Usage: node scripts/verify-site-responsive.mjs (--url <http://...> | --dist <dir>) [--routes /,/brand] [--self-test-overflow]',
    );
    process.exit(1);
  }

  let server = null;
  let targetUrls = [];

  if (distDir) {
    if (!existsSync(distDir)) {
      console.error(`❌ dist directory not found: ${distDir}`);
      process.exit(1);
    }
    server = createStaticServer(distDir);
    await new Promise(resolveListen =>
      server.listen(0, '127.0.0.1', resolveListen),
    );
    const addr = server.address();
    const base = `http://127.0.0.1:${addr.port}`;
    targetUrls = routes.map(r => `${base}${r.startsWith('/') ? r : `/${r}`}`);
  } else {
    for (const u of urls) {
      if (routes.length > 1 || (routes.length === 1 && routes[0] !== '/')) {
        const cleanBase = u.replace(/\/$/, '');
        for (const r of routes) {
          targetUrls.push(`${cleanBase}${r.startsWith('/') ? r : `/${r}`}`);
        }
      } else {
        targetUrls.push(u);
      }
    }
  }

  const {chromium} = await import('playwright');
  const executablePath = findFallbackChromiumExecutable();
  const browser = await chromium.launch(
    executablePath ? {executablePath} : undefined,
  );
  const failures = [];

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    for (const url of targetUrls) {
      for (const viewport of RESPONSIVE_VIEWPORTS) {
        const res = await inspectViewport(page, {
          url,
          viewport,
          selfTestOverflow,
        });
        if (!res.ok) {
          failures.push(res);
          console.error(
            `✗ ${res.url} @ ${res.viewport}: overflow=${res.overflowPx}px clipped=${res.clipped.length} consoleErrors=${res.consoleErrors.length} pageErrors=${res.pageErrors.length}`,
          );
          if (res.offenders.length > 0) {
            console.error(`    offenders: ${JSON.stringify(res.offenders)}`);
          }
          if (res.clipped.length > 0) {
            console.error(`    clipped: ${JSON.stringify(res.clipped)}`);
          }
          if (res.consoleErrors.length > 0) {
            console.error(`    console: ${res.consoleErrors.join(' | ')}`);
          }
          if (res.pageErrors.length > 0) {
            console.error(`    pageerror: ${res.pageErrors.join(' | ')}`);
          }
        } else {
          console.log(`✓ ${res.url} @ ${res.viewport}: 0 overflow, 0 clipped, 0 errors`);
        }
      }
    }
  } finally {
    await browser.close();
    if (server) {
      await new Promise(resolveClose => server.close(resolveClose));
    }
  }

  if (selfTestOverflow) {
    if (failures.some(f => f.overflowPx > 0 || f.clipped.length > 0)) {
      console.log('✓ Self-test overflow/clipping detection passed (injected 520px probe was caught).');
      process.exit(0);
    }
    console.error('❌ Self-test failed: injected overflow/clipping was NOT caught.');
    process.exit(1);
  }

  if (failures.length > 0) {
    process.exit(1);
  }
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
