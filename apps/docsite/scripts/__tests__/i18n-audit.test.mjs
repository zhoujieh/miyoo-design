import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, cpSync, symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import ts from 'typescript';
import {
  normalize, exclusionReason, translationProblem, placeholderNames, parseSource,
  readStaticValue, loadRuntimeCatalog, scanUiSource, scanBrandSource, exclusiveStoryOwners,
} from '../lib/i18n-audit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const docsite = resolve(here, '../..');
const require = createRequire(import.meta.url);
const ratioConsumer = "RATIO_OPTIONS.map(opt => ({value: String(opt.value), label: `${opt.value.toFixed(3)} — ${t(opt.label.split(' — ')[1] ?? opt.label)}`}))";
const ratioPath = 'apps/docsite/src/app/playground/themeEditor/constants.ts';

test('audits rendered Markdown fragments from literal arrays without translating inline code', () => {
  const source = 'const text = ["Hello **world** and `read()`", "", "- First item"].join("\\n"); <Markdown>{text}</Markdown>';
  const result = scanUiSource(source, 'sample.tsx');
  assert.deepEqual(result.errors, []);
  const parts = result.entries.filter(x => x.field === 'Markdown text').map(x => normalize(x.source));
  assert.ok(parts.includes('Hello'));
  assert.ok(parts.includes('world'));
  assert.ok(parts.includes('First item'));
  assert.ok(!parts.includes('read()'));
});

test('keeps nested anatomy names in scope while preserving real component exports', () => {
  assert.equal(exclusionReason('Text input'), null);
  assert.equal(exclusionReason('Calendar popover'), null);
  assert.equal(exclusionReason('Button'), 'technical-name');
});

test('audits rendered JSX entities while preserving literal expression strings', () => {
  const result = scanUiSource(`<><p>That&apos;s &quot;fine&quot; &amp; safe&#33;</p><img alt="Home &amp; garden" /><p>{'That&apos;s literal'}</p></>`, 'entities.tsx');
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.entries.map(entry => entry.source), [
    `That's "fine" & safe!`, 'Home & garden', 'That&apos;s literal'],);
});

for (const [value, reason] of [
  ["'code' | 'config'", 'literal-type-union'],
  ["'Action' | 'Chat' | 'Form Controls'", 'literal-type-union'],
  ['true | false | null', 'literal-type-union'],
  ['{ code: number; when: string }[]', 'TypeScript-object'],
  ['{ label?: string; code: string }[]', 'TypeScript-object'],
  ['.astryx-', 'CSS-selector'], ['.astryx-button', 'CSS-selector'],
  ['--color-accent', 'CSS-variable'], ['var(--radius-page)', 'CSS-value'],
  ['var(--color-accent, #fff)', 'CSS-value'], ['#AABBCC', 'CSS-color'],
  ['16px', 'CSS-dimension'], ['0.875rem', 'CSS-dimension'],
  ['-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', 'CSS-font-stack'],
  ['Georgia, "Times New Roman", serif', 'CSS-font-stack'],
  ['@astryxdesign/core/Button', 'package-name'], ['/docs/theme', 'path'],
  ['https://example.invalid/docs', 'URL'], ['tokens.stylex.ts', 'filename'],
  ['`isDisabled`', 'inline-code'], ['```ts\nconst x = 1;\n```', 'code-fence'],
  ['Astryx CLI', 'technical-name'], ['Inter', 'font-name'], ['TypeScript', 'technical-name'],
]) {
  test(`technical exclusion has explicit reason: ${value}`, () => assert.equal(exclusionReason(value), reason));
}
for (const value of [
  'cancel', 'ok', 'OK', 'Go', 'No', 'save changes', 'MiYoo Design',
  'API requests can fail. Try again.', 'React components need accessible labels.',
  '@mentions notify the team', '--radius-page controls the corner radius.',
  "'unified' shows one column with removed lines above their replacements.",
  '`await` the promise before removing the element.',
  'Use Arial, sans-serif', 'Dark, light, and system modes',
  '1.067 — Minor Second', 'Set size to {value}px',
]) {
  test(`real prose stays in the inventory: ${value}`, () => assert.equal(exclusionReason(value), null));
}

