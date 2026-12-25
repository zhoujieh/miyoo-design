// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * Components gallery index — browse all showcases, leading with MiYoo Canvas
 * workbench primitives and live theme switching (`canvasTheme` default).
 */

'use client';

import React, {Fragment, useMemo, useState} from 'react';
import {FlaskConical} from 'lucide-react';
import * as stylex from '@stylexjs/stylex';
import {Badge} from '@astryxdesign/core/Badge';
import {Text, Heading} from '@astryxdesign/core/Text';
import {VStack, HStack} from '@astryxdesign/core/Layout';
import {Section} from '@astryxdesign/core/Section';
import {Grid} from '@astryxdesign/core/Grid';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Icon} from '@astryxdesign/core/Icon';
import {Divider} from '@astryxdesign/core/Divider';
import {Button} from '@astryxdesign/core/Button';
import {Popover} from '@astryxdesign/core/Popover';
import {Card} from '@astryxdesign/core/Card';
import {CodeExampleBlock} from '../../../components/CodeExampleBlock';
import {MiyooCanvasWorkbench} from '../../../components/MiyooCanvasWorkbench';
import {MIYOO_WORKBENCH_SHOWCASES} from '../../../components/MiyooWorkbenchShowcases';
import {MIYOO_MOTION_SHOWCASES} from '../../../components/MiyooMotionShowcases';
import {components as componentRegistry} from '../../../generated/componentRegistry';
import {packages} from '../../../generated/packageRegistry';
import {showcaseRegistry} from '../../../generated/showcaseRegistry';
import {
  ShowcaseThumbnail,
  type GalleryPreviewThemeId,
} from '../../../components/ShowcaseThumbnail';
import {
  DEPRECATED_LABEL,
  DeprecatedBadge,
} from '../../../components/Deprecation';
import {normalizeComponentCategory} from '../../../lib/componentCategories';
import {layout} from '../../../layout.stylex';
import {useLocale} from '../../../components/LocaleProvider';

const MIYOO_PACKAGE_NAME = '@zhoujieh/miyoo-design';

const MIYOO_PRIMITIVE_ORDER = [
  'PanelShell',
  'PanelHeader',
  'PanelBody',
  'Segmented',
  'ToolCapsule',
  'SectionHeader',
  'ListRow',
  'MiYooProvider',
] as const;

const MIYOO_MOTION_ORDER = [
  'MorphSurface',
  'FluidContent',
  'SharedIndicator',
  'AnimatedNumber',
  'ViewMorph',
] as const;

const MIYOO_MOTION_SET = new Set<string>(MIYOO_MOTION_ORDER);

const CATEGORIES = [
  'Action',
  'Chat',
  'Container',
  'Content',
  'Data Visualization',
  'Feedback & Status',
  'Form Controls',
  'Layout',
  'Navigation',
  'Overlay',
  'Table & List',
  'Utility',
] as const;

const SHOWCASE_NAMES = new Set([
  ...Object.keys(showcaseRegistry),
  ...Object.keys(MIYOO_WORKBENCH_SHOWCASES),
  ...Object.keys(MIYOO_MOTION_SHOWCASES),
]);

const packageDisplayNames = new Map(
  packages.map(pkg => [pkg.name, pkg.displayName]),
);

const styles = stylex.create({
  heroTitle: {
    textAlign: 'center' as const,
  },
  section: {
    marginInline: 'auto',
  },
  cardImage: {
    display: 'block',
    width: '100%',
    aspectRatio: '16/10',
    backgroundColor: 'var(--color-background-muted)',
    borderRadius: 'var(--radius-container)',
  },
});

interface CategoryItem {
  name: string;
  displayName: string;
  description: string;
  href: string;
  category: string;
  hasShowcase: boolean;
  packageName: string;
  isReady: boolean;
  isDeprecated: boolean;
}

