// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * MiYoo CLI integrations. MiYoo site commands select the workspace content
 * target (called canary upstream) in every environment, including production,
 * so private project assets and upstream integrations use one source baseline.
 */
export default {
  integrations: [
    '@zhoujieh/miyoo-design',
    '@astryxdesign/lab',
    '@astryxdesign/charts',
    '@astryxdesign/richtext',
    '@astryxdesign/vega',
  ],
};
