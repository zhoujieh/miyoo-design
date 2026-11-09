// Copyright (c) MiYoo.

import {transformAsync} from '@babel/core';
import path from 'node:path';
import manifest from '../docs/i18n/builtin-search-bindings.json' with {type: 'json'};
import plugin from './builtin-search-babel.cjs';
import stateManifest from '../docs/i18n/builtin-state-bindings.json' with {type: 'json'};
import statePlugin from './builtin-state-babel.cjs';
import modelManifest from '../docs/i18n/builtin-model-bindings.json' with {type: 'json'};
import modelPlugin from './builtin-model-babel.cjs';

export function builtinSearchVite(root) {
  const files = new Set(
    [...manifest, ...stateManifest, ...modelManifest].map(entry =>
      path.join(root, entry.path),
    ),
  );
  return {
    name: 'miyoo-reviewed-search-data',
    enforce: 'pre',
    async transform(code, id) {
      const filename = id.split('?')[0];
      if (!files.has(filename)) return;
      const result = await transformAsync(code, {
        filename,
        babelrc: false,
        configFile: false,
        plugins: [plugin, statePlugin, modelPlugin],
        parserOpts: {plugins: ['typescript', 'jsx']},
        sourceMaps: true,
      });
      return result && {code: result.code, map: result.map};
    },
  };
}
