// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file main.tsx
 * @input The shared preview view and docsite theme/style entry
 * @output Standalone React preview entry for the authenticated Vercel document
 * @position Vite single-file entry; build output inlines its scripts/styles
 *   and the TypeScript compiler into index.html.
 */

import React from 'react';
import {createRoot} from 'react-dom/client';
import Preview from '../src/app/playground/preview/Preview';
import './styles.css';

const compiler = (window as unknown as {
  ts?: typeof import('typescript');
}).ts;

const rootElement = document.getElementById('preview-root');
if (!rootElement) {
  throw new Error('Missing #preview-root for the playground preview');
}

createRoot(rootElement).render(<Preview compiler={compiler ?? null} />);
