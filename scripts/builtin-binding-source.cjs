// Copyright (c) MiYoo.

const path = require('node:path');
const fs = require('node:fs');
const normalize = source => source.replace(/\r\n?/g, '\n').trim();

/** Generated copies qualify only when their complete source equals a reviewed file. */
module.exports = function builtinBindingSource(
  root,
  filename,
  source,
  manifest,
) {
  const relative = path.relative(root, filename || '').replaceAll('\\', '/');
  if (manifest.some(recipe => recipe.path === relative)) return relative;
  if (
    !/^apps\/docsite\/src\/generated\/(?:showcases|examples)\//.test(relative)
  )
    return null;
  const basename = path.basename(relative);
  const candidates = manifest.filter(
    recipe =>
      recipe.path.startsWith('packages/cli/assets/templates/blocks/') &&
      path.basename(recipe.path) === basename,
  );
  const matches = [...new Set(candidates.map(recipe => recipe.path))].filter(
    file =>
      normalize(fs.readFileSync(path.join(root, file), 'utf8')) ===
      normalize(source),
  );
  return matches.length === 1 ? matches[0] : null;
};
