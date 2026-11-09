// Copyright (c) MiYoo.

import {
  useState,
  useCallback,
  useLayoutEffect,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {flushSync} from 'react-dom';
import {addons} from 'storybook/preview-api';
import {STORY_RENDER_PHASE_CHANGED} from 'storybook/internal/core-events';
import {useLocalizedPreview} from '../../docsite/src/components/LocalizedPreview';

/** Reuse the existing story frame; never insert an extra layout container. */
export function LocalizedStoryFrame({
  children,
  style,
  dir,
  enabled,
  contextName,
  includeThemeSiblings = false,
  preserveOriginal = false,
}: {
  children: ReactNode;
  style: CSSProperties;
  dir: 'ltr' | 'rtl';
  enabled: boolean;
  contextName: string;
  includeThemeSiblings?: boolean;
  preserveOriginal?: boolean;
}) {
  const localize = useLocalizedPreview<HTMLElement>(
    undefined,
    contextName,
    enabled,
  );
  // Theme already owns this story's frame and layer outlet. Observe that existing
  // host so the provider and toast viewport keep their original DOM positions.
  const attach = useCallback(
    (frame: HTMLDivElement | null) => {
      const parent = frame?.parentElement;
      return localize(
        includeThemeSiblings && parent?.hasAttribute('data-astryx-theme')
          ? parent
          : frame,
      );
    },
    [includeThemeSiblings, localize],
  );
  return (
    <div ref={preserveOriginal ? undefined : attach} dir={dir} style={style}>
      {children}
    </div>
  );
}

export function hasCustomStoryText(
  args: Record<string, unknown>,
  initial: Record<string, unknown>,
  argTypes: Record<string, {control?: unknown}>,
) {
  return Object.entries(args).some(([name, value]) => {
    const control = argTypes[name]?.control;
    const textControl =
      control === 'text' ||
      (control &&
        typeof control === 'object' &&
        'type' in control &&
        control.type === 'text');
    const objectControl =
      control === 'object' ||
      (control &&
        typeof control === 'object' &&
        'type' in control &&
        control.type === 'object');
    if (objectControl && value !== initial[name]) {
      try {
        // Storybook can clone default objects; only changed data is custom.
        return JSON.stringify(value) !== JSON.stringify(initial[name]);
      } catch {
        return true;
      }
    }
    return (
      typeof value === 'string' &&
      value !== initial[name] &&
      (textControl ||
        [
          'label',
          'title',
          'placeholder',
          'children',
          'description',
          'subtitle',
          'labelTooltip',
          'disabledMessage',
          'body',
          'content',
          'tooltip',
          'message',
          'helperText',
          'heading',
          'subheading',
          'aria-label',
          'alt',
        ].includes(name))
    );
  });
}

/** Play functions keep their authored assertions; translate after they finish. */
export function useStoryCopyReady(
  id: string,
  hasPlay: boolean,
  viewMode: string,
) {
  const [finishedId, setFinishedId] = useState<string | null>(null);
  useLayoutEffect(() => {
    if (!hasPlay || viewMode === 'docs') {
      return;
    }
    const channel = addons.getChannel();
    const onPhase = ({
      storyId,
      newPhase,
    }: {
      storyId: string;
      newPhase: string;
    }) => {
      if (storyId !== id) {
        return;
      }
      if (newPhase === 'playing') {
        flushSync(() => setFinishedId(null));
      }
      if (newPhase === 'finished') {
        setFinishedId(id);
      }
    };
    channel.on(STORY_RENDER_PHASE_CHANGED, onPhase);
    return () => {
      channel.off(STORY_RENDER_PHASE_CHANGED, onPhase);
    };
  }, [id, hasPlay, viewMode]);
  return !hasPlay || viewMode === 'docs' || finishedId === id;
}
