// Copyright (c) MiYoo.

'use client';

import {useEffect, useLayoutEffect} from 'react';

/** SSR-safe layout effect that falls back to `useEffect` on the server. */
export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;