test('placeholder sets are preserved and reordered placeholders are allowed', () => {
  assert.deepEqual(placeholderNames('{value} {name} {value}'), ['name', 'value']);
  assert.equal(translationProblem('Set {name} to {value}', '将 {name} 设为 {value}'), null);
  assert.equal(translationProblem('Set {name} to {value}', '将 {name} 设为数值'), 'placeholder-mismatch');
  assert.equal(translationProblem('Save changes', '保存 {value}'), 'placeholder-mismatch');
});
test('identical or empty target is not a completed translation', () => {
  assert.equal(translationProblem('Save', 'Save'), 'unchanged-translation');
  assert.equal(translationProblem('Save', '  '), 'missing-translation');
});
test('JSX expression children in LocalizedText are collected', () => {
  const r = scanUiSource("const A = () => <LocalizedText>{'Keep these settings'}</LocalizedText>;", 'a.tsx');
  assert.deepEqual(r.errors, []);
  assert.equal(r.entries.find(x => x.source === 'Keep these settings')?.binding, 'lookup');
});
test('lowercase accessibility labels and short UI text are not lost', () => {
  const r = scanUiSource('<button aria-label="save">OK</button>', 'a.tsx');
  assert.deepEqual(r.entries.map(e => normalize(e.source)), ['save', 'OK']);
});
test('code/pre body stays code, while code-block labels remain visible copy', () => {
  const r = scanUiSource('<CodeBlock label="Example code"><pre>const x = "save";</pre></CodeBlock>', 'a.tsx');
  assert.deepEqual(r.entries.map(e => e.source), ['Example code']);
});
test('notification bodies join labels in the visible-copy inventory', () => {
  const result = scanUiSource("toast({title: 'Saved', body: 'Changes saved successfully.'});", 'Toast.stories.tsx');
  assert.deepEqual(result.entries.map(entry => entry.source), ['Saved', 'Changes saved successfully.']);
});
test('dynamic object labels and notification bodies are reviewed as patterns', () => {
  const result = scanUiSource('toast({body: `Uploading ${count}%`, label: `Toast ${id}`});', 'Toast.stories.tsx');
  assert.deepEqual(result.dynamic.map(entry => entry.pattern), ['Uploading {0}%', 'Toast {0}']);
});
test('tooltip content and literal React children remain in the visible-copy inventory', () => {
  const result = scanUiSource('const args={content:"Helpful tooltip",children:"Visible child"}; <Tooltip content="Inline tooltip"/>;', 'Tooltip.stories.tsx');
  assert.deepEqual(result.entries.map(entry => entry.source), ['Helpful tooltip', 'Visible child', 'Inline tooltip']);
});
test('field help, disabled explanations and subtitles remain visible copy', () => {
  const result = scanUiSource('<Field labelTooltip="Help"/><TextInput disabledMessage="No access"/><DialogHeader subtitle="More information"/>;', 'Props.stories.tsx');
  assert.deepEqual(result.entries.map(entry => entry.source), ['Help', 'No access', 'More information']);
});
test('type declaration literal members are not scanned as UI', () => {
  const r = scanUiSource('type T = {label: "Internal option"}; const A=()=> <Text>Hello</Text>;', 'a.tsx');
  assert.equal(r.entries.some(e => e.source === 'Internal option'), false);
  assert.equal(r.entries.some(e => e.source === 'Hello'), true);
});
test('raw JSX and translated lookup evidence are distinguished', () => {
  const r = scanUiSource('<><Text>Save</Text><Text>{t("Save")}</Text></>', 'a.tsx');
  assert.deepEqual(r.entries.map(e => e.binding), ['raw', 'lookup']);
});
test('static template-literal messages are collected', () => {
  const r = scanUiSource('const A=()=> <Text>{t(`Try again`)}</Text>;', 'a.tsx');
  assert.equal(r.entries.find(e => e.source === 'Try again')?.binding, 'lookup');
});
test('table headings, summaries and empty or error states remain in the UI inventory', () => {
  const result = scanUiSource('const row = {header: "Location", summary: "Annual inspection", emptyTitle: "Nothing here", emptyDescription: "Add an item", errorMessage: "Try again", successMessage: "Saved"};');
  assert.deepEqual(result.entries.map(entry => entry.source), ['Location', 'Annual inspection', 'Nothing here', 'Add an item', 'Try again', 'Saved']);
});
test('theme storefront product names and metadata are inventoried without treating API names as prose', () => {
  const source = 'const content = [{name: "Strawberry Matcha", meta: "Real fruit purée", location: "Bar 2"}];';
  assert.equal(scanUiSource(source, '/apps/docsite/src/components/themeShowcaseContent.ts').entries.length, 3);
  assert.equal(scanUiSource(source, '/api.ts').entries.length, 0);
});
test('dynamic copy is explicitly reported instead of being certified', () => {
  const r = scanUiSource('const A=()=> <Text>{`You have ${count} items`}</Text>;', 'a.tsx');
  assert.ok(r.dynamic.some(e => e.expression.includes('${count}')));
});
test('unrecoverable and recoverable parser diagnostics are captured', () => {
  assert.ok(parseSource('const x = ;', 'bad.ts').errors.length);
  assert.ok(parseSource('const A = () => <Text>Unclosed', 'bad.tsx').errors.length);
});
test('static registry parsing does not break at semicolon-newline inside text', () => {
  const result = readStaticValue('export const rows: Readonly<Record<string,string>> = {"one":"Hello;\\nworld"};\n', 'rows');
  assert.equal(result.one, 'Hello;\nworld');
});
test('static reader never executes a function call in repository text', () => {
  assert.throws(() => readStaticValue('const rows = (() => {throw new Error("do not execute")})();', 'rows'), /Unsupported static expression/);
});
test('duplicate static catalog keys fail explicitly', () => {
  assert.throws(() => readStaticValue('const rows = {Save: "保存", Save: "提交"};', 'rows'), /Duplicate static key/);
});
test('ratio prefix uses the consumer-confirmed translation key', () => {
  const r = scanUiSource("export const RATIO_OPTIONS=[{value:1.067,label:'1.067 — Minor Second'}];", ratioPath, {themeConsumerSource: ratioConsumer});
  assert.equal(r.entries[0].source, 'Minor Second');
  assert.equal(r.entries[0].binding, 'lookup');
});
test('no consumer proof: do not silently omit or reinterpret a ratio label', () => {
  const r = scanUiSource("export const RATIO_OPTIONS=[{value:1.067,label:'1.067 — Minor Second'}];", ratioPath);
  assert.equal(r.entries[0].source, '1.067 — Minor Second');
});
test('ratio adapter cannot affect another options list or mismatched value', () => {
  for (const src of ["const OPTIONS=[{value:1.067,label:'1.067 — Minor Second'}];", "const RATIO_OPTIONS=[{value:1.5,label:'1.067 — Minor Second'}];"]) {
    assert.equal(scanUiSource(src, ratioPath, {themeConsumerSource: ratioConsumer}).entries[0].source, '1.067 — Minor Second');
  }
});
test('brand locale pairs validate names and nested entries without touching APIs', () => {
  const r = scanBrandSource(`const CONTENT={'zh-CN':{siteName:'米由设计', items:[{label:'开始',href:'/docs'}]},en:{siteName:'MiYoo Design',items:[{label:'Get started',href:'/docs'}]}};`, 'brand.ts');
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.pairs.map(p => p.source), ['MiYoo Design', 'Get started']);
});
test('brand mismatch and missing placeholders cannot pass', () => {
  const r = scanBrandSource(`const CONTENT={'zh-CN':{siteName:'米由设计',note:'共计'},en:{siteName:'MiYoo Design',note:'Total {count}',missing:'Missing text'}};`, 'brand.ts');
  assert.ok(r.errors.some(e => e.includes('placeholder-mismatch')));
  assert.ok(r.errors.some(e => e.includes('Missing Chinese')));
});

