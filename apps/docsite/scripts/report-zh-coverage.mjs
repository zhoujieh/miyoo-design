// MiYoo full-site language coverage inventory.
// Run AFTER generate-data.mjs. It reports missing visible content rather than
// treating a dictionary key count as a measure of site-wide completion.
// Strict mode additionally requires complete translation coverage. Code examples, API identifiers and URLs
// are excluded by source type, not auto-translated.
import {readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  normalize, exclusionReason, translationProblem, readStaticValue,
  loadRuntimeCatalog, scanUiSource, scanBrandSource,
} from './lib/i18n-audit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const repo = join(root, '..', '..');
const i18nDir = join(root, 'src/lib/i18n');
const generatedDir = join(root, 'src/generated');
const referenceTableColumns = new Set(JSON.parse(readFileSync(join(i18nDir, 'reference-table-columns.json'), 'utf8')));
const catalog = new Map();
const occurrences = new Map();
const parseErrors = [];
const excluded = [];
const bindingReview = [];
const previewLocalized = [];
const dynamicCopy = [];
const catalogOverrides = [];

const preservedUiNames = new Set([
  'React', 'Next.js', 'TypeScript', 'JavaScript', 'CSS', 'HTML', 'StyleX', 'Tailwind',
  'GitHub', 'MiYoo', 'Astryx', 'API', 'CLI', 'MCP', 'Vercel', 'Storybook', 'npm',
  'pnpm', 'Android', 'Linux', 'macOS', 'Windows', 'UTC', 'APAC', 'EMEA', 'AMER',
  'ARR', 'MRR', 'EN', 'FR', 'ISO', 'SMS', 'CDN', 'CSV', 'CTA', 'CVC', 'DAU / MAU',
  'USD', 'ZIP', 'GPT-4o', 'GraphQL', 'SolidJS', 'Node.js', 'iOS', 'Safari', 'Chrome',
  'MMLU-Pro', 'SSO / SAML', 'Aa', 'sm', 'xsm', 'lg', 'md', 'px', 'rem', 'em',
  'Inter', 'Roboto', 'DM Sans', 'Figtree', 'IBM Plex Sans', 'Noto Sans', 'Poppins',
  'Source Sans', 'XL', 'A-Z', 'Z-A', 'COLORFUL', 'edge-cdn', 'src', 'xds',
  'Chevron', 'Dot',
]);

function visibleTermWithTechnicalName(area, field, source) {
  if (!['chrome', 'template preview', 'component demo'].includes(area)) return false;
  if (!['displayName', 'JSX text', 'JSX child'].includes(field) &&
      !/^(?:attribute|object) (?:label|title|description|placeholder|tooltip|heading|text)$/.test(field)) {
    return false;
  }
  return source.length >= 2 && /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/.test(source) &&
    !/[a-z][A-Z]/.test(source) && !preservedUiNames.has(source);
}

function add(area, path, field, value, extra = {}) {
  // MarkdownText looks up each paragraph independently; audit those real keys.
  if (area === 'component' && typeof value === 'string' && !extra.paragraph) {
    const paragraphs = value.trim().split(/\n{2,}/).filter(Boolean);
    if (paragraphs.length > 1) for (const paragraph of paragraphs) {
      add(area, path, field + ' paragraph', paragraph, {...extra, paragraph: true});
    }
  }
  const source = normalize(value);
  const reason = exclusionReason(value);
  const visibleTechnicalName = reason === 'technical-name' &&
    visibleTermWithTechnicalName(area, field, source);
  if (reason && !visibleTechnicalName) {
    if (!['empty', 'non-English', 'already-Chinese'].includes(reason)) {
      excluded.push({area, source, reason, path, field, ...extra});
    }
    return;
  }
  const key = area + '\0' + source + (extra.translation != null ? '\0' + path + '\0' + field + '\0' + (extra.line ?? '') : '');
  const item = occurrences.get(key) ?? {area, source, locations: [], occurrenceCount: 0};
  item.occurrenceCount++;
  if (item.locations.length < 4) item.locations.push({path, field, ...extra});
  if (extra.translation != null) item.translation = extra.translation;
  occurrences.set(key, item);
}

