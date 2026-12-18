// Static, non-executing helpers for MiYoo's localization inventory.
// TypeScript is already a docsite devDependency; no new runtime dependency.
import ts from 'typescript';
import {scanRenderedMarkdown} from './rendered-markdown.mjs';
import {readFileSync, existsSync} from 'node:fs';
import {dirname, resolve, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

export const normalize = value => typeof value === 'string'
  ? value.replace(/\s+/g, ' ').trim() : '';

const technicalValues = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../src/lib/i18n/preserved-technical-values.json'), 'utf8'));
const technicalNames = new Set([
  ...technicalValues,
  'React', 'Next.js', 'TypeScript', 'JavaScript', 'CSS', 'HTML', 'StyleX',
  'Tailwind', 'GitHub', 'MiYoo', 'Astryx', 'API', 'CLI', 'MCP', 'Vercel',
  'Storybook', 'Virtual DOM', 'markdown', 'canvas-editor', 'Astryx CLI', 'npm', 'pnpm', 'Inter', 'Roboto', 'DM Sans', 'Figtree', 'Poppins',
  'IBM Plex Sans', 'Source Sans', 'Noto Sans', 'S', 'M', 'L', 'XL', 'XXL', 'px', 'rem', 'em', 's', 'Aa', 'X',
  'Android', 'Linux', 'macOS', 'Windows', 'UTC', 'APAC', 'EMEA', 'AMER', 'ARR', 'MRR',
  'EN', 'FR', 'ISO', 'SMS', 'CDN', 'CSV', 'CTA', 'CVC', 'DAU / MAU', 'USD', 'ZIP',
  'GPT-4o', 'GraphQL', 'SolidJS', 'Next.js 15', 'A-Z', 'COLORFUL',
  'iPhone 15 · Safari', 'MacBook Pro · Chrome', 'SEV1', 'SEV2', 'SEV3', '18K',
  'edge-cdn', '2.4 MB', 'Button (onClick)', 'src',
  'iOS', 'Safari', 'Chrome', 'MMLU-Pro', 'lg', 'xsm', 'sm', 'md',
  'Node.js 18+', 'p99', 'SSO / SAML', 'SW1A 1AA', 'xds',
  'v1', 'v2', 'v2.4.0', 'v2.14.0', 'Z-A', 'none',
  'Next.js + StyleX', 'Next.js + Tailwind', 'Popover + Layout + Switch',
  'Popover API', '`Popover` API', 'AstryxCodemodApi', 'GapReportHandlerContext',
  'aliases', 'args', 'boolean', 'category', 'command', 'context', 'default', 'deprecated',
  'examples', 'keywords', 'returns', 'string', 'string[]', 'summary', 'usage', 'ERR_VERSIONS_UNAVAILABLE',
  'astryx-theme', 'xds', 'p99',
]);
const componentRegistryPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/generated/componentRegistry.ts',
);
if (existsSync(componentRegistryPath)) {
  const componentRegistry = readFileSync(componentRegistryPath, 'utf8');
  const groups = readStaticValue(componentRegistry, 'components', componentRegistryPath);
  // Only exported component identifiers are technical names. Nested anatomy
  // names and labels are user-facing prose, not API declarations.
  for (const entries of Object.values(groups)) for (const component of entries) {
    for (const key of ['name', 'moduleName', 'directory']) {
      if (typeof component[key] === 'string') technicalNames.add(component[key]);
    }
  }
}
const originalNames = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../src/lib/i18n/preserved-names.json'), 'utf8'));
const samplePeople = new Set(originalNames.people);
const sampleBrands = new Set(originalNames.brands);
const fontNames = new Set(originalNames.fonts);
const literal = `(?:'(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*"|true|false|null|undefined|[+-]?\\d+(?:\\.\\d+)?)`;
const literalUnion = new RegExp(`^${literal}(?:\\s*\\|\\s*${literal})+$`);
const genericFonts = new Set(['serif', 'sans-serif', 'monospace', 'cursive',
  'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace']);

