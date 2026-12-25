// Copyright (c) MiYoo.

import {useEffect, useState, type RefObject} from 'react';

export interface ElementSize {
  width: number;
  height: number;
}

/**
 * Observe an element's border-box dimensions via ResizeObserver without
 * forcing synchronous layout reads during animations.
 */
export function useElementSize<T extends HTMLElement>(
  ref: RefObject<T | null>,
): ElementSize {
  const [size, setSize] = useState<ElementSize>({width: 0, height: 0});

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const update = (width: number, height: number) => {
      setSize(prev =>
        prev.width === width && prev.height === height ? prev : {width, height},
      );
    };

    const rect = element.getBoundingClientRect();
    update(rect.width, rect.height);

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(entries => {
      const entry = entries[0];
      if (!entry) {
        return;
      }
      const borderBox = entry.borderBoxSize?.[0];
      if (borderBox) {
        update(borderBox.inlineSize, borderBox.blockSize);
      } else {
        update(entry.contentRect.width, entry.contentRect.height);
      }
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
