// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file Build the isolated MiYoo preview as one authenticated HTML response.
 * @input Generated docsite registries, built workspace packages, and TypeScript.
 * @output apps/docsite/public/miyoo-preview.html with its runtime/CSS/compiler inline.
 * @position Production preview transport; the existing nonce and sandbox remain intact.
 */

import {build} from 'vite';
import react from '@vitejs/plugin-react';
import {replaceScript, replaceCss} from 'vite-plugin-singlefile';
import {transform} from 'esbuild';
import ts from 'typescript';
import {astryxStylex} from '../packages/build/dist/vite.mjs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {Script} from 'node:vm';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import stylexResolution from './stylex-module-resolution.cjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = path.join(root, 'apps/docsite');
const outDir = path.join(root, 'node_modules/.cache/miyoo-preview');
const require = createRequire(path.join(root, 'package.json'));

// Lexical's source export contains declare fields; use its built browser entry,
// just as the existing Sandbox build does.
function lexicalDist() {
  try {
    let directory = path.dirname(require.resolve('lexical'));
    while (path.basename(directory) !== 'lexical') {
      const parent = path.dirname(directory);
      if (parent === directory) return;
      directory = parent;
    }
    return path.join(directory, 'dist/Lexical.mjs');
  } catch {
    return;
  }
}

