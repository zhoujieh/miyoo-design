// Copyright (c) Meta Platforms, Inc. and affiliates.

/* global module, require, process, __dirname */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('node:path');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const {
  stylexModuleResolution,
} = require('../../scripts/stylex-module-resolution.cjs');

// eslint-disable-next-line @typescript-eslint/no-require-imports
const {readFileSync} = require('node:fs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const {createHash} = require('node:crypto');

// Next's Babel cache must change when reviewed bindings or build adapters change.
const bindingsRevision = createHash('sha256')
  .update(
    [
      'docs/i18n/builtin-search-bindings.json',
      'docs/i18n/builtin-state-bindings.json',
      'docs/i18n/builtin-model-bindings.json',
      'scripts/builtin-binding-source.cjs',
      'scripts/builtin-search-babel.cjs',
      'scripts/builtin-state-babel.cjs',
      'scripts/builtin-model-babel.cjs',
    ]
      .map(file => readFileSync(path.join(__dirname, '../..', file), 'utf8'))
      .join('\n'),
  )
  .digest('hex');

const dev = process.env.NODE_ENV !== 'production';

module.exports = {
  presets: ['next/babel'],
  plugins: [
    [
      path.join(__dirname, '../../scripts/builtin-search-babel.cjs'),
      {bindingsRevision},
    ],
    [
      path.join(__dirname, '../../scripts/builtin-state-babel.cjs'),
      {bindingsRevision},
    ],
    [
      path.join(__dirname, '../../scripts/builtin-model-babel.cjs'),
      {bindingsRevision},
    ],
    [
      '@stylexjs/babel-plugin',
      {
        dev,
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        aliases: {
          '@/*': [path.join(__dirname, '*')],
        },
        classNamePrefix: 'p',
        unstable_moduleResolution: stylexModuleResolution,
      },
    ],
  ],
};