/** Return a reason only for an entirely technical value, never a prose prefix. */
export function exclusionReason(value) {
  const s = normalize(value);
  if (!s) return 'empty';
  if (!/[A-Za-z]/.test(s)) return 'non-English';
  if (['cancel', 'ok', 'OK'].includes(s)) return null;
  if (/^#[\da-f]{3,8}$/i.test(s)) return 'CSS-color';
  if (/^[\w./-]+\.(?:tsx?|jsx?|mjs|cjs|css|json|md|txt|ya?ml)$/.test(s)) return 'filename';
  if (/^[A-Za-z]$/.test(s)) return 'single-letter-token';
  if (sampleBrands.has(s)) return 'sample-brand-name';
  if (fontNames.has(s)) return 'font-name';
  if (samplePeople.has(s)) return 'sample-person-name';
  if (technicalNames.has(s)) return 'technical-name';
  if (/^'[A-Za-z_$][\w$.-]*'$/.test(s)) return 'code-literal';
  if (/^[@#][\w.-]+$/.test(s)) return s.startsWith('@') ? 'user-handle' : 'hashtag';
  if (/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(s)) return 'email-address';
  if (/^(?:[\w.+-]+@[\w.-]+\.[A-Za-z]{2,})(?:\s+[\w.+-]+@[\w.-]+\.[A-Za-z]{2,})+$/.test(s)) return 'email-addresses';
  if (/^[A-Z]\d[A-Z] \d[A-Z]\d$/i.test(s)) return 'postal-code';
  if (/^https?:\/\/?$/.test(s)) return 'URL';
  if (/^[A-Za-z][A-Za-z0-9]*\/$/.test(s) && s.includes('/')) return 'path';
  if (/^[\w./-]+\/$/.test(s) && s.includes('/')) return 'path';
  if (/^v\d+(?:\.\d+){1,3}$/.test(s)) return 'version';
  if (/^W\d{1,2}$/.test(s)) return 'week-number';
  if (/^no[A-Z][A-Za-z0-9]*$/.test(s)) return 'identifier';
  if (/^[\w./-]+\/$/.test(s) && s.includes('/')) return 'path';
  if (/^[a-z][A-Za-z0-9]*(?:\[\]\.[A-Za-z0-9]+)*$/.test(s) && /[A-Z]/.test(s)) return 'identifier';
  if (/^(?:\[[^\]]+\]\([^)]*\))$/.test(s)) return 'link';
  if (/^\([^)]*\|[^)]*\)\[\]$/.test(s)) return 'TypeScript-type';
  if (/^(?:[A-Z][A-Za-z0-9]*\[\])+$/.test(s)) return 'TypeScript-type';
  if (/^[A-Za-z][A-Za-z0-9]*(?:\[\]\.[A-Za-z][A-Za-z0-9]*)+$/.test(s)) return 'field-path';
  if (/^[A-Z][A-Za-z0-9]*(?:\s*\+\s*[A-Z][A-Za-z0-9]*)+$/.test(s)) return 'API-composition';
  if (/^\{[^{}]+\}(?:\[\])*$/.test(s) && /[:;?]/.test(s)) return 'TypeScript-object';
  if (/^@[^\s]+\s*\+\s*@[^\s]+$/.test(s)) return 'package-name';
  if (/^@[\w.-]+\/[\w./{}*-]+$/.test(s)) return 'package-name';
  if (/^inset\s+\d+px\b[\s\S]*rgba\([\d., ]+\)$/.test(s)) return 'CSS-shadow';
  if (/^[A-Za-z_$][\w$.-]*=(?:[\w.-]+|"[^"]*"|["'])$/.test(s)) return 'code-assignment';
  if (/^[⌘⇧⌥⌃⌫⌦⇪]+[A-Za-z0-9]$/.test(s)) return 'keyboard-shortcut';
  if (/^\(GMT[+-]\d{2}:\d{2}\) UTC$/.test(s)) return 'timezone';
  if (/^(?:[\w-]+\.)+[A-Za-z]{2,}(?:\/[\w./?#=&%-]*)?$/.test(s)) return 'URL';
  if (/^[~≈]?[+-]?(?:\d+\.?\d*|\.\d+)\s?(?:KB|MB|GB|TB)$/i.test(s)) return 'data-size';
  if (/^[A-Z]{2,}(?:[-/ ][A-Z0-9]+)*$/.test(s)) return 'acronym';
  if (/^(?:https?:\/\/|mailto:|tel:)[^\s<>]+$/.test(s)) return 'URL';
  if (/^(?:\.\.?\/|\/)[^\s<>]+$/.test(s)) return 'path';
  if (/^@[\w.-]+\/[\w./-]+$/.test(s)) return 'package-name';
  if (/^--[a-z][\w<>*-]*$/.test(s)) return 'CSS-variable';
  if (/^--[\w<>*/-]+(?:,\s*--[\w<>*/-]+)+$/.test(s)) return 'CSS-variable-list';
  if (/^\.[a-z_][\w-]*$/i.test(s)) return 'CSS-selector';
  if (/^var\(--[\w-]+(?:,\s*[^()]+)?\)$/.test(s)) return 'CSS-value';
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|ms|s|vh|vw|ch|fr|%)$/.test(s)) return 'CSS-dimension';
  if (/^(?:[A-Z][A-Za-z0-9]*\s*)?(?:\w+\s*\|\s*)?`[^`]+`(?:\s+`[^`]+`)+$/.test(s)) return 'code-values';
  if (/^[A-Z][A-Za-z0-9]*\s\([A-Za-z_$][\w$]*\)$/.test(s)) return 'API-example';
  if (literalUnion.test(s)) return 'literal-type-union';
  if (/^`[^`\n]+`$/.test(s)) return 'inline-code';
  if (/^```[^\n]*\n[\s\S]*\n```\s*$/.test(value)) return 'code-fence';
  if (s.includes('`') && !/[A-Za-z]{2}/.test(s.replace(/`+[^`]*`+/g, ' '))) {
    return 'code-example';
  }
  const fonts = s.split(',').map(v => v.trim());
  if (fonts.length > 1 && genericFonts.has(fonts.at(-1)) && fonts.every(f =>
    /^[\w-]+$/.test(f) || /^"[^"\n]+"$/.test(f) || /^'[^'\n]+'$/.test(f))) {
    return 'CSS-font-stack';
  }
  // A Chinese sentence containing an API name is not an English source key.
  if (/\p{Script=Han}/u.test(s)) return 'already-Chinese';
  return null;
}

