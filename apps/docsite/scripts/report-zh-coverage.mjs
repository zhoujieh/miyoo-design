// MiYoo full-site language coverage inventory.
// Run AFTER generate-data.mjs. It reports missing visible content rather than
// treating a dictionary key count as a measure of site-wide completion.
// Strict mode is the release gate. Code examples, API identifiers and URLs
// are excluded by source type, not auto-translated.
import {readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync} from 'node:fs';
import {dirname, join, relative, extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parse} from '@babel/parser';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const repo = join(root, '..', '..');
const i18nDir = join(root, 'src/lib/i18n');
const generatedDir = join(root, 'src/generated');
const normalize = s => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '';
const catalog = new Map();
const occurrences = new Map();
const parseErrors = [];
const approvedOriginals = new Set([
  'React', 'Next.js', 'TypeScript', 'JavaScript', 'CSS', 'HTML',
  'StyleX', 'Tailwind', 'GitHub', 'MiYoo Design', 'Astryx',
  'API', 'CLI', 'MCP', 'Vercel', 'Storybook', 'npm', 'pnpm',
]);
const keysOfText = new Set([
  'label', 'title', 'description', 'placeholder', 'caption', 'heading',
  'subheading', 'message', 'tooltip', 'helperText', 'emptyLabel',
  'aria-label', 'ariaLabel', 'error', 'success', 'hint', 'text',
]);
const englishWord = /[a-z]{2,}/i;

function human(value) {
  const t = normalize(value);
  if (!t || !englishWord.test(t) || approvedOriginals.has(t)) return false;
  if (/^(?:https?:|\/|\.\/|@|--|#|var\(|[a-z_-]+\.(?:js|tsx?|css)|[A-Z][a-zA-Z]*\.[a-zA-Z]+)/.test(t)) return false;
  if (!/[\s-]/.test(t) && /^[a-zA-Z0-9_\-./]+$/.test(t)) {
    // PascalCase APIs and low-level property identifiers are not UI copy.
    if (/^[a-z]+[A-Z]|^use[A-Z]|^[A-Z][a-z]+[A-Z]/.test(t)) return false;
    if (/^[a-z0-9_]+$/.test(t)) return false;
    return t.length >= 3 && /^[A-Z][a-z]+$/.test(t);
  }
  if (/^[\d\s.:/+\-|]+$/.test(t)) return false;
  return true;
}

function add(area, path, field, value) {
  const source = normalize(value);
  if (!human(source)) return;
  const key = area + '\0' + source;
  const item = occurrences.get(key) ?? {area, source, locations: []};
  if (item.locations.length < 4) item.locations.push({path, field});
  occurrences.set(key, item);
}

function getRegistry(file, symbol) {
  const src = readFileSync(join(generatedDir, file), 'utf8');
  const match = src.match(new RegExp('export const ' + symbol + '(?::[^=\\n]+)?\\s*=\\s*'));
  if (!match) throw new Error('Missing generated registry '+file+':'+symbol);
  const from = match.index + match[0].length;
  const to = src.indexOf(';\n', from);
  if (to < 0) throw new Error('Could not parse generated registry ' + file);
  return JSON.parse(src.slice(from, to));
}

function loadCatalog() {
  for (const name of readdirSync(i18nDir)) {
    if (!/\.zh-CN\.ts$/.test(name)) continue;
    const source = readFileSync(join(i18nDir, name), 'utf8');
    const ast = parse(source, {sourceType: 'module', plugins: ['typescript']});
    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'ObjectProperty') {
        const key = node.key?.value ?? node.key?.name;
        const value = node.value?.value;
        if (typeof key === 'string' && typeof value === 'string') {
          const k = normalize(key);
          if (catalog.has(k) && catalog.get(k) !== value) {
            parseErrors.push('Conflicting translations of "' + k + '" in ' + name);
          }
          catalog.set(k, value);
        }
      }
      for (const [k, v] of Object.entries(node)) {
        if (k === 'loc' || k === 'extra' || k === 'comments' || k === 'tokens') continue;
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === 'object') walk(v);
      }
    }
    walk(ast.program);
  }
  const authored = getRegistry('authorTranslationsZhCN.ts', 'authorZhCN');
  for (const [key, value] of Object.entries(authored)) {
    if (!catalog.has(normalize(key))) catalog.set(normalize(key), value);
  }
  // Blog metadata is stored in a generated sidecar catalog rather than a
  // hand-authored TypeScript message map.
  const blogCopy = getRegistry('blogZhCN.ts','blogCopyZhCN');
  for(const [key,value] of Object.entries(blogCopy))catalog.set(normalize(key),value);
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
    for (const row of block.rows ?? []) for (const x of row) add('guide', path, 'table cell', x);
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
  const posts=getRegistry('blogRegistry.ts','blogPosts');
  for(const x of posts) {
    const loc='/blog/'+x.slug;
    for(const k of ['title','description','dek','coverAlt']) add('blog',loc,k,x[k]);
    for(const v of x.tags ?? []) add('blog',loc,'tag',v);
    for(const v of x.relatedDocs ?? []) add('blog',loc,'related link',v.title);
    // A full article needs a reviewed translation of its complete Markdown,
    // rather than sentence-by-sentence replacements that can break live fences.
    const file = join(root,'src/content/blog/zh-CN',x.slug+'.md');
    if (!existsSync(file)) add('blog body',loc,'complete post ('+x.slug+')','Untranslated article: '+x.slug);
  }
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
    const source=readFileSync(file,'utf8');
    let ast;
    try {
      ast=parse(source,{sourceType:'module',plugins:['typescript','jsx'],errorRecovery:true});
    } catch (error) {
      parseErrors.push('Unable to scan '+rel+': '+error.message); continue;
    }
    function walk(node) {
      if(!node || typeof node!=='object')return;
      if(node.type==='JSXText') add(area,rel,'JSX text',node.value);
      if(node.type==='JSXAttribute') {
        const name=node.name?.name;
        if(keysOfText.has(name)) {
          const v=node.value;
          if(v?.type==='StringLiteral')add(area,rel,'attribute '+name,v.value);
          if(v?.type==='JSXExpressionContainer' && v.expression?.type==='StringLiteral') add(area,rel,'attribute '+name,v.expression.value);
        }
      }
      if(node.type==='CallExpression' && node.callee?.type==='Identifier' && node.callee.name==='t' && node.arguments[0]?.type==='StringLiteral') {
        add(area,rel,'translation call',node.arguments[0].value);
      }
      if(node.type==='ObjectProperty') {
        const key=node.key?.name??node.key?.value;
        if(keysOfText.has(key)&&node.value?.type==='StringLiteral')add(area,rel,'object '+key,node.value.value);
      }
      for(const [k,v] of Object.entries(node)) {
        if(k==='loc'||k==='extra'||k==='comments'||k==='tokens')continue;
        if(Array.isArray(v))v.forEach(walk);
        else if(v && typeof v==='object')walk(v);
      }
    }
    walk(ast.program);
  }
}