function ComponentGrid({
  items,
  previewTheme,
  previewMode,
}: {
  items: CategoryItem[];
  previewTheme: GalleryPreviewThemeId;
  previewMode?: 'light' | 'dark';
}) {
  const {t} = useLocale();
  return (
    <Grid columns={{minWidth: 300, repeat: 'fill'}} gap={3} rowGap={4}>
      {items.map(item => (
        <VStack key={`${item.packageName}:${item.name}`} gap={1}>
          <ClickableCard
            label={
              item.isDeprecated
                ? `${t(item.displayName)} (${t(DEPRECATED_LABEL)})`
                : t(item.displayName)
            }
            href={item.href}
            padding={0}
            variant="transparent">
            {item.hasShowcase ? (
              <ShowcaseThumbnail
                name={item.name}
                previewTheme={previewTheme}
                previewMode={previewMode}
              />
            ) : (
              <div {...stylex.props(styles.cardImage)} />
            )}
          </ClickableCard>
          <HStack gap={2} vAlign="center">
            <Text type="supporting">{t(item.displayName)}</Text>
            {item.packageName === MIYOO_PACKAGE_NAME && (
              <Badge
                label={
                  MIYOO_MOTION_SET.has(item.name)
                    ? 'MiYoo Motion'
                    : 'MiYoo Canvas'
                }
                variant="blue"
              />
            )}
            {item.isDeprecated && <DeprecatedBadge />}
          </HStack>
        </VStack>
      ))}
    </Grid>
  );
}

