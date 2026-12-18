// Copyright (c) Meta Platforms, Inc. and affiliates.

import {describe, expect, it} from 'vitest';
import CommunityPage from '../app/(site)/community/page';

describe('archived community route', () => {
  it('returns notFound in the MiYoo docsite', () => {
    expect(() => CommunityPage()).toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  });
});
