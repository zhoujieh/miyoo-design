// Copyright (c) MiYoo.
// Turn authored Chinese reference translations into a site-wide lookup catalog.
// Do not replace component identifiers, code snippets, or unreviewed prose.

function normalized(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

function record(catalog, source, translated) {
  const english = normalized(source);
  const chinese = normalized(translated);
  if (
    !english ||
    !chinese ||
    english === chinese ||
    !/[\u3400-\u9fff]/u.test(chinese) ||
    // Raw CLI link macros are not supported by the site's markdown renderer.
    chinese.includes('{@') ||
    catalog.has(english)
  ) {
    return;
  }
  catalog.set(english, chinese);
}

function byIndex(catalog, source, translated, key = 'description') {
  if (!Array.isArray(source) || !Array.isArray(translated)) return;
  // An edited or shortened translation must never label the wrong entry.
  if (source.length !== translated.length) return;
  for (let i = 0; i < source.length; i++) {
    const en = source[i];
    const zh = translated[i];
    if (!en || !zh) continue;
    if (typeof en === 'string' && typeof zh === 'string') {
      record(catalog, en, zh);
    } else if (typeof en === 'object' && typeof zh === 'object') {
      if (
        Object.hasOwn(en, 'guidance') &&
        Object.hasOwn(zh, 'guidance') &&
        en.guidance !== zh.guidance
      ) {
        continue;
      }
      record(catalog, en[key], zh[key]);
      record(catalog, en.name, zh.name);
      if (Array.isArray(en.states) && Array.isArray(zh.states)) {
        byIndex(catalog, en.states, zh.states);
      }
    }
  }
}

function componentFields(catalog, source, translated) {
  if (!source || !translated) return;
  record(catalog, source.displayName, translated.displayName);
  record(catalog, source.description, translated.description);
  const propDescriptions = translated.propDescriptions || {};
  for (const prop of source.props || []) {
    record(catalog, prop.description, propDescriptions[prop.name]);
  }
  for (const prop of source.params || []) {
    record(catalog, prop.description, translated.paramDescriptions?.[prop.name]);
  }
  for (const prop of source.returns || []) {
    record(catalog, prop.description, translated.returnDescriptions?.[prop.name]);
  }
  usageFields(catalog, source.usage, translated.usage);
}

function usageFields(catalog, source, translated) {
  if (!source || !translated) return;
  record(catalog, source.description, translated.description);
  record(catalog, source.keyboard, translated.keyboard);
  byIndex(catalog, source.features, translated.features);
  byIndex(catalog, source.notes, translated.notes);
  byIndex(catalog, source.bestPractices, translated.bestPractices);
  byIndex(catalog, source.anatomy, translated.anatomy);
  byIndex(catalog, source.accessibility, translated.accessibility);
}

/** Match by component name, never by display position across sibling docs. */
export function collectComponentZh(catalog, doc, translated) {
  if (!doc || !translated) return;
  componentFields(catalog, doc, translated);
  const translations = new Map(
    (translated.components || [])
      .filter(component => component && component.name)
      .map(component => [component.name, component]),
  );
  for (const entry of doc.components || []) {
    const localized = translations.get(entry.name);
    if (localized) componentFields(catalog, entry, localized);
  }
}

function contentBlock(catalog, source, translated) {
  if (!source || !translated || source.type !== translated.type) return;
  if (source.type === 'prose' || source.type === 'heading') {
    record(catalog, source.text, translated.text);
  } else if (source.type === 'list') {
    byIndex(catalog, source.items, translated.items);
  } else if (source.type === 'table') {
    byIndex(catalog, source.headers, translated.headers);
    if (
      Array.isArray(source.rows) && Array.isArray(translated.rows) &&
      source.rows.length === translated.rows.length
    ) {
      for (let i = 0; i < source.rows.length; i++) {
        byIndex(catalog, source.rows[i], translated.rows[i]);
      }
    }
  }
  // Code source is intentionally excluded even when a localized block supplies it.
}

/** Adapt published .doc.zh.mjs references without altering canonical code. */
export function collectReferenceZh(catalog, doc, translated) {
  if (!doc || !translated) return;
  record(catalog, doc.title, translated.title);
  record(catalog, doc.description, translated.description);
  const sourceSections = new Map(
    (doc.sections || []).filter(Boolean).map(section => [section.title, section]),
  );
  for (const localizedSection of translated.sections || []) {
    if (!localizedSection) continue;
    const section = sourceSections.get(localizedSection.section);
    if (!section) continue;
    record(catalog, section.title, localizedSection.title);
    const a = section.content || [];
    const b = localizedSection.content || [];
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      if (b[i]) contentBlock(catalog, a[i], b[i]);
    }
  }
}