function put(root, path, content) {
  const file = join(root, path); mkdirSync(dirname(file), {recursive: true}); writeFileSync(file, content); return file;
}
function withTemp(fn) {
  const root = mkdtempSync(join(tmpdir(), 'miyoo-i18n-'));
  try { return fn(root); } finally { rmSync(root, {recursive: true, force: true}); }
}
function catalogFixture(root, first = "import {a} from './active.zh-CN';\nexport const zhCN={...a};") {
  const p = put(root, 'messages.ts', first);
  put(root, 'active.zh-CN.ts', 'export const a={Save:"保存"};');
  return p;
}
test('unimported dictionary does not manufacture coverage', () => withTemp(root => {
  const p = catalogFixture(root);
  put(root, 'unused.zh-CN.ts', 'export const extra={Unwired:"未接入"};');
  const r = loadRuntimeCatalog(p);
  assert.equal(r.catalog.get('Save'), '保存');
  assert.equal(r.catalog.has('Unwired'), false);
}));
test('actual runtime spread order wins; generated overrides are traceable', () => withTemp(root => {
  const p = catalogFixture(root, "import {generated} from './generated/author'; import {a} from './active.zh-CN'; export const zhCN={...generated,...a};");
  put(root, 'generated/author.ts', 'export const generated={Save:"存储"};');
  const r = loadRuntimeCatalog(p);
  assert.deepEqual(r.errors, []); assert.equal(r.catalog.get('Save'), '保存'); assert.equal(r.overrides.length, 1);
}));
test('reviewed gap-fill never overwrites existing project copy', () => withTemp(root => {
  const p = catalogFixture(root, "import {fallback} from './reviewed-fallback.zh-CN'; import {a} from './active.zh-CN'; export const zhCN={...fallback,...a};");
  put(root, 'reviewed-fallback.zh-CN.ts', 'export const fallback={Save:"存储",Cancel:"取消"};');
  const r = loadRuntimeCatalog(p);
  assert.deepEqual(r.errors, []); assert.equal(r.catalog.get('Save'), '保存'); assert.equal(r.catalog.get('Cancel'), '取消');
}));
test('authored translations replace machine fallback with an auditable reason', () => withTemp(root => {
  const p = catalogFixture(root, "import {fallback} from './machine-fallback.zh-CN'; import {a} from './active.zh-CN'; export const zhCN={...fallback,...a};");
  put(root, 'machine-fallback.zh-CN.ts', 'export const fallback={Save:"机器草稿"};');
  const result = loadRuntimeCatalog(p);
  assert.deepEqual(result.errors, []);
  assert.equal(result.catalog.get('Save'), '保存');
  assert.equal(result.overrides[0].reason, 'authored-over-machine-fallback');
}));
test('conflicting handwritten catalogs still fail', () => withTemp(root => {
  const p = catalogFixture(root, "import {a} from './active.zh-CN'; import {b} from './other.zh-CN'; export const zhCN={...a,...b};");
  put(root, 'other.zh-CN.ts', 'export const b={Save:"提交"};');
  assert.ok(loadRuntimeCatalog(p).errors.some(e => e.includes('Conflicting translations')));
}));
test('missing imported catalog fails closed', () => withTemp(root => {
  const p = catalogFixture(root, "import {b} from './missing.zh-CN'; export const zhCN={...b};");
  assert.ok(loadRuntimeCatalog(p).errors.length);
}));