function getRegistry(file, symbol) {
  return readStaticValue(readFileSync(join(generatedDir, file), 'utf8'), symbol, file);
}

function loadCatalog() {
  const loaded = loadRuntimeCatalog(join(i18nDir, 'messages.ts'));
  for (const [key, value] of loaded.catalog) catalog.set(key, value);
  parseErrors.push(...loaded.errors);
  catalogOverrides.push(...loaded.overrides);
}

function scanBrand() {
  const path = 'apps/docsite/src/lib/miyooBrand.ts';
  const result = scanBrandSource(readFileSync(join(repo, path), 'utf8'), path);
  parseErrors.push(...result.errors);
  for (const pair of result.pairs) add('brand', path, pair.field, pair.source, {
    binding: 'bilingual-catalog', translation: pair.translation,
  });
}

function contentProse(block, path) {
  if (!block || typeof block !== 'object') return;
  const kind = block.type;
  if (kind === 'prose' || kind === 'heading') add('guide', path, kind, block.text);
  else if (kind === 'code') add('guide', path, 'code label', block.label);
  else if (kind === 'list') {
    for (const x of block.items ?? []) add('guide', path, 'list', x);
  } else if (kind === 'table') {
    for (const x of block.headers ?? []) add('guide', path, 'table heading', x);
    for (const row of block.rows ?? []) for (const [index, value] of row.entries()) {
      if (referenceTableColumns.has(block.headers?.[index])) {
        excluded.push({area: 'guide', source: normalize(value), reason: 'reference-table-value', path, field: block.headers[index]});
      } else add('guide', path, 'table cell', value);
    }
  }
}

function scanDocs() {
  const groups = getRegistry('componentRegistry.ts','components');
  for (const [pkg, entries] of Object.entries(groups)) for (const c of entries) {
    const loc = '/components/' + c.name;
    add('component',loc,'displayName',c.displayName);
    add('component',loc,'description',c.description);
    for (const p of c.props ?? []) add('component',loc,'prop '+p.name,p.description);
    for (const p of c.params ?? []) add('component',loc,'param '+p.name,p.description);
    for (const p of c.returns ?? []) add('component',loc,'return '+p.name,p.description);
    const usage=c.usage ?? {};
    add('component',loc,'usage',usage.description);
    add('component',loc,'keyboard',usage.keyboard);
    for(const s of usage.features ?? []) add('component',loc,'feature',s);
    for(const s of usage.notes ?? []) add('component',loc,'note',s);
    for(const p of usage.bestPractices ?? []) add('component',loc,'best practice',p.description);
    for(const p of usage.anatomy ?? []) {
      add('component',loc,'anatomy label',p.name);
      add('component',loc,'anatomy description',p.description);
    }
    for(const p of usage.accessibility ?? []) {
      for(const k of ['name','description','criterion','requirement','category']) add('component',loc,'a11y '+k,p[k]);
      for(const s of p.states ?? []) add('component',loc,'a11y state',s);
    }
    const scanCoverage = value => {
      if (Array.isArray(value)) { for (const item of value) scanCoverage(item); }
      else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) {
        if (['label', 'title', 'description', 'detail', 'applicability', 'status'].includes(key)) add('component', loc, 'a11y coverage ' + key, item);
        else if (key === 'notMeasured') for (const text of item ?? []) add('component', loc, 'a11y not measured', text);
        if (item && typeof item === 'object') scanCoverage(item);
      }
    };
    scanCoverage(usage.accessibilityThemeCoverage);
    for(const v of c.theming?.vars ?? []) add('component',loc,'theming variable',v.description);
    for(const v of c.theming?.componentIcons ?? []) add('component',loc,'icon slot',v.description);
  }
  const guides=getRegistry('docsRegistry.ts','docTopics');
  for(const g of guides) {
    const loc='/docs/'+g.topic;
    add('guide',loc,'title',g.title);
    add('guide',loc,'description',g.description);
    for(const s of g.sections ?? []) {
      add('guide',loc,'section heading',s.title);
      for(const block of s.content ?? []) contentProse(block,loc);
    }
  }
  const templates=getRegistry('templateMetadataRegistry.ts','templateMetadata');
  for(const x of templates) {
    const loc='/templates?preview='+x.slug;
    for(const k of ['name','description','category']) add('template',loc,k,x[k]);
  }
  const blocks=getRegistry('blockRegistry.ts','blocks');
  for(const x of blocks) {
    const loc='/components/'+(x.exampleFor ?? x.name ?? x.dirName);
    for(const k of ['name','displayName','description']) add('demo metadata',loc,k,x[k]);
  }
  // The imported historical Astryx blog is not published as MiYoo content.
  // Do not report those posts as missing MiYoo translations.
}