export default function ComponentsGalleryPage() {
  const {locale, t} = useLocale();
  const isZh = locale === 'zh-CN';
  const [previewTheme, setPreviewTheme] =
    useState<GalleryPreviewThemeId>('canvas');
  const [previewModeOverride, setPreviewModeOverride] = useState<
    'auto' | 'dark' | 'light'
  >('auto');
  const [showWorkbench, setShowWorkbench] = useState(true);

  const categorizedItems = useMemo(() => {
    const items: CategoryItem[] = [];

    for (const [packageName, packageComponents] of Object.entries(
      componentRegistry,
    )) {
      for (const comp of packageComponents) {
        if (comp.isHiddenFromOverview || comp.hidden) {
          continue;
        }
        if (comp.name.startsWith('use')) {
          continue;
        }
        if (!comp.category && packageName !== MIYOO_PACKAGE_NAME) {
          continue;
        }
        if (comp.group === 'Utilities' && packageName !== MIYOO_PACKAGE_NAME) {
          continue;
        }

        items.push({
          name: comp.name,
          displayName: comp.displayName,
          description: comp.description,
          href: `/components/${comp.name}`,
          category: comp.category
            ? normalizeComponentCategory(comp.category)
            : 'Layout',
          hasShowcase: SHOWCASE_NAMES.has(comp.name),
          packageName,
          isReady: comp.isReady,
          isDeprecated: comp.deprecated != null,
        });
      }
    }

    return items;
  }, []);

  /** Dedicated top spotlight list for the 8 `@zhoujieh/miyoo-design` workbench primitives */
  const miyooWorkbenchItems = useMemo(() => {
    const list = categorizedItems.filter(
      item =>
        item.packageName === MIYOO_PACKAGE_NAME &&
        !MIYOO_MOTION_SET.has(item.name),
    );
    return list.sort((a, b) => {
      const ai = MIYOO_PRIMITIVE_ORDER.indexOf(
        a.name as (typeof MIYOO_PRIMITIVE_ORDER)[number],
      );
      const bi = MIYOO_PRIMITIVE_ORDER.indexOf(
        b.name as (typeof MIYOO_PRIMITIVE_ORDER)[number],
      );
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  }, [categorizedItems]);

  /** Dedicated spotlight list for the 5 `@zhoujieh/miyoo-design/motion` primitives */
  const miyooMotionItems = useMemo(() => {
    const list = categorizedItems.filter(
      item =>
        item.packageName === MIYOO_PACKAGE_NAME &&
        MIYOO_MOTION_SET.has(item.name),
    );
    return list.sort((a, b) => {
      const ai = MIYOO_MOTION_ORDER.indexOf(
        a.name as (typeof MIYOO_MOTION_ORDER)[number],
      );
      const bi = MIYOO_MOTION_ORDER.indexOf(
        b.name as (typeof MIYOO_MOTION_ORDER)[number],
      );
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  }, [categorizedItems]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, CategoryItem[]>();
    for (const cat of CATEGORIES) {
      map.set(cat, []);
    }
    for (const item of categorizedItems.filter(item => item.isReady)) {
      const list = map.get(item.category);
      if (list) {
        list.push(item);
      }
    }
    return map;
  }, [categorizedItems]);

  const canaryCategories = useMemo(() => {
    const map = new Map<string, CategoryItem[]>();
    for (const item of categorizedItems.filter(item => !item.isReady)) {
      const list = map.get(item.packageName) ?? [];
      list.push(item);
      map.set(item.packageName, list);
    }
    return [...map.entries()]
      .map(([packageName, items]) => ({
        packageName,
        displayName: packageDisplayNames.get(packageName) ?? packageName,
        items: items.sort((a, b) => a.displayName.localeCompare(b.displayName)),
      }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
  }, [categorizedItems]);

  const resolvedPreviewMode =
    previewModeOverride === 'auto' ? undefined : previewModeOverride;

  const pillGroupStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 3,
    padding: 3,
    borderRadius: 999,
    border: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-background-surface)',
  };

  const pillBtnStyle = (active: boolean): React.CSSProperties => ({
    appearance: 'none',
    border: 0,
    borderRadius: 999,
    height: 30,
    padding: '0 13px',
    fontSize: 12.5,
    fontWeight: active ? 600 : 500,
    cursor: 'pointer',
    backgroundColor: active ? 'var(--color-accent)' : 'transparent',
    color: active ? 'var(--color-on-accent)' : 'var(--color-text-secondary)',
    transition: 'background-color 140ms ease, color 140ms ease',
  });

  return (
    <Section
      maxWidth={layout.contentMaxWidth}
      padding={6}
      xstyle={styles.section}>
      <VStack gap={10}>
        <VStack gap={4} hAlign="center">
          <VStack gap={2} style={{alignItems: 'center'}}>
            <Text type="display-1" xstyle={styles.heroTitle}>
              {t('Browse the library')}
            </Text>
            <Text type="body" color="secondary" xstyle={styles.heroTitle}>
              {isZh
                ? '首屏直看 MiYoo Canvas 工作台原语与 110+ 基础组件实时换肤预览（默认 canvasTheme）。'
                : 'Preview MiYoo Canvas workbench primitives and 110+ core components live under canvasTheme.'}
            </Text>
          </VStack>

          <HStack gap={3} vAlign="center">
            <Popover
              width={380}
              content={
                <VStack gap={3}>
                  <VStack gap={1}>
                    <Text type="body" weight="bold">
                      {isZh
                        ? '1. 安装 MiYoo Design 与核心组件库'
                        : '1. Install MiYoo Design & Core'}
                    </Text>
                    <Card padding={0}>
                      <CodeExampleBlock
                        code="pnpm add @zhoujieh/miyoo-design @astryxdesign/core"
                        language="bash"
                        hasCopyButton
                      />
                    </Card>
                  </VStack>
                  <VStack gap={1}>
                    <Text type="body" weight="bold">
                      {isZh
                        ? '2. 引入 MiYoo Canvas 主题与工作台原语'
                        : '2. Import MiYoo Canvas theme & primitives'}
                    </Text>
                    <Card padding={0}>
                      <CodeExampleBlock
                        code={`import {MiYooProvider, PanelShell, Segmented, ToolCapsule} from '@zhoujieh/miyoo-design';\nimport {canvasTheme} from '@zhoujieh/miyoo-design/themes/canvas';`}
                        language="typescript"
                        hasCopyButton
                      />
                    </Card>
                  </VStack>
                </VStack>
              }>
              <Button
                variant="primary"
                size="lg"
                label={
                  isZh
                    ? '安装 @zhoujieh/miyoo-design'
                    : 'Install @zhoujieh/miyoo-design'
                }
              />
            </Popover>
            <Button
              variant="secondary"
              size="lg"
              label={
                showWorkbench
                  ? isZh
                    ? '收起交互工作台'
                    : 'Hide Live Workbench'
                  : isZh
                    ? '展开 MiYoo Canvas 工作台'
                    : 'Show Live Workbench'
              }
              onClick={() => setShowWorkbench(v => !v)}
            />
          </HStack>

          {/* Live Gallery Theme & Color-Mode Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              flexWrap: 'wrap',
              paddingTop: 4,
            }}>
            <div
              style={pillGroupStyle}
              role="group"
              aria-label={
                isZh ? '全站缩略图预览主题' : 'Gallery preview theme'
              }>
              <button
                type="button"
                style={pillBtnStyle(previewTheme === 'canvas')}
                onClick={() => setPreviewTheme('canvas')}>
                MiYoo Canvas · canvasTheme
              </button>
              <button
                type="button"
                style={pillBtnStyle(previewTheme === 'miyoo')}
                onClick={() => setPreviewTheme('miyoo')}>
                {isZh ? '微柚相册 · miyooTheme' : 'MiYoo Album · miyooTheme'}
              </button>
              <button
                type="button"
                style={pillBtnStyle(previewTheme === 'neutral')}
                onClick={() => setPreviewTheme('neutral')}>
                Neutral
              </button>
            </div>

            <div
              style={pillGroupStyle}
              role="group"
              aria-label={isZh ? '缩略图明暗模式' : 'Thumbnail color mode'}>
              <button
                type="button"
                style={pillBtnStyle(previewModeOverride === 'auto')}
                onClick={() => setPreviewModeOverride('auto')}>
                {isZh ? '跟随站点' : 'Follow Site'}
              </button>
              <button
                type="button"
                style={pillBtnStyle(previewModeOverride === 'dark')}
                onClick={() => setPreviewModeOverride('dark')}>
                ☾ Dark
              </button>
              <button
                type="button"
                style={pillBtnStyle(previewModeOverride === 'light')}
                onClick={() => setPreviewModeOverride('light')}>
                ☀ Light
              </button>
            </div>
          </div>
        </VStack>

        {/* TOP SPOTLIGHT 1: Live Interactive MiYoo Canvas Workbench */}
        {showWorkbench && <MiyooCanvasWorkbench variant="gallery" />}

        {/* TOP SPOTLIGHT 2: All 8 MiYoo Design Workbench Primitives */}
        {miyooWorkbenchItems.length > 0 && (
          <>
            <Divider />
            <VStack gap={4} id="miyoo-design">
              <HStack gap={2} vAlign="center">
                <Heading level={2}>
                  {isZh
                    ? 'MiYoo Design 工作台原语'
                    : 'MiYoo Design Workbench Primitives'}
                </Heading>
                <Badge label="@zhoujieh/miyoo-design" variant="blue" />
              </HStack>
              <ComponentGrid
                items={miyooWorkbenchItems}
                previewTheme={previewTheme}
                previewMode={resolvedPreviewMode}
              />
            </VStack>
          </>
        )}

        {/* TOP SPOTLIGHT 3: All 5 MiYoo Motion Primitives */}
        {miyooMotionItems.length > 0 && (
          <>
            <Divider />
            <VStack gap={4} id="miyoo-motion">
              <HStack gap={2} vAlign="center">
                <Heading level={2}>
                  {isZh ? 'MiYoo Motion 动效原语' : 'MiYoo Motion Primitives'}
                </Heading>
                <Badge label="@zhoujieh/miyoo-design/motion" variant="blue" />
              </HStack>
              <ComponentGrid
                items={miyooMotionItems}
                previewTheme={previewTheme}
                previewMode={resolvedPreviewMode}
              />
            </VStack>
          </>
        )}

        {CATEGORIES.map(cat => {
          const items = groupedByCategory.get(cat) ?? [];
          if (items.length === 0) {
            return null;
          }

          return (
            <Fragment key={cat}>
              <Divider />
              <VStack gap={4}>
                <Heading level={2}>{t(cat)}</Heading>
                <ComponentGrid
                  items={items}
                  previewTheme={previewTheme}
                  previewMode={resolvedPreviewMode}
                />
              </VStack>
            </Fragment>
          );
        })}

        {canaryCategories.map(category => (
          <Fragment key={category.packageName}>
            <Divider />
            <VStack gap={4}>
              <HStack gap={2} vAlign="center">
                <Heading level={2}>{category.displayName}</Heading>
                <Icon icon={FlaskConical} label={t('Canary')} size="sm" />
              </HStack>
              <ComponentGrid
                items={category.items}
                previewTheme={previewTheme}
                previewMode={resolvedPreviewMode}
              />
            </VStack>
          </Fragment>
        ))}
      </VStack>
    </Section>
  );
}