const translationsPath = join(docsite, 'src/lib/i18n/reviewed-fallback.zh-CN.ts');
const translations = readStaticValue(readFileSync(translationsPath, 'utf8'), 'reviewedFallbackZhCN', translationsPath);
for (const [source, target] of Object.entries(translations)) {
  test(`reviewed translation integrity: ${source.slice(0,65)}`, () => {
    assert.match(target, /\p{Script=Han}/u);
    assert.equal(translationProblem(source, target), null);
    const code = text => [...text.matchAll(/`([^`]+)`/g)].map(m => m[1]).sort();
    const imports = text => [...text.matchAll(/@astryxdesign\/[A-Za-z/]+/g)].map(m => m[0]).sort();
    assert.deepEqual(code(target), code(source));
    assert.deepEqual(imports(target), imports(source));
  });
}

function makeReportFixture(root, {source = '<Text>{t("Save")}</Text>', map = {Save:'保存'},
    previewMap = map, missingRegistry = false} = {}) {
  const site = 'apps/docsite';
  cpSync(join(docsite, 'scripts'), join(root, site, 'scripts'), {recursive: true});
  mkdirSync(join(root, 'node_modules'), {recursive: true});
  symlinkSync(dirname(dirname(require.resolve('typescript'))), join(root, 'node_modules/typescript'), 'dir');
  mkdirSync(join(root, 'node_modules/@astryxdesign'), {recursive: true});
  symlinkSync(dirname(dirname(require.resolve('@astryxdesign/core'))), join(root, 'node_modules/@astryxdesign/core'), 'dir');
  put(root, `${site}/src/lib/i18n/messages.ts`, "import {ui} from './ui.zh-CN'; export const zhCN={...ui};",
  );
  put(
    root,
    `${site}/src/lib/i18n/previewMessages.ts`,
    "import {ui} from './preview-ui.zh-CN'; export const zhCN={...ui};",
  );
  put(
    root,
    `${site}/src/lib/i18n/preview-ui.zh-CN.ts`,
    `export const ui=${JSON.stringify(previewMap)};`,);
  put(root, `${site}/src/lib/i18n/ui.zh-CN.ts`, `export const ui=${JSON.stringify(map)};`);
  put(root, `${site}/src/lib/i18n/preserved-technical-values.json`, readFileSync(join(docsite, 'src/lib/i18n/preserved-technical-values.json'), 'utf8'));
  put(root, `${site}/src/lib/i18n/storybookPolicy.mjs`, readFileSync(join(docsite, 'src/lib/i18n/storybookPolicy.mjs'), 'utf8'));
  put(root, `${site}/src/lib/i18n/preserved-names.json`, readFileSync(join(docsite, 'src/lib/i18n/preserved-names.json'), 'utf8'));
  put(root, `${site}/src/lib/i18n/reference-table-columns.json`, readFileSync(join(docsite, 'src/lib/i18n/reference-table-columns.json'), 'utf8'));
  put(root, `${site}/src/lib/miyooBrand.ts`, `const CONTENT={en:{siteName:'MiYoo Design'},'zh-CN':{siteName:'米由设计'}};`);
  put(root, `${site}/src/app/page.tsx`, 'export default function Page(){return (' + source + ')}');
  for (const [file, symbol, data] of [
    ['componentRegistry.ts','components',{}], ['docsRegistry.ts','docTopics',[]],
    ['templateMetadataRegistry.ts','templateMetadata',[]], ['blockRegistry.ts','blocks',[]],
  ]) if (!(missingRegistry && symbol === 'components')) put(root, `${site}/src/generated/${file}`, `export const ${symbol}=${JSON.stringify(data)};\n`);
  return {site: join(root, site), reportPath: join(root, site, 'src/generated/i18nCoverageReport.json')};
}
function runReport(root, options, flags = [], environment = 'preview') {
  const fixture = makeReportFixture(root, options);
  const run = spawnSync(process.execPath, [join(fixture.site, 'scripts/report-zh-coverage.mjs'), ...flags], {
    cwd: root, encoding:'utf8', env:{...process.env, VERCEL_ENV:environment},
  });
  let report;
  try { report = JSON.parse(readFileSync(fixture.reportPath, 'utf8')); } catch { /* assertion below prints failure */ }
  return {run, report};
}
test('strict end-to-end: known translated lookup succeeds, with runtime disclaimer', () => withTemp(root => {
  const {run,report} = runReport(root, {}, ['--strict']);
  assert.equal(run.status, 0, run.stdout + run.stderr); assert.equal(report.totals.missing, 0);
  assert.equal(report.runtimeVerified, false); assert.equal(report.metric, 'catalog-availability');
}));
test('dynamic patterns accept named numeric parameters', () => withTemp(root => {
  const {report} = runReport(root, {source: '<Text>{`${count} errors`}</Text>', map: {'{number0} errors': '{number0} 个错误'}});
  assert.equal(report.dynamicReview.length, 0);
  assert.equal(report.dynamicCopy[0].binding, 'localized-pattern');
}));
test('a bare performance driver is original while its surrounding tool interface localizes', () => withTemp(root => {
  const fixture = 'apps/sandbox/src/app/(raw)/pages/perf-scenes/page.tsx';
  put(root, fixture, '<button>Original performance driver</button>');
  put(root, 'apps/sandbox/src/app/(fullscreen)/pages/markdown-perf/page.tsx', '<button>Visible tool control</button>');
  const {run, report} = runReport(root, {previewMap: {'Visible tool control':'工具控件'}}, ['--strict']);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.ok(report.excluded.some(entry => entry.path === fixture && entry.field === 'performance fixture file'));
  assert.equal(report.scopes.sandbox.translated, 1);
}));
test('reviewed original dynamic values require the same source expression', () => withTemp(root => {
  for (const [name, source, binding] of [
    ['same', '<Text>{`size="${size}"`}</Text>', 'reviewed-original-value'],
    ['changed', '<Text>{`size="${other}"`}</Text>', 'review'],
  ]) {
    const directory = join(root, name);
    put(directory, 'docs/i18n/preview-dynamic-review.json', JSON.stringify([{path: 'apps/docsite/src/app/page.tsx', expression: '`size="${size}"`', pattern: 'size="{0}"', decision: 'KEEP:API value'}]));
    const {report} = runReport(directory, {source});
    assert.equal(report.dynamicCopy[0].binding, binding);
  }
}));
test('strict end-to-end: genuinely missing text fails', () => withTemp(root => {
  const {run,report} = runReport(root, {source:'<Text>{t("Please sign in")}</Text>'}, ['--strict']);
  assert.equal(run.status, 1); assert.ok(report.missing.some(x => x.source === 'Please sign in'));
}));
test('production end-to-end: absent translations allow English fallback without --strict', () => withTemp(root => {
  const {run,report} = runReport(root, {source:'<Text>{t("Please sign in")}</Text>'}, [], 'production');
  assert.equal(run.status, 0, run.stderr);
  assert.ok(report.fallback.some(x => x.source === 'Please sign in'));
  assert.equal(report.invalidTranslations.length, 0);
}));
test('preview end-to-end: reports missing entries without silently discarding them', () => withTemp(root => {
  const {run,report} = runReport(root, {source:'<Text>{t("Please sign in")}</Text>'});
  assert.equal(run.status, 0); assert.ok(report.totals.missing > 0);
}));
test('invalid placeholders block strict release', () => withTemp(root => {
  const {run,report} = runReport(root, {source:'<Text>{t("Total {count}")}</Text>', map:{'Total {count}':'总计'}}, ['--strict']);
  assert.equal(run.status, 1); assert.equal(report.missing.find(x => x.source === 'Total {count}').reason, 'placeholder-mismatch');
}));
test('raw visible text is explicitly separated from a dictionary match', () => withTemp(root => {
  const {run,report} = runReport(root, {source:'<Text>Save</Text>'}, ['--strict']);
  assert.equal(run.status, 0, run.stderr); assert.ok(report.bindingReview.some(x => x.source === 'Save'));
  assert.equal(report.runtimeVerified, false);
}));
test('missing registry never yields a complete inventory', () => withTemp(root => {
  const {run,report} = runReport(root, {missingRegistry:true}, ['--strict']);
  assert.equal(run.status, 1); assert.equal(report.inventoryComplete, false); assert.equal(report.totals.coverage, null);
}));
test('technical exclusions remain auditable', () => withTemp(root => {
  const {run,report} = runReport(root, {source:'<><Text>.astryx-</Text><Text>{t("Save")}</Text></>'}, ['--strict']);
  assert.equal(run.status, 0, run.stderr);
  assert.ok(report.excluded.some(x => x.source === '.astryx-' && x.reason === 'CSS-selector'));
}));

test('supplement and unchanged formatter can be transpiled with the local TypeScript compiler', () => {
  for (const file of [translationsPath, join(docsite, 'src/lib/i18n/messages.ts'), join(docsite, 'src/lib/i18n/locale.ts')]) {
    const r = ts.transpileModule(readFileSync(file, 'utf8'), {fileName:file, reportDiagnostics:true,
      compilerOptions:{module:ts.ModuleKind.ESNext, target:ts.ScriptTarget.ES2022}});
    assert.deepEqual((r.diagnostics ?? []).filter(d => d.category === ts.DiagnosticCategory.Error), []);
  }
});


test('unreachable whitespace dictionary key cannot create false coverage', () => withTemp(root => {
  const p = catalogFixture(root);
  put(root, 'active.zh-CN.ts', 'export const a={"Save  changes":"保存更改"};');
  const r=loadRuntimeCatalog(p);
  assert.equal(r.catalog.has('Save changes'), false);
  assert.ok(r.errors.some(e=>e.includes('Unreachable whitespace key')));
}));
test('an unused whitespace alias does not replace the actual runtime key', () => withTemp(root => {
  const p = catalogFixture(root);
  put(root, 'active.zh-CN.ts', 'export const a={preset:"预设","preset ":"预设"};');
  const r=loadRuntimeCatalog(p);
  assert.deepEqual(r.errors, []);
  assert.equal(r.catalog.get('preset'), '预设');
  assert.equal(r.catalog.has('preset '), false);
}));


test('JSX fragment expression strings are not missed', () => {
  const r=scanUiSource('<>{"Continue"}</>', 'fragment.tsx');
  assert.equal(r.entries[0].source, 'Continue');
});
test('verified inline locale branches are audited as local bilingual pairs', () => {
  const r=scanUiSource('<Text>{locale === "zh-CN" ? "米由内容归属说明" : "MiYoo attribution notice"}</Text>', 'legal.tsx');
  assert.equal(r.entries.length, 1);
  assert.equal(r.entries[0].binding, 'inline-bilingual');
  assert.equal(r.entries[0].translation, '米由内容归属说明');
});
test('unrelated boolean conditions never masquerade as locale pairs', () => {
  const r=scanUiSource('<Text>{loading ? "Loading" : "Ready"}</Text>', 'busy.tsx');
  assert.deepEqual(r.entries.map(e=>e.source), ['Loading','Ready']);
  assert.ok(r.entries.every(e=>e.binding==='raw'));
});
test('inline locale pair cannot certify an unrelated untranslated occurrence', () => withTemp(root => {
  const {run,report}=runReport(root, {
    source:'<><Text>{locale === "zh-CN" ? "开始" : "Start"}</Text><Text>{t("Start")}</Text></>', map:{}
  }, ['--strict']);
  assert.equal(run.status, 1);
  assert.ok(report.missing.some(e=>e.source==='Start'));
}));

test('Text code typography keeps API syntax verbatim while labels remain translatable', () => {
  const r = scanUiSource('<><Text type="code" aria-label="API syntax">prop:value</Text><Text>base</Text><Text type="body">Read the guide</Text></>', 'a.tsx');
  assert.deepEqual(r.entries.map(e => normalize(e.source)), ['API syntax', 'base', 'Read the guide']);
});

for (const [target, reason] of [['', 'missing-translation'], ['Save {count}', 'unchanged-translation'], ['保存', 'placeholder-mismatch']]) {
  test(`production rejects supplied ${reason} even with English fallback`, () => withTemp(root => {
    const {run,report} = runReport(root, {source:'<Text>{t("Save {count}")}</Text>', map:{'Save {count}':target}}, [], 'production');
    assert.equal(run.status, 1);
    assert.equal(report.fallback.length, 0);
    assert.ok(report.invalidTranslations.some(x => x.reason === reason));
  }));
}
test('production rejects a broken catalog entry even if the page never references it', () => withTemp(root => {
  const {run,report} = runReport(root, {map:{Save:'保存', 'Unused {count}':'未使用'}}, [], 'production');
  assert.equal(run.status, 1);
  assert.ok(report.invalidTranslations.some(x => x.source === 'Unused {count}'));
}));
test('production rejects scan errors with English fallback enabled', () => withTemp(root => {
  const {run,report} = runReport(root, {missingRegistry:true}, [], 'production');
  assert.equal(run.status, 1);
  assert.equal(report.inventoryComplete, false);
}));
test('production strict mode still requires zero missing translations', () => withTemp(root => {
  const {run} = runReport(root, {source:'<Text>{t("Please sign in")}</Text>'}, ['--strict'], 'production');
  assert.equal(run.status, 1);
}));

test('Markdown code imports are not message placeholders; prose placeholders stay required', () => {
  assert.deepEqual(placeholderNames("Import `{Theme}` and set {count}"), ['count']);
  assert.equal(translationProblem("See the guide", "参见指南：`import {Theme} from 'example'`"), null);
  assert.equal(translationProblem("Set {count}", "设置 `{count}`"), 'placeholder-mismatch',
  );
});

test('built Storybook inventory uses actual rendered copy and the independent preview catalog', () =>
  withTemp(root => {
    put(
      root,
      'storybook-content.json',
      JSON.stringify({
        rows: [
          {
            source: 'An invisible source comment',
            path: 'apps/storybook/stories/Test.stories.tsx',
            field: 'component description',
          },
        ],
        renderedRows: [
          {
            source: 'A visible example name',
            path: 'apps/storybook/stories/Test.stories.tsx',
            field: 'derived story name',
          },
          {
            source: 'A rendered property explanation',
            path: 'apps/storybook/stories/Test.stories.tsx',
            field: 'rendered documentation text',
          },
        ],
        renderedDocs: {total: 1, completed: 1, errors: []},
      }),
    );
    const {run, report} = runReport(
      root,
      {
        previewMap: {
          'A visible example name': '可见示例名称',
          'A rendered property explanation': '渲染后的属性说明',
        },
      },
      ['--strict', '--storybook-content=storybook-content.json'],
    );
    assert.equal(run.status, 0, run.stdout + run.stderr);
    assert.equal(report.renderedInventoryEntries, 2);
    assert.equal(report.scopes.storybook.translated, 2);
    assert.equal(report.totals.missing, 0);
  }));

test('a failed rendered Storybook page prevents complete inventory certification', () =>
  withTemp(root => {
    put(
      root,
      'storybook-content.json',
      JSON.stringify({
        renderedRows: [],
        renderedDocs: {
          total: 1,
          completed: 0,
          errors: [{id: 'core-test--docs', error: 'render failed'}],
        },
      }),
    );
    const {run, report} = runReport(root, {}, [
      '--storybook-content=storybook-content.json',
    ]);
    assert.equal(run.status, 1);
    assert.equal(report.inventoryComplete, false);
  }));

test('Sandbox route display names are UI while arbitrary object names stay data', () => {
  const source = "const page = {name: 'Mobile Prototypes'};";
  assert.ok(
    scanUiSource(source, 'apps/sandbox/src/app/sandboxPages.ts').entries.some(
      entry => entry.source === 'Mobile Prototypes',
    ),
  );
  assert.ok(
    !scanUiSource(source, 'people.ts').entries.some(
      entry => entry.source === 'Mobile Prototypes',
    ),
  );
});

test('Storybook metadata paths and raw argument Markdown are distinct from example copy', () => {
  const source =
    "const meta = {title:'Core/Test',args:{title:'Visible / caption'},argTypes:{label:{description:'Use `value` here'}}};";
  const entries = scanUiSource(source, 'Test.stories.tsx').entries;
  assert.equal(
    entries.find(entry => entry.source === 'Core/Test').field,
    'storybook story path',
  );
  assert.equal(
    entries.find(entry => entry.source === 'Visible / caption').field,
    'object title',
  );
  assert.equal(
    entries.find(entry => entry.source === 'Use `value` here').field,
    'storybook documentation source',);
});

test('Storybook metadata can use a descriptive default-export name', () => {
  const entries = scanUiSource("const menuMeta = {title:'Core/Menu', args:{title:'Visible menu title'}}; export default menuMeta;", 'Menu.stories.tsx').entries;
  assert.equal(entries.find(entry => entry.source === 'Core/Menu').field, 'storybook story path');
  assert.equal(entries.find(entry => entry.source === 'Visible menu title').field, 'object title');
});

test('technical owner exclusions retain helpers shared by ordinary examples', () => {
  const source = `
    const common = () => <button>Shared</button>;
    const probe = () => <button>Probe label</button>;
    const meta = {};
    export default meta;
    export const Default = {render: common};
    export const Check = {render: () => <>{common()}{probe()}</>};
  `;
  const owners = exclusiveStoryOwners(source, 'Example.stories.tsx', [
    {exportName: 'Default', original: false},
    {exportName: 'Check', original: true},
  ]);
  assert.ok(owners.has('probe'));
  assert.ok(owners.has('Check'));
  assert.ok(!owners.has('common'));
  assert.ok(!owners.has('Default'));
  assert.ok(!owners.has('meta'));
});

test('preserved technical stories do not hide ordinary examples or shared helper labels', () => withTemp(root => {
  put(root, 'apps/storybook/stories/Test.stories.tsx', `
    const common = () => <button>Shared label</button>;
    const probe = () => <button>Raw probe label</button>;
    const meta = {title: 'Core/Test'};
    export default meta;
    export const Default = {render: common};
    export const Probe = {render: () => <>{common()}{probe()}</>};
  `);
  put(root, 'storybook-content.json', JSON.stringify({storyIndex: [
    {id: 'core-test--default', title: 'Core/Test', name: 'Default', exportName: 'Default', importPath: './stories/Test.stories.tsx'},
    {id: 'core-test--probe', title: 'Core/Test', name: 'Readiness / probe', exportName: 'Probe', importPath: './stories/Test.stories.tsx'},
  ], renderedRows: [
    {id: 'core-test--default', source: 'Default', path: 'apps/storybook/stories/Test.stories.tsx', field: 'derived story name'},
    {id: 'core-test--probe', source: 'Readiness / probe', path: 'apps/storybook/stories/Test.stories.tsx', field: 'derived story name'},
  ]}));
  const {run, report} = runReport(root, {previewMap: {'Shared label': '共享标签', Default: '默认'}}, ['--strict', '--storybook-content=storybook-content.json']);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.ok(report.excluded.some(entry => entry.source === 'Raw probe label' && entry.reason === 'verification-fixture-owner'));
  assert.ok(report.excluded.some(entry => entry.source === 'Readiness / probe'));
  assert.equal(report.scopes.storybook.translated, 2);
}));

test('build-time source audit uses the built story index without claiming rendered coverage', () => withTemp(root => {
  put(root, 'apps/storybook/stories/Probe.stories.tsx', `
    export default {title: 'Core/CalendarHydration'};
    export const OneMonth = {render: () => <button>Server render</button>};
  `);
  put(root, 'apps/storybook/dist/index.json', JSON.stringify({entries: {
    'core-calendarhydration--one-month': {type: 'story', id: 'core-calendarhydration--one-month', title: 'Core/CalendarHydration', name: 'One month', exportName: 'OneMonth', importPath: './stories/Probe.stories.tsx'},
  }}));
  const {run, report} = runReport(root, {}, ['--strict']);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.equal(report.storyIndexSource, 'built-storybook-index');
  assert.equal(report.renderedInventoryEntries, 0);
  assert.equal(report.runtimeVerified, false);
  assert.ok(report.excluded.some(entry => entry.path.endsWith('Probe.stories.tsx') && entry.field === 'verification fixture file'));
}));


test('audits buttonLabel fields in builtin block models as visible copy', () => {
  const result = scanUiSource('const model = {buttonLabel: "Click Me"}; <Hero buttonLabel="Get started" />;', 'page.tsx');
  assert.ok(result.entries.some(entry => entry.source === 'Click Me'));
  assert.ok(result.entries.some(entry => entry.source === 'Get started'));
});