loadCatalog();
scanDocs();
scanTsx();

const scopes={};
const missing=[];
for(const x of occurrences.values()) {
  const ok=catalog.has(x.source) && normalize(catalog.get(x.source))!==x.source;
  const s=scopes[x.area]??={translated:0,missing:0};
  s[ok?'translated':'missing']++;
  if(!ok)missing.push(x);
}
missing.sort((a,b)=>a.area.localeCompare(b.area)||a.source.localeCompare(b.source));
const total=Object.values(scopes).reduce((n,s)=>n+s.translated+s.missing,0);
const translated=Object.values(scopes).reduce((n,s)=>n+s.translated,0);
const report={
  generatedAt:new Date().toISOString(),
  model:'Unique English UI and documentation strings by content surface; code identifiers and snippets excluded',
  totals:{total,translated,missing:total-translated,coverage:total?Number((100*translated/total).toFixed(2)):0},
  scopes,
  parseErrors,
  missing,
};
mkdirSync(generatedDir,{recursive:true});
writeFileSync(join(generatedDir,'i18nCoverageReport.json'),JSON.stringify(report,null,2)+'\n');
console.log('MiYoo i18n coverage: '+translated+'/'+total+' ('+report.totals.coverage+'%) — '+report.totals.missing+' untranslated entries.');
for(const [area,s] of Object.entries(scopes))console.log('  '+area+': '+s.translated+' translated / '+s.missing+' missing');
for(const area of Object.keys(scopes)){
  const examples=missing.filter(x=>x.area===area).slice(0,3);
  for(const item of examples)console.log('    MISSING '+JSON.stringify(item.source.slice(0,110))+' @ '+item.locations[0]?.path);
}
if(parseErrors.length) {
  console.warn('i18n inventory scan warnings: '+parseErrors.length);
  for(const warning of parseErrors) console.warn('  '+warning);
}
// A production release cannot silently publish partial Chinese coverage.
const strict = process.argv.includes('--strict') || process.env.VERCEL_ENV === 'production';
if(strict&&(missing.length||parseErrors.length)) {
  console.error('Missing site translations. See src/generated/i18nCoverageReport.json before publishing.');
  process.exitCode=1;
}
