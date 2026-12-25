// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * Themes page — /themes
 *
 * Single canonical surface for browsing every Astryx theme. Renders the
 * full live ThemePackagePage (sidebar picker + themed preview
 * mockup + card showcase), seeded with the Neutral theme as the
 * default selection.
 *
 * The legacy per-theme route at /themes/<name> still resolves —
 * it now redirects here with ?theme=<slug>, which this page reads
 * to preselect the right theme in the sidebar so deep links from
 * docs, search, and shared URLs land on the requested theme rather
 * than the default seed.
 */

import type {Metadata} from 'next';
import * as stylex from '@stylexjs/stylex';
import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Section} from '@astryxdesign/core/Section';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {Carousel} from '@astryxdesign/core/Carousel';
import {themeObjects} from '../../../generated/themeRegistry';
import {ThemePackagePage} from '../../../components/ThemePackagePage';
import {LocalizedPreview} from '../../../components/LocalizedPreview';
import {
  getThemeExplorerPackages,
  getThemeShowcaseSource,
} from '../../../components/themeExplorerData';
import {ThemeHeading} from '../../../components/ThemeHeading';
import {
  ThemeExplorerActions,
  ThemeExplorerLayout,
  ThemeExplorerMobileCarousel,
  ThemeExplorerMobileCarouselItem,
  ThemeExplorerMobileContext,
  ThemeExplorerPreview,
  ThemeExplorerPreviewSkeleton,
  ThemeExplorerRightColumn,
  ThemeExplorerSidebar,
  ThemeExplorerSidebarContent,
  ThemeExplorerSidebarSurface,
} from '../../../components/ThemeExplorerLayout';
import {pageMetadata} from '../../../lib/pageMetadata';
import {LocalizedText} from '../../../components/LocaleProvider';

// Static canonical metadata for /themes. The page also accepts a `?theme=`
// param to preselect the picker, but every variant is the same surface, so the
// canonical stays the bare /themes path to avoid duplicate-URL dilution.
export const metadata: Metadata = pageMetadata({
  title: 'Themes',
  description:
    'Browse and preview themes available in MiYoo Design; compare design tokens, typography, and component styles.',
  path: '/themes',
});

// Default seed for /themes — opens directly on MiYoo Canvas (`canvasTheme`).
const DEFAULT_THEME_PACKAGE = '@zhoujieh/miyoo-design';

const styles = stylex.create({
  loadingMobileCarousel: {
    overflow: 'hidden',
  },
});

function slugToPackageName(slug: string): string {
  if (slug === 'canvas' || slug === 'miyoo-design') {
    return '@zhoujieh/miyoo-design';
  }
  if (slug === 'miyoo' || slug === 'album') {
    return '@zhoujieh/miyoo-design/miyoo';
  }
  return `@astryxdesign/theme-${slug}`;
}

export default function ThemesPage({
  searchParams,
}: {
  searchParams: Promise<{theme?: string | string[]}>;
}) {
  return (
    <Section maxWidth="lg" padding={6}>
      <Suspense fallback={<ThemeExplorerFallback />}>
        <SeededThemeExplorer searchParams={searchParams} />
      </Suspense>
    </Section>
  );
}

async function SeededThemeExplorer({
  searchParams,
}: {
  searchParams: Promise<{theme?: string | string[]}>;
}) {
  const params = await searchParams;
  const rawSlug = params.theme;
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;

  const explorerPackages = getThemeExplorerPackages();
  const requestedPkgName = slug ? slugToPackageName(slug) : null;
  const requestedPkg = requestedPkgName
    ? explorerPackages.find(p => p.name === requestedPkgName)
    : undefined;
  const requestedTheme = requestedPkgName
    ? themeObjects[requestedPkgName]
    : undefined;

  const seedPkg =
    requestedPkg && requestedTheme
      ? requestedPkg
      : explorerPackages.find(p => p.name === DEFAULT_THEME_PACKAGE);
  const seedTheme =
    requestedPkg && requestedTheme
      ? requestedTheme
      : themeObjects[DEFAULT_THEME_PACKAGE];

  if (!seedPkg || !seedTheme) {
    notFound();
  }

  return (
    <ThemePackagePage
      packageName={seedPkg.name}
      theme={seedTheme}
      themePackages={explorerPackages}
      showcaseSource={getThemeShowcaseSource()}
    />
  );
}

/**
 * The selected theme is request-dependent, but the page heading is not. Render
 * the exact same ThemeHeading component at the exact same desktop/mobile
 * positions as ThemePackagePage, replacing only theme-dependent controls,
 * cards, and preview content with Skeletons.
 */
function ThemeActionsFallback({index = 1}: {index?: number}) {
  return (
    <ThemeExplorerActions>
      <Skeleton width="100%" height={40} index={index} />
      <Skeleton width="100%" height={40} index={index + 1} />
    </ThemeExplorerActions>
  );
}

function ThemeExplorerFallback() {
  return (
    <ThemeExplorerLayout
      statusLabel={<LocalizedText>Loading theme explorer</LocalizedText>}>
      <ThemeExplorerSidebar>
        <ThemeExplorerSidebarSurface>
          <ThemeExplorerSidebarContent
            heading={<ThemeHeading isLoading />}
            actions={<ThemeActionsFallback />}
            themes={
              <>
                {Array.from({length: 6}, (_, index) => (
                  <Skeleton
                    key={index}
                    width="100%"
                    height={120}
                    index={index + 3}
                  />
                ))}
              </>
            }
          />
        </ThemeExplorerSidebarSurface>
      </ThemeExplorerSidebar>

      <ThemeExplorerRightColumn>
        <ThemeExplorerMobileContext>
          <ThemeHeading align="center" isMobile isLoading />
          <ThemeActionsFallback />
        </ThemeExplorerMobileContext>
        <ThemeExplorerMobileCarousel>
          {mobileCarouselStyle => (
            <LocalizedPreview>
              <Carousel
                gap={3}
                hasButtons={false}
                hasSnap
                label="Themes loading"
                xstyle={[mobileCarouselStyle, styles.loadingMobileCarousel]}>
                {Array.from({length: 4}, (_, index) => (
                  <ThemeExplorerMobileCarouselItem key={index}>
                    <Skeleton width="100%" height={120} index={index + 3} />
                  </ThemeExplorerMobileCarouselItem>
                ))}
              </Carousel>
            </LocalizedPreview>
          )}
        </ThemeExplorerMobileCarousel>
        <ThemeExplorerPreview>
          <ThemeExplorerPreviewSkeleton index={7} />
        </ThemeExplorerPreview>
      </ThemeExplorerRightColumn>
    </ThemeExplorerLayout>
  );
}
