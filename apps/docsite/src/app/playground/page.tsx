// Copyright (c) Meta Platforms, Inc. and affiliates.

import type {Metadata} from 'next';
import {Suspense} from 'react';
import {PlaygroundClient} from './PlaygroundClient';
import {pageMetadata} from '../../lib/pageMetadata';

export const metadata: Metadata = pageMetadata({
  title: 'Playground',
  description: 'Interactive playground for MiYoo Design components and themes',
  path: '/playground',
});

export default function PlaygroundPage() {
  return (
    <Suspense fallback={null}>
      <PlaygroundClient />
    </Suspense>
  );
}
