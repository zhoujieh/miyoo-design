// Copyright (c) MiYoo.

'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {useLocale} from './LocaleContext';

/** Initial sample text only. Never translate a later user update or reset it on a toggle. */
export function useBuiltinState<T extends string>(
  original: T,
  chinese: string,
  enabled = true,
): [T, Dispatch<SetStateAction<T>>] {
  const {locale, ready} = useLocale();
  const [value, setValue] = useState<T>(() =>
    enabled && ready && locale === 'zh-CN' ? (chinese as T) : original,
  );
  const seeded = useRef(ready);
  const touched = useRef(false);
  const change = useCallback<Dispatch<SetStateAction<T>>>(next => {
    touched.current = true;
    setValue(next);
  }, []);
  useEffect(() => {
    if (!ready || seeded.current) {
      return;
    }
    seeded.current = true;
    if (!touched.current && enabled) {
      setValue(locale === 'zh-CN' ? (chinese as T) : original);
    }
  }, [ready, locale, chinese, original, enabled]);
  return [value, change];
}
