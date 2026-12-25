// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file ShowcaseThumbnail.tsx
 *
 * A component's showcase block, cropped and scaled down to a gallery tile.
 *
 * @input  name — component name; keys into MiYoo workbench showcases or the
 *   generated showcase registries
 * @output a 16:10 tile rendering the showcase at 2x, scaled to 0.5
 * @position rendered by the /components gallery, one per component card
 */

'use client';

import React, {lazy, Suspense, useRef, useState, useEffect} from 'react';
import * as stylex from '@stylexjs/stylex';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {Text} from '@astryxdesign/core/Text';
import {Theme, type DefinedTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
import {canvasTheme} from '@zhoujieh/miyoo-design/themes/canvas';
import {miyooTheme} from '@zhoujieh/miyoo-design/themes/miyoo';
import {useThemeMode} from '../app/providers';
import {showcaseRegistry} from '../generated/showcaseRegistry';
import {useLocalizedPreview} from './LocalizedPreview';
import {MIYOO_WORKBENCH_SHOWCASES} from './MiyooWorkbenchShowcases';
import {MIYOO_MOTION_SHOWCASES} from './MiyooMotionShowcases';
import {eagerShowcases} from './eagerShowcases';
import {LocalizedText} from './LocaleProvider';

export type GalleryPreviewThemeId = 'canvas' | 'miyoo' | 'neutral';

const GALLERY_THEMES: Record<GalleryPreviewThemeId, DefinedTheme> = {
  canvas: canvasTheme,
  miyoo: miyooTheme,
  neutral: neutralTheme,
};

/** Distance from the viewport at which a lazy tile starts loading. */
const LAZY_ROOT_MARGIN = '400px';

const styles = stylex.create({
  container: {
    width: '100%',
    aspectRatio: '16/10',
    overflow: 'hidden',
    position: 'relative' as const,
    borderRadius: 'var(--radius-container)',
    backgroundColor: 'var(--color-background-muted)',
    contentVisibility: 'auto',
    containIntrinsicSize: 'auto 300px 187px',
  },
  scaler: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    width: '200%',
    height: '200%',
    transform: 'scale(0.5)',
    transformOrigin: 'top left',
    pointerEvents: 'none' as const,
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skeleton: {
    width: '100%',
    height: '100%',
  },
  errorFallback: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--color-background-muted)',
  },
});

class ShowcaseErrorBoundary extends React.Component<
  {children: React.ReactNode},
  {hasError: boolean}
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError() {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div {...stylex.props(styles.errorFallback)}>
          <Text type="supporting" color="secondary">
            <LocalizedText>Preview unavailable</LocalizedText>
          </Text>
        </div>
      );
    }
    return this.props.children;
  }
}

const lazyComponentCache = new Map<
  string,
  React.LazyExoticComponent<React.ComponentType>
>();

function getLazyShowcase(
  name: string,
): React.LazyExoticComponent<React.ComponentType> | undefined {
  const cached = lazyComponentCache.get(name);
  if (cached != null) {
    return cached;
  }
  const loader = showcaseRegistry[name];
  if (loader == null) {
    return undefined;
  }
  const component = lazy(loader);
  lazyComponentCache.set(name, component);
  return component;
}

function ThumbnailFrame({
  children,
  containerRef,
  name,
  previewTheme = 'canvas',
  previewMode,
}: {
  children: React.ReactNode;
  name: string;
  containerRef?: React.Ref<HTMLDivElement>;
  previewTheme?: GalleryPreviewThemeId;
  previewMode?: 'light' | 'dark' | 'system';
}) {
  const {themeMode} = useThemeMode();
  const localizePreview = useLocalizedPreview(undefined, name);
  const activeTheme = GALLERY_THEMES[previewTheme] ?? canvasTheme;
  const activeMode = previewMode ?? themeMode;

  return (
    <div ref={containerRef} {...stylex.props(styles.container)} inert>
      <div ref={localizePreview} {...stylex.props(styles.scaler)}>
        <ShowcaseErrorBoundary>
          <Theme theme={activeTheme} mode={activeMode}>
            {children}
          </Theme>
        </ShowcaseErrorBoundary>
      </div>
    </div>
  );
}

function EagerThumbnail({
  Component,
  name,
  previewTheme,
  previewMode,
}: {
  Component: React.ComponentType;
  name: string;
  previewTheme?: GalleryPreviewThemeId;
  previewMode?: 'light' | 'dark' | 'system';
}) {
  return (
    <ThumbnailFrame
      name={name}
      previewTheme={previewTheme}
      previewMode={previewMode}>
      <Component />
    </ThumbnailFrame>
  );
}

function LazyThumbnail({
  name,
  previewTheme,
  previewMode,
}: {
  name: string;
  previewTheme?: GalleryPreviewThemeId;
  previewMode?: 'light' | 'dark' | 'system';
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      {rootMargin: LAZY_ROOT_MARGIN},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Component = getLazyShowcase(name);

  return (
    <ThumbnailFrame
      name={name}
      containerRef={containerRef}
      previewTheme={previewTheme}
      previewMode={previewMode}>
      {isVisible && Component != null ? (
        <Suspense
          fallback={
            <div {...stylex.props(styles.skeleton)}>
              <Skeleton width="100%" height="100%" />
            </div>
          }>
          <Component />
        </Suspense>
      ) : null}
    </ThumbnailFrame>
  );
}

export function ShowcaseThumbnail({
  name,
  previewTheme = 'canvas',
  previewMode,
}: {
  name: string;
  previewTheme?: GalleryPreviewThemeId;
  previewMode?: 'light' | 'dark' | 'system';
}) {
  const MiyooEager =
    MIYOO_WORKBENCH_SHOWCASES[name] ?? MIYOO_MOTION_SHOWCASES[name];
  if (MiyooEager != null) {
    return (
      <EagerThumbnail
        Component={MiyooEager}
        name={name}
        previewTheme={previewTheme}
        previewMode={previewMode}
      />
    );
  }
  const Eager = eagerShowcases[name];
  return Eager != null ? (
    <EagerThumbnail
      Component={Eager}
      name={name}
      previewTheme={previewTheme}
      previewMode={previewMode}
    />
  ) : (
    <LazyThumbnail
      name={name}
      previewTheme={previewTheme}
      previewMode={previewMode}
    />
  );
}
