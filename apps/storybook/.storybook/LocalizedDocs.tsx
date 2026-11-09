// Copyright (c) MiYoo.

import {useLayoutEffect, useRef, useMemo, type ComponentProps} from 'react';
import {DocsContainer} from '@storybook/addon-docs/blocks';
import {preservedStoryReason} from '../../docsite/src/lib/i18n/storybookPolicy.mjs';
import docsProseSelectors from './docs-prose-selectors.json';
import {PreviewLocaleProvider} from '../../docsite/src/components/PreviewLocaleProvider';
import {useLocalizedPreview} from '../../docsite/src/components/LocalizedPreview';

// Only authored prose and story headings. API/type/default/control columns,
// official Storybook chrome, source blocks and story canvases stay independent.
const proseSelector = docsProseSelectors.join(', ');

function LocalizedDocsCopy({
  originalIds,
  allOriginal,
}: {
  originalIds: ReadonlySet<string>;
  allOriginal: boolean;
}) {
  const apiValues = useRef(new Set<string>());
  const localize = useLocalizedPreview<HTMLElement>(
    undefined,
    undefined,
    true,
    apiValues.current,
  );
  useLayoutEffect(() => {
    if (allOriginal) {
      return;
    }
    const roots = new Map<HTMLElement, (() => void) | void>();
    const scan = () => {
      document
        .querySelectorAll(
          '.sbdocs-title, .docblock-argstable tbody tr > td:first-child',
        )
        .forEach(element => {
          const value = element.textContent?.trim().replace(/\*$/, '');
          if (value) {
            apiValues.current.add(value);
          }
        });
      for (const [root, dispose] of roots) {
        if (!root.isConnected) {
          dispose?.();
          roots.delete(root);
        }
      }
      document.querySelectorAll<HTMLElement>(proseSelector).forEach(root => {
        const id = root
          .closest('.sb-anchor')
          ?.id.replace(/^anchor--(?:primary--)?/, '');
        if (id && originalIds.has(id)) {
          return;
        }
        if (!roots.has(root)) {
          roots.set(root, localize(root));
        }
      });
    };
    scan();
    const observer = new MutationObserver(scan);
    observer.observe(document.body, {childList: true, subtree: true});
    return () => {
      observer.disconnect();
      roots.forEach(dispose => dispose?.());
    };
  }, [localize, originalIds, allOriginal]);
  return null;
}

export function LocalizedDocs(props: ComponentProps<typeof DocsContainer>) {
  const fixtures = useMemo(() => {
    const stories = props.context.componentStories();
    const ids = new Set(
      stories
        .filter(story => preservedStoryReason(story))
        .map(story => story.id),
    );
    return {ids, all: stories.length > 0 && ids.size === stories.length};
  }, [props.context]);
  return (
    <PreviewLocaleProvider feedback={fixtures.ids.size === 0}>
      <LocalizedDocsCopy
        originalIds={fixtures.ids}
        allOriginal={fixtures.all}
      />
      <DocsContainer {...props} />
    </PreviewLocaleProvider>
  );
}
