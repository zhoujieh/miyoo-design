// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file page.tsx
 * @input The docsite theme-mode provider
 * @output Next.js wrapper for the shared isolated playground preview
 * @position Local Next.js route; the protected standalone deployment uses the
 *   adjacent Vite entry and does not import this wrapper.
 */

'use client';

import {useThemeMode} from '../../providers';
import Preview from './Preview';

export default function PreviewPage() {
  const {mode} = useThemeMode();
  return <Preview siteMode={mode} />;
}