await build({
  configFile: false,
  root: path.join(appDir, 'preview'),
  publicDir: false,
  base: '/',
  mode: 'production',
  cacheDir: path.join(root, 'node_modules/.vite-miyoo-preview'),
  plugins: [
    ...astryxStylex({
      stylexOptions: {
        dev: false,
        runtimeInjection: false,
        treeshakeCompensation: true,
        classNamePrefix: 'p',
        babelConfig: {babelrc: false, configFile: false},
        aliases: {
          '@astryxdesign/core/theme/tokens.stylex': [
            path.join(appDir, 'node_modules/@astryxdesign/core/src/theme/tokens.stylex.ts'),
          ],
        },
        unstable_moduleResolution: stylexResolution.stylexModuleResolution,
      },
      stylexPrefix: 'x',
    }),
    react({babel: {babelrc: false, configFile: false}}),
    {
      name: 'miyoo-preview-no-runtime-chunks',
      generateBundle(_options, bundle) {
        for (const output of Object.values(bundle)) {
          if (output.type !== 'chunk') continue;
          // Rolldown can retain an inlined self-reference in dynamicImports.
          // Validate both external chunk metadata and the emitted JS syntax.
          const external = [...output.imports, ...output.dynamicImports]
            .filter(file => file !== output.fileName);
          if (external.length) {
            throw new Error(`Preview still requests external chunks: ${external.join(', ')}`);
          }
          const source = ts.createSourceFile(output.fileName, output.code,
            ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
          let imports = false;
          const visit = node => {
            if (ts.isImportDeclaration(node) ||
                (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)) {
              imports = true;
            }
            ts.forEachChild(node, visit);
          };
          visit(source);
          if (imports || source.parseDiagnostics.length) {
            throw new Error('The inline preview runtime has imports or invalid JavaScript');
          }
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.join(appDir, 'src'),
      '@babel/runtime': path.join(appDir, 'node_modules/@babel/runtime'),
      '@astryx-docs/demo-content': path.join(appDir, 'src/templateDemoContent/demoContent.tsx'),
      ...(lexicalDist() ? {lexical: lexicalDist()} : {}),
    },
  },
  // The Next PostCSS config scans the whole docsite and inherits next/babel.
  // This entry uses the Vite StyleX plugin above, which extracts its own graph.
  css: {postcss: {plugins: []}},
  build: {
    outDir,
    write: true,
    emptyOutDir: true,
    cssCodeSplit: false,
    modulePreload: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    sourcemap: false,
    rollupOptions: {output: {codeSplitting: false, format: 'iife'}},
  },
});

// Astryx extracts and separates StyleX layers in writeBundle. Inline only
// AFTER that hook has finished, including the stylesheet it adds to the HTML.
let html = await readFile(path.join(outDir, 'index.html'), 'utf8');
function resolveSourceCommit() {
  const envCommit = process.env.GITHUB_SHA?.trim();
  if (envCommit && /^[a-f0-9]{40}$/i.test(envCommit)) {
    return envCommit.toLowerCase();
  }
  try {
    const gitCommit = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (/^[a-f0-9]{40}$/i.test(gitCommit)) {
      return gitCommit.toLowerCase();
    }
  } catch {
    // Ignore when building outside a git checkout.
  }
  return undefined;
}

// Add document metadata before embedding registry examples: those JavaScript
// strings can themselves contain a literal closing head tag.
const sourceCommit = resolveSourceCommit();
if (sourceCommit) {
  html = html.replace('</head>', `<meta name="miyoo-preview-commit" content="${sourceCommit}" /></head>`);
}
const tags = [...html.matchAll(/<(?:script|link)\b[^>]*>/gi)].map(match => match[0]);
for (const tag of tags) {
  const script = /^<script\b/i.test(tag);
  if (!script && !/rel=["']stylesheet["']/i.test(tag)) continue;
  const url = tag.match(/(?:src|href)=["']([^"']+)["']/i)?.[1];
  if (!url) continue;
  if (!script && url.startsWith('https://fonts.googleapis.com/')) continue;
  if (/^(?:[a-z]+:)?\/\//i.test(url)) throw new Error(`Unexpected preview asset: ${url}`);
  const relative = url.replace(/^\//, '').replace(/^\.\//, '');
  const file = path.resolve(outDir, relative);
  if (!file.startsWith(`${outDir}${path.sep}`)) throw new Error('Preview asset escaped its output directory');
  const code = await readFile(file, 'utf8');
  // modulePreload is already disabled. The optional loader-removal heuristic
  // would mistake this application's first IIFE for Vite's preload shim.
  html = script ? replaceScript(html, relative, code, false) : replaceCss(html, relative, code);
}
const marker = /<script\s+data-preview-typescript(?:="")?\s*>\s*<\/script>/;
if (!marker.test(html)) throw new Error('Missing inline compiler marker');
const [compiler, cookieGuard] = await Promise.all([
  readFile(path.join(appDir, 'public/vendor/typescript.js'), 'utf8'),
  readFile(path.join(appDir, 'src/app/playground/preview/cookieCompatibility.js'), 'utf8'),
]);
const {code: compactCompiler} = await transform(compiler, {
  loader: 'js', minify: true, legalComments: 'inline', target: 'es2020',
});
const inlineScript = `${cookieGuard}\n${compactCompiler}`.replace(/<\/script/gi, '<\\/script');
// A callback avoids interpreting dollar sequences inside the compiler source.
html = html.replace(marker, () => `<script data-preview-typescript>${inlineScript}</script>`);
// Check the final HTML too: an inlining helper must not strip the runner's
// wrapper or accidentally end a script while escaping embedded source text.
const inlineScripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (inlineScripts.length !== 2) throw new Error('Expected compiler and runtime scripts');
for (const [index, match] of inlineScripts.entries()) {
  new Script(match[1], {filename: `miyoo-preview-inline-${index}.js`});
}
// Registry examples contain HTML as JavaScript strings. Inspect document
// markup without script bodies so examples are not mistaken for asset tags.
const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>');
if (/<script\b[^>]*\bsrc\s*=/i.test(markup)) {
  throw new Error('The preview contains an external script URL');
}
for (const tag of markup.matchAll(/<link\b[^>]*>/gi)) {
  if (!/rel=["']stylesheet["']/i.test(tag[0])) continue;
  const href = tag[0].match(/href=["']([^"']+)["']/i)?.[1];
  if (!href || new URL(href).origin !== 'https://fonts.googleapis.com') {
    throw new Error('The preview contains a protected external stylesheet');
  }
}

await mkdir(path.join(appDir, 'public'), {recursive: true});
await writeFile(path.join(appDir, 'public/miyoo-preview.html'), html);
console.log(`MiYoo isolated preview: ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(1)} MB, runtime and compiler inline.`);