function walkDirectory(dir, result=[]) {
  if(!existsSync(dir))return result;
  for(const ent of readdirSync(dir,{withFileTypes:true})) {
    if(ent.name==='generated'||ent.name==='__tests__'||ent.name==='node_modules')continue;
    const path=join(dir,ent.name);
    if(ent.isDirectory())walkDirectory(path,result);
    else if(/\.tsx?$/.test(ent.name) && !/\.(?:test|spec|d)\.tsx?$/.test(ent.name))result.push(path);
  }
  return result;
}
function scanTsx() {
  const roots=[
    ['chrome',join(root,'src/components')],
    ['chrome',join(root,'src/app')],
    ['template preview',join(repo,'packages/cli/assets/templates/pages')],
    ['component demo',join(repo,'packages/cli/assets/templates/blocks')],
  ];
  for(const [area,dir] of roots) for(const file of walkDirectory(dir)) {
    const rel=relative(repo,file).replace(/\\/g,'/');
    // Legacy Astryx marketing, blog, release notes and community are archived.
    // Keep component/docs/Playground content in the strict translation gate.
    if (
      rel.includes('/src/components/blog/') ||
      rel.includes('/src/app/blog/') ||
      rel.includes('/src/app/(site)/community/') ||
      rel.includes('/src/app/(docs)/changelog/') ||
      rel.includes('/src/app/(site)/_landing/BlogShowcase.tsx')
    ) continue;
    const source=readFileSync(file,'utf8');
    const consumerFile = join(root, 'src/app/playground/themeEditor/BaseStylesPanel.tsx');
    const context = rel.endsWith('/playground/themeEditor/constants.ts') && existsSync(consumerFile)
      ? {themeConsumerSource: readFileSync(consumerFile, 'utf8')} : {};
    const scan = scanUiSource(source, rel, context);
    parseErrors.push(...scan.errors);
    for (const entry of scan.entries) {
      add(area, rel, entry.field, entry.source, {line: entry.line, binding: entry.binding, ...(entry.translation != null ? {translation: entry.translation} : {})});
      const eligibleVisibleTerm = !exclusionReason(entry.source) ||
        visibleTermWithTechnicalName(area, entry.field, normalize(entry.source));
      if (entry.binding === 'raw' && eligibleVisibleTerm) {
        const isPreviewSource = rel.startsWith('packages/cli/assets/templates/') ||
          (rel.endsWith('/src/app/(site)/themes/page.tsx') && source.includes('<LocalizedPreview>'));
        if (isPreviewSource) {
          previewLocalized.push({area, path: rel, ...entry, binding: 'preview-localization-candidate',
            note: 'Preview text has a localization path; rendered nodes, portals and interactive states still require browser verification. CLI source remains unchanged.'});
        } else {
          bindingReview.push({area, path: rel, ...entry,
            note: 'Raw JSX: a dictionary entry alone does not prove runtime localization.'});
        }
      }
    }
    dynamicCopy.push(...scan.dynamic.map(entry => ({
      area, path: rel, ...entry,
      binding: catalog.has(normalize(entry.pattern)) ? 'localized-pattern' : 'review',
    })));
  }
}

try {
  loadCatalog();
  scanDocs();
  scanTsx();
  scanBrand();
} catch (error) {
  parseErrors.push('Incomplete inventory: ' + error.message);
}

