// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import type {Metadata} from 'next';
import {pageMetadata} from '../../../lib/pageMetadata';
import {MotionPlayground} from './MotionPlayground';

export const metadata: Metadata = pageMetadata({
  title: 'Motion 动效原语',
  description:
    '体验 MiYoo Design 的 5 套通用动效原语：Tokens、MorphSurface、FluidContent、SharedIndicator / AnimatedNumber 与 ViewMorph。',
  path: '/motion',
});

export default function MotionPage() {
  return <MotionPlayground />;
}