export function placeholderNames(text) {
  // Markdown code contains JS imports/object syntax, not message placeholders.
  const prose = String(text).replace(/(`+)(?:\\.|[\s\S])*?\1/g, '');
  // Ignore JSX prop expressions like mobileNav={false} and template-literal
  // interpolations like ${number}.
  return [...new Set([...prose.matchAll(/(?<![=$])\{([A-Za-z_][\w]*)\}/g)]
    .map(m => m[1]))].sort();
}
export function translationProblem(source, target) {
  if (typeof target !== 'string' || !normalize(target)) return 'missing-translation';
  if (normalize(source) === normalize(target)) return 'unchanged-translation';
  if (JSON.stringify(placeholderNames(source)) !== JSON.stringify(placeholderNames(target))) {
    return 'placeholder-mismatch';
  }
  return null;
}

export function parseSource(source, file = 'source.tsx') {
  const kind = extname(file) === '.tsx' ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  const errors = tree.parseDiagnostics.map(d => {
    const loc = tree.getLineAndCharacterOfPosition(d.start ?? 0);
    return `${file}:${loc.line + 1}:${loc.character + 1}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`;
  });
  return {tree, errors};
}
function nameOf(node) {
  return node && (ts.isIdentifier(node) || ts.isStringLiteral(node)) ? node.text : null;
}
function unwrap(node) {
  while (node && (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node) ||
    ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node))) node = node.expression;
  return node;
}
function textOf(node) {
  node = unwrap(node);
  return node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    ? node.text : null;
}

/** Static export reader: does not import/eval repository code. */
export function readStaticValue(source, symbol, file = 'registry.ts') {
  const {tree, errors} = parseSource(source, file);
  if (errors.length) throw new Error(errors.join('\n'));
  const vars = new Map();
  for (const statement of tree.statements) if (ts.isVariableStatement(statement)) {
    for (const d of statement.declarationList.declarations) {
      if (ts.isIdentifier(d.name)) vars.set(d.name.text, d.initializer);
    }
  }
  const resolving = new Set();
  function evaluate(node) {
    node = unwrap(node);
    if (!node) throw new Error(`Missing static value: ${symbol} in ${file}`);
    const str = textOf(node);
    if (str != null) return str;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (node.kind === ts.SyntaxKind.NullKeyword) return null;
    if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) return -evaluate(node.operand);
    if (ts.isIdentifier(node) && vars.has(node.text)) {
      if (resolving.has(node.text)) throw new Error(`Static cycle: ${node.text} in ${file}`);
      resolving.add(node.text); const value = evaluate(vars.get(node.text)); resolving.delete(node.text);
      return value;
    }
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(evaluate);
    if (ts.isObjectLiteralExpression(node)) {
      const value = Object.create(null);
      for (const property of node.properties) {
        if (ts.isSpreadAssignment(property)) Object.assign(value, evaluate(property.expression));
        else if (ts.isPropertyAssignment(property) && nameOf(property.name) != null) {
          const key = nameOf(property.name);
          if (Object.hasOwn(value, key)) throw new Error(`Duplicate static key ${key} in ${file}`);
          value[key] = evaluate(property.initializer);
        } else throw new Error(`Non-static property in ${file}`);
      }
      return value;
    }
    throw new Error(`Unsupported static expression ${ts.SyntaxKind[node.kind]} in ${file}`);
  }
  if (!vars.has(symbol)) throw new Error(`Missing registry export ${symbol} in ${file}`);
  return evaluate(vars.get(symbol));
}

/** Follow the actual imports/spread order in messages.ts, not every loose file. */
export function loadRuntimeCatalog(messagesPath) {
  const source = readFileSync(messagesPath, 'utf8');
  const {tree, errors} = parseSource(source, messagesPath);
  const imports = new Map();
  for (const s of tree.statements) if (ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier)) {
    const bindings = s.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) for (const e of bindings.elements) {
      imports.set(e.name.text, {symbol: e.propertyName?.text ?? e.name.text, path: s.moduleSpecifier.text});
    }
  }
  let root;
  for (const s of tree.statements) if (ts.isVariableStatement(s)) {
    for (const d of s.declarationList.declarations) if (nameOf(d.name) === 'zhCN') root = unwrap(d.initializer);
  }
  const catalog = new Map(), owners = new Map(), overrides = [];
  if (!root || !ts.isObjectLiteralExpression(root)) errors.push('Missing literal zhCN catalog in messages.ts');
  for (const p of root?.properties ?? []) {
    try {
      if (!ts.isSpreadAssignment(p) || !ts.isIdentifier(p.expression)) throw new Error('Unsupported zhCN catalog entry');
      const imported = imports.get(p.expression.text);
      if (!imported || !imported.path.startsWith('.')) throw new Error('Catalog must use named local imports');
      const base = resolve(dirname(messagesPath), imported.path);
      const file = [base, base + '.ts', base + '.tsx', base + '.mjs'].find(existsSync);
      if (!file) throw new Error(`Missing catalog module ${imported.path}`);
      const entries = readStaticValue(readFileSync(file, 'utf8'), imported.symbol, file);
      for (const [rawKey, value] of Object.entries(entries)) {
        if (typeof value !== 'string') throw new Error(`Non-string translation for ${rawKey}`);
        // Runtime normalizes the lookup, not dictionary keys. Preserve raw keys here.
        const key = rawKey, previous = owners.get(key);
        if (catalog.has(key) && catalog.get(key) !== value) {
          if (previous?.includes(`${sep}generated${sep}`) || previous?.endsWith(`${sep}reviewed-fallback.zh-CN.ts`) || previous?.endsWith(`${sep}machine-fallback.zh-CN.ts`)) {
            overrides.push({key, from: previous, to: file, reason: previous.endsWith(`${sep}machine-fallback.zh-CN.ts`) ? 'authored-over-machine-fallback' : 'existing-translation-precedence'});
          }
          else errors.push(`Conflicting translations of "${key}" in ${previous} and ${file}`);
        }
        catalog.set(key, value); owners.set(key, file);
      }
    } catch (error) { errors.push(error.message); }
  }
  for (const key of [...catalog.keys()]) {
    const canonical = normalize(key);
    if (key === canonical) continue;
    if (!catalog.has(canonical)) errors.push(`Unreachable whitespace key ${JSON.stringify(key)}; use ${JSON.stringify(canonical)}`);
    else overrides.push({key, canonical, reason: 'unreachable-whitespace-alias'});
    catalog.delete(key);
  }
  return {catalog, errors, overrides};
}

// JSX entities are decoded by React. Audit the same visible string, not its
// source spelling (e.g. &apos;), or a catalog entry can mask an English fallback.
const jsxEntities = new Map();
function decodeJsxEntities(value) {
  return value.replace(/&(?:[a-z]+|#\d+|#x[\da-f]+);/gi, entity => {
    if (!jsxEntities.has(entity)) {
      const output = ts.transpileModule(`const label = <span>${entity}</span>`, {
        compilerOptions: {jsx: ts.JsxEmit.React},
      }).outputText;
      const parsed = ts.createSourceFile('entity.js', output, ts.ScriptTarget.Latest, true);
      let decoded = entity;
      const visit = node => {
        if (ts.isCallExpression(node) && node.arguments.length === 3 &&
            ts.isStringLiteral(node.arguments[2])) decoded = node.arguments[2].text;
        ts.forEachChild(node, visit);
      };
      visit(parsed);
      jsxEntities.set(entity, decoded);
    }
    return jsxEntities.get(entity);
  });
}

const visibleKeys = new Set(['label', 'title', 'description', 'placeholder', 'caption',
  'heading', 'subheading', 'message', 'tooltip', 'helperText', 'emptyLabel',
  'aria-label', 'ariaLabel', 'error', 'success', 'hint', 'text', 'alt',
  'summary', 'header', 'body', 'content', 'children', 'buttonLabel', 'subtitle', 'labelTooltip', 'disabledMessage',
  'emptyTitle', 'emptyDescription', 'errorMessage', 'successMessage']);
const codeTags = new Set(['code', 'pre', 'Code', 'CodeBlock']);

/** Return source candidates and raw JSX evidence separately from catalog coverage. */
export function scanUiSource(source, file = 'source.tsx', context = {}) {
  const {tree, errors} = parseSource(source, file);
  const entries = [], dynamic = [];
  const storyMetaNames = new Set(['meta']);
  for (const statement of tree.statements) {
    if (ts.isExportAssignment(statement) && ts.isIdentifier(unwrap(statement.expression))) {
      storyMetaNames.add(unwrap(statement.expression).text);
    }
  }
  function storyOwners(node) {
    if (!/\.stories\.[cm]?[jt]sx?$/.test(file)) return {};
    const owners = [];
    for (let ancestor = node; ancestor; ancestor = ancestor.parent) {
      if ((ts.isVariableDeclaration(ancestor) || ts.isFunctionDeclaration(ancestor)) && ts.isIdentifier(ancestor.name ?? {})) owners.push(ancestor.name.text);
    }
    return {owners};
  }
  function emit(node, value, field, binding = 'data', extra = {}) {
    if (typeof value !== 'string') return;
    const loc = tree.getLineAndCharacterOfPosition(node.getStart(tree));
    entries.push({source: value, field, binding, line: loc.line + 1, ...storyOwners(node), ...extra});
  }
  function directExpression(node, field, binding) {
    node = unwrap(node);
    const text = textOf(node);
    if (text != null) emit(node, text, field, binding);
    else if (node && ts.isConditionalExpression(node)) {
      const condition = unwrap(node.condition);
      const left = condition && ts.isBinaryExpression(condition) ? condition.left : null;
      const right = condition && ts.isBinaryExpression(condition) ? condition.right : null;
      const isZh = condition && ts.isBinaryExpression(condition) &&
        condition.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken &&
        ((ts.isIdentifier(left) && left.text === 'locale' && textOf(right) === 'zh-CN') ||
          (ts.isIdentifier(right) && right.text === 'locale' && textOf(left) === 'zh-CN'));
      const zh = textOf(node.whenTrue), en = textOf(node.whenFalse);
      if (isZh && zh != null && en != null && /\p{Script=Han}/u.test(zh)) {
        emit(node, en, field, 'inline-bilingual', {translation: zh});
      } else {
        directExpression(node.whenTrue, field, binding); directExpression(node.whenFalse, field, binding);
      }
    } else if (node && ts.isTemplateExpression(node) && /[a-z]{2}/i.test(
      node.head.text + node.templateSpans.map(s => s.literal.text).join(''))) {
      let patterns = [node.head.text];
      for (let i = 0; i < node.templateSpans.length; i++) {
        const span = node.templateSpans[i], expression = unwrap(span.expression);
        const alternatives = expression && ts.isConditionalExpression(expression)
          ? [textOf(expression.whenTrue), textOf(expression.whenFalse)] : [];
        const parts = alternatives.length && alternatives.every(value => value != null) ? alternatives : [`{${i}}`];
        patterns = patterns.flatMap(pattern => parts.map(part => pattern + part + span.literal.text));
      }
      for (const pattern of new Set(patterns)) dynamic.push({field, ...storyOwners(node), line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1,
        expression: node.getText(tree), pattern});
    }
  }
  function walk(node) {
    if (ts.isTypeNode(node) || ts.isImportDeclaration(node)) return;
    if (ts.isCallExpression(node) && node.expression.getText(tree) === 'stylex.create') return;
    if (ts.isJsxFragment(node)) {
      for (const child of node.children) {
        if (ts.isJsxText(child)) emit(child, decodeJsxEntities(child.text), 'JSX text', 'raw');
        else if (ts.isJsxExpression(child) && child.expression) {
          directExpression(child.expression, 'JSX child', 'raw'); walk(child.expression);
        } else walk(child);
      }
      return;
    }
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText(tree);
      walk(node.openingElement);
      const codeText = tag === 'Text' && node.openingElement.attributes.properties.some(
        attr => ts.isJsxAttribute(attr) && attr.name.text === 'type' && textOf(attr.initializer) === 'code');
      if (!codeTags.has(tag) && !codeText) for (const child of node.children) {
        if (ts.isJsxText(child)) emit(child, decodeJsxEntities(child.text), 'JSX text', tag === 'LocalizedText' ? 'lookup' : 'raw');
        else if (ts.isJsxExpression(child) && child.expression) {
          directExpression(child.expression, 'JSX child', tag === 'LocalizedText' ? 'lookup' : 'raw');
          walk(child.expression);
        } else walk(child);
      }
      return;
    }
    if (ts.isJsxAttribute(node) && visibleKeys.has(node.name.text)) {
      const value = node.initializer;
      if (value && ts.isStringLiteral(value)) emit(value, decodeJsxEntities(value.text), 'attribute ' + node.name.text, 'raw');
      else if (value && ts.isJsxExpression(value) && value.expression) directExpression(value.expression, 'attribute ' + node.name.text, 'raw');
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
      directExpression(node.arguments[0], 'translation call', 'lookup');
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(node.left)) {
      let owner = node.parent;
      while (owner && !ts.isVariableDeclaration(owner)) owner = owner.parent;
      if (/error/i.test(nameOf(owner?.name) ?? '')) directExpression(node.right, 'validation message', 'data');
    }
    if (ts.isVariableDeclaration(node) && /Message$/.test(nameOf(node.name) ?? '') && node.initializer && ts.isArrowFunction(node.initializer)) {
      directExpression(node.initializer.body, 'message helper', 'data');
    }
    const showcaseCopy = file.replace(/\\/g, '/').endsWith('/components/themeShowcaseContent.ts') &&
      ['name', 'meta', 'location'].includes(nameOf(node.name));
    const sandboxPageName =
      file.replace(/\\/g, '/').endsWith('/app/sandboxPages.ts') &&
      nameOf(node.name) === 'name';
    if (ts.isPropertyAssignment(node) && (visibleKeys.has(nameOf(node.name)) || showcaseCopy || sandboxPageName)) {
      const value = textOf(node.initializer);
      if (value != null) {
        let owner = node;
        while (owner && !ts.isVariableDeclaration(owner)) owner = owner.parent;
        const valueProperty = node.parent && ts.isObjectLiteralExpression(node.parent)
          ? node.parent.properties.find(p => ts.isPropertyAssignment(p) && nameOf(p.name) === 'value') : null;
        const number = valueProperty && ts.isNumericLiteral(valueProperty.initializer)
          ? Number(valueProperty.initializer.text) : NaN;
        const ratio = value.match(/^(\d+\.\d+) — (.+)$/);
        // This one source adapter matches the actual BaseStylesPanel composition:
        // numeric prefix is formatted, only its caption is passed to t().
        const consumer = context.themeConsumerSource ?? '';
        const composed = file.replace(/\\/g, '/').endsWith('/playground/themeEditor/constants.ts') &&
          nameOf(owner?.name) === 'RATIO_OPTIONS' && nameOf(node.name) === 'label' &&
          ratio && Number(ratio[1]) === number &&
          consumer.includes('RATIO_OPTIONS.map(opt =>') &&
          consumer.includes('opt.value.toFixed(3)') &&
          consumer.includes("t(opt.label.split(' — ')[1] ?? opt.label)");
        const storyFile = /\.stories\.[cm]?[jt]sx?$/.test(file);
        const storyPath =
          storyFile &&
          nameOf(node.name) === 'title' &&
          ((storyMetaNames.has(nameOf(owner?.name)) &&
            unwrap(owner.initializer) === node.parent) ||
            ts.isExportAssignment(node.parent?.parent ?? {}));
        let docsSource = false;
        if (storyFile && nameOf(node.name) === 'description') {
          for (
            let ancestor = node.parent;
            ancestor;
            ancestor = ancestor.parent
          ) {
            if (
              ts.isPropertyAssignment(ancestor) &&
              nameOf(ancestor.name) === 'argTypes'
            )
              docsSource = true;
          }
        }
        emit(node, composed ? ratio[2] : value,
          storyPath
            ? 'storybook story path'
            : docsSource
              ? 'storybook documentation source'
              :
          composed ? 'formatted ratio caption' : 'object ' + nameOf(node.name),
          composed ? 'lookup' : 'data');
      } else {
        directExpression(node.initializer, 'object ' + nameOf(node.name), 'data');
      }
    }
    ts.forEachChild(node, walk);
  }
  walk(tree);
  try { scanRenderedMarkdown(tree, emit); } catch (error) { errors.push(`${file}: Markdown inventory: ${error.message}`); }
  return {entries, errors, dynamic};
}

/** Validate both sides of MiYoo's independent brand catalog, field by field. */
export function scanBrandSource(source, file) {
  const pairs = [], errors = [];
  let content;
  try { content = readStaticValue(source, 'CONTENT', file); }
  catch (error) { return {pairs, errors: [error.message]}; }
  function visit(en, zh, key) {
    if (typeof en === 'string') {
      if (typeof zh !== 'string') { errors.push(`Missing Chinese brand field ${key}`); return; }
      if (!exclusionReason(en)) {
        const problem = translationProblem(en, zh);
        if (problem) errors.push(`${problem} in brand field ${key}`);
        pairs.push({source: en, translation: zh, field: key});
      }
    } else if (Array.isArray(en)) {
      if (!Array.isArray(zh) || en.length !== zh.length) { errors.push(`Brand array mismatch ${key}`); return; }
      en.forEach((v, i) => visit(v, zh[i], `${key}[${i}]`));
    } else if (en && typeof en === 'object') {
      if (!zh || typeof zh !== 'object') { errors.push(`Missing brand object ${key}`); return; }
      if (Object.keys(zh).some(k => !Object.hasOwn(en, k))) errors.push(`Extra Chinese brand field in ${key}`);
      for (const [k, v] of Object.entries(en)) visit(v, zh[k], key ? `${key}.${k}` : k);
    }
  }
  if (!content?.en || !content['zh-CN']) errors.push('Both en and zh-CN brand catalogs are required');
  else visit(content.en, content['zh-CN'], '');
  return {pairs, errors};
}


/** Only declarations reachable exclusively from preserved verification stories. */
export function exclusiveStoryOwners(source, file, stories) {
  const {tree, errors} = parseSource(source, file);
  if (errors.length) throw new Error(errors.join('\n'));
  const declarations = new Map();
  for (const statement of tree.statements) {
    if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer) declarations.set(declaration.name.text, declaration.initializer);
    }
    if (ts.isFunctionDeclaration(statement) && statement.name) declarations.set(statement.name.text, statement);
  }
  const meta = tree.statements.find(statement => ts.isExportAssignment(statement) && !statement.isExportEquals)?.expression;
  declarations.set('__meta__', meta);
  const graph = new Map();
  for (const [name, node] of declarations) {
    const references = new Set();
    const walk = part => {
      if (!part) return;
      if (ts.isIdentifier(part) && declarations.has(part.text) && part.text !== name) references.add(part.text);
      ts.forEachChild(part, walk);
    };
    walk(node); graph.set(name, references);
  }
  const usage = new Map();
  for (const story of stories) {
    const reached = new Set();
    const visit = name => {
      if (reached.has(name)) return;
      reached.add(name);
      for (const dependency of graph.get(name) ?? []) visit(dependency);
    };
    visit(story.exportName); visit('__meta__');
    for (const name of reached) {
      const uses = usage.get(name) ?? [];
      uses.push(story.original); usage.set(name, uses);
    }
  }
  return new Set([...usage].filter(([, uses]) => uses.length > 0 && uses.every(Boolean)).map(([name]) => name));
}