const scopes={};
const missing=[];
const fallback=[];
const invalidTranslations=[];
// Validate supplied catalogs even when a key is not currently used by a page.
for (const [source, target] of catalog) {
  const problem = translationProblem(source, target);
  if (problem && (problem !== 'unchanged-translation' || !exclusionReason(source))) {
    invalidTranslations.push({source, reason: problem});
  }
}
for(const x of occurrences.values()) {
  const problem = translationProblem(x.source, x.translation ?? catalog.get(x.source));
  const ok = problem == null;
  const s=scopes[x.area]??={translated:0,missing:0};
  s[ok?'translated':'missing']++;
  if(!ok) {
    const item = {...x, reason: problem};
    missing.push(item);
    // Only absent values can use the runtime's English fallback. An empty,
    // unchanged or malformed supplied translation remains a quality error.
    if (x.translation == null && !catalog.has(x.source)) fallback.push(item);
    else invalidTranslations.push(item);
  }
}
missing.sort((a,b)=>a.area.localeCompare(b.area)||a.source.localeCompare(b.source));
const total=Object.values(scopes).reduce((n,s)=>n+s.translated+s.missing,0);
const translated=Object.values(scopes).reduce((n,s)=>n+s.translated,0);
const dynamicReview=dynamicCopy.filter(entry => entry.binding !== 'localized-pattern' &&
  !entry.expression.includes('@import url('));
if (!total) parseErrors.push('Inventory unexpectedly empty; coverage cannot be certified.');
const report={
  generatedAt:new Date().toISOString(),
  model:'Static catalog coverage; not a measurement of rendered-page translation coverage',
  metric:'catalog-availability',
  runtimeVerified:false,
  inventoryComplete:parseErrors.length===0,
  totals:{total,translated,missing:total-translated,coverage:parseErrors.length?null:total?Number((100*translated/total).toFixed(2)):0},
  scopes,
  policy: {englishFallbackAllowed: true, completenessRequired: process.argv.includes('--strict')},
  fallback,
  invalidTranslations,
  parseErrors,
  missing,
  excluded,
  bindingReview,
  previewLocalized,
  dynamicCopy,
  dynamicReview,
  catalogOverrides,
};
mkdirSync(generatedDir,{recursive:true});
writeFileSync(join(generatedDir,'i18nCoverageReport.json'),JSON.stringify(report,null,2)+'\n');
console.log('MiYoo i18n catalog coverage (not rendered UI coverage): '+translated+'/'+total+' ('+report.totals.coverage+'%) — '+report.totals.missing+' untranslated entries.');
for(const [area,s] of Object.entries(scopes))console.log('  '+area+': '+s.translated+' translated / '+s.missing+' missing');
for(const area of Object.keys(scopes)){
  const examples=missing.filter(x=>x.area===area).slice(0,3);
  for(const item of examples)console.log('    MISSING '+JSON.stringify(item.source.slice(0,110))+' @ '+item.locations[0]?.path);
}
console.log('Raw JSX candidates needing runtime-binding review: ' + bindingReview.length);
console.log('Dynamic text expressions needing review: ' + dynamicReview.length +
  ' (' + (dynamicCopy.length - dynamicReview.length) + ' localized by pattern)');
console.log('Auditable technical exclusions: ' + excluded.length);
if(parseErrors.length) {
  console.warn('i18n inventory scan warnings: '+parseErrors.length);
  for(const warning of parseErrors) console.warn('  '+warning);
}
// English fallback is permitted by the current release policy. Keep the full
// missing inventory and an explicit --strict gate for Chinese completion.
const strict = process.argv.includes('--strict');
console.log('English fallback entries: ' + fallback.length);
console.log('Invalid supplied translations: ' + invalidTranslations.length);
if (parseErrors.length || invalidTranslations.length || (strict && fallback.length)) {
  console.error('Site translation check failed: ' + parseErrors.length + ' scan errors, ' +
    invalidTranslations.length + ' invalid translations' +
    (strict ? ', ' + fallback.length + ' missing translations (--strict)' : '') +
    '. See src/generated/i18nCoverageReport.json.');
  process.exitCode = 1;
} else if (fallback.length) {
  console.warn('Incomplete Chinese coverage: ' + fallback.length +
    ' entries may fall back to English. This build does not certify full localization.');
}
