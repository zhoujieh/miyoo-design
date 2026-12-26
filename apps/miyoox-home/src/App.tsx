// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {useMemo, useState, type CSSProperties} from 'react';
import * as stylex from '@stylexjs/stylex';
import {Layout, LayoutHeader, LayoutContent} from '@astryxdesign/core/Layout';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {ToggleButton, ToggleButtonGroup} from '@astryxdesign/core/ToggleButton';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Divider} from '@astryxdesign/core/Divider';
import {Section} from '@astryxdesign/core/Section';
import {Grid} from '@astryxdesign/core/Grid';
import {HStack, VStack, StackItem} from '@astryxdesign/core/Stack';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';
import {DropdownMenu} from '@astryxdesign/core/DropdownMenu';
import {OverflowList} from '@astryxdesign/core/OverflowList';
import {Center} from '@astryxdesign/core/Center';
import {Badge} from '@astryxdesign/core/Badge';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {
  ExternalLinkIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from '@astryxdesign/template-icons';

export type ColorMode = 'system' | 'light' | 'dark';

type ProjectCategory = '工作台' | '设计系统' | '示例项目';
type SortOrder = '默认推荐' | 'A-Z' | 'Z-A';

interface LibraryProject {
  id: string;
  order: number;
  name: string;
  description: string;
  category: ProjectCategory;
  license: string;
  language: string;
  repoUrl: string;
  siteUrl?: string;
  siteLabel?: string;
  imageUrl: string;
  imageAlt: string;
}

const GITHUB_PROFILE_URL = 'https://github.com/zhoujieh';
const MIIT_BEIAN_URL = 'https://beian.miit.gov.cn/';
const ICP_NUMBER = '湘ICP备2026024787号-2';
const MPS_CODE = '43072602000277';
const MPS_NUMBER = `湘公网安备${MPS_CODE}号`;
const MPS_BEIAN_URL = `${'https://beian.mps.gov.cn/'}#/query/webSearch?code=${MPS_CODE}`;

const CATEGORIES: Array<'全部' | ProjectCategory> = [
  '全部',
  '工作台',
  '设计系统',
  '示例项目',
];

const PROJECTS: LibraryProject[] = [
  {
    id: 'miyoo-canvas',
    order: 1,
    name: 'MiYoo Canvas',
    description:
      '桌面端设计展示画布与多画板协作工作台（Orca 插件），支持多画板并排预览、状态对照与交互标注。',
    category: '工作台',
    license: 'Apache-2.0',
    language: 'JavaScript',
    repoUrl: 'https://github.com/zhoujieh/miyoo-canvas',
    imageUrl: '/covers/miyoo-canvas.svg',
    imageAlt: 'MiYoo Canvas 多画板协作工作台示意图',
  },
  {
    id: 'miyoo-design',
    order: 2,
    name: 'MiYoo Design',
    description:
      '基于 Astryx 扩展的开源设计系统，沉淀多主题 Token、共享组件、页面模板与独立文档站。',
    category: '设计系统',
    license: 'Apache-2.0',
    language: 'TypeScript',
    repoUrl: 'https://github.com/zhoujieh/miyoo-design',
    siteUrl: '//design.miyoox.com',
    siteLabel: '文档与品牌站',
    imageUrl: '/covers/miyoo-design.svg',
    imageAlt: 'MiYoo Design 开源设计系统与中性色阶示意图',
  },
  {
    id: 'miyoo-demo',
    order: 3,
    name: 'MiYoo Demo',
    description:
      '基于 @zhoujieh/miyoo-design 与本地模拟接口搭建的独立可交互前端示例应用。',
    category: '示例项目',
    license: 'Open Source',
    language: 'JavaScript / CSS',
    repoUrl: 'https://github.com/zhoujieh/miyoo-demo',
    imageUrl: '/covers/miyoo-demo.svg',
    imageAlt: 'MiYoo Demo 交互式前端示例应用示意图',
  },
];

const EXTERNAL_LINK_PROPS = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;

const thumbnailImage: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

const cardLinkStyle: CSSProperties = {
  display: 'block',
  textDecoration: 'none',
  color: 'inherit',
};

const styles = stylex.create({
  innerMax: {
    maxWidth: 1200,
    marginInline: 'auto',
    width: '100%',
  },
  headerRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    width: '100%',
  },
  footer: {
    width: '100%',
    paddingBlockStart: 4,
    paddingBlockEnd: 16,
  },
  footerRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  filingInline: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
  },
  filingBadge: {
    width: 14,
    height: 15,
    display: 'block',
    flexShrink: 0,
  },
});

function LibraryCard({item}: {item: LibraryProject}) {
  return (
    <Card padding={0}>
      <a
        href={item.repoUrl}
        {...EXTERNAL_LINK_PROPS}
        style={cardLinkStyle}
        aria-label={`打开 ${item.name} 的 GitHub 仓库`}>
        <AspectRatio ratio={16 / 9}>
          <img src={item.imageUrl} alt={item.imageAlt} style={thumbnailImage} />
        </AspectRatio>
      </a>
      <Section variant="transparent" padding={4}>
        <VStack gap={3}>
          <VStack gap={1}>
            <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
              <Heading level={3}>{item.name}</Heading>
              <Badge label={item.license} variant="neutral" />
            </HStack>
            <Text type="supporting" color="secondary">
              {item.language}
            </Text>
          </VStack>
          <Text type="body" size="sm" color="secondary">
            {item.description}
          </Text>
          <HStack gap={3} vAlign="center" wrap="wrap">
            {item.siteUrl && item.siteLabel ? (
              <Link
                href={item.siteUrl}
                {...EXTERNAL_LINK_PROPS}
                color="primary"
                size="sm">
                <HStack gap={1} vAlign="center">
                  <span>{item.siteLabel}</span>
                  <Icon icon={ExternalLinkIcon} size="sm" color="inherit" />
                </HStack>
              </Link>
            ) : null}
            <Link
              href={item.repoUrl}
              {...EXTERNAL_LINK_PROPS}
              color={item.siteUrl ? 'secondary' : 'primary'}
              size="sm">
              <HStack gap={1} vAlign="center">
                <span>GitHub 仓库</span>
                <Icon icon={ExternalLinkIcon} size="sm" color="inherit" />
              </HStack>
            </Link>
          </HStack>
        </VStack>
      </Section>
    </Card>
  );
}

function LibrarySection({
  category,
  items,
}: {
  category: string;
  items: LibraryProject[];
}) {
  return (
    <VStack gap={5}>
      <Heading level={2}>{category}</Heading>
      <Grid columns={{minWidth: 320, max: 6}} gap={4}>
        {items.map(item => (
          <LibraryCard key={item.id} item={item} />
        ))}
      </Grid>
    </VStack>
  );
}

export interface AppProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export default function App({isDark, onToggleTheme}: AppProps) {
  const [activeTab, setActiveTab] = useState<'全部' | ProjectCategory>('全部');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('默认推荐');

  const filtered = useMemo(() => {
    let items =
      activeTab === '全部'
        ? PROJECTS
        : PROJECTS.filter(project => project.category === activeTab);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        project =>
          project.name.toLowerCase().includes(q) ||
          project.description.toLowerCase().includes(q) ||
          project.category.toLowerCase().includes(q) ||
          project.language.toLowerCase().includes(q),
      );
    }

    const sorted = [...items];
    if (sortOrder === 'A-Z') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === 'Z-A') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      sorted.sort((a, b) => a.order - b.order);
    }
    return sorted;
  }, [activeTab, search, sortOrder]);

  const groupedSections = useMemo(() => {
    if (activeTab !== '全部') {
      return null;
    }
    const order: ProjectCategory[] = ['工作台', '设计系统', '示例项目'];
    const map = new Map<ProjectCategory, LibraryProject[]>();
    for (const item of filtered) {
      let group = map.get(item.category);
      if (!group) {
        group = [];
        map.set(item.category, group);
      }
      group.push(item);
    }
    return order
      .filter(cat => map.has(cat))
      .map(cat => ({category: cat, items: map.get(cat) ?? []}));
  }, [activeTab, filtered]);

  return (
    <Layout
      header={
        <LayoutHeader hasDivider padding={6}>
          <div {...stylex.props(styles.innerMax, styles.headerRow)}>
            <VStack gap={1}>
              <HStack gap={2} vAlign="center">
                <span
                  role="img"
                  aria-label="MiYoo 米由"
                  className="miyoo-brand-lockup miyoo-brand-lockup-zh"
                />
              </HStack>
              <Text type="supporting" color="secondary">
                个人开源项目目录 · 设计工作台、组件库与交互示例
              </Text>
            </VStack>
            <HStack gap={2} vAlign="center">
              <Button
                label="GitHub"
                variant="secondary"
                size="sm"
                href={GITHUB_PROFILE_URL}
                {...EXTERNAL_LINK_PROPS}
                endContent={
                  <Icon icon={ExternalLinkIcon} size="sm" color="inherit" />
                }
              />
              <IconButton
                label={isDark ? '切换为浅色模式' : '切换为深色模式'}
                tooltip={isDark ? '浅色模式' : '深色模式'}
                variant="ghost"
                size="sm"
                icon={<Icon icon={isDark ? SunIcon : MoonIcon} size="sm" />}
                onClick={onToggleTheme}
              />
            </HStack>
          </div>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main" padding={6}>
          <VStack gap={6} xstyle={styles.innerMax}>
            <VStack gap={4}>
              <TextInput
                label="搜索开源项目"
                isLabelHidden
                placeholder="搜索项目名称、简介或语言..."
                value={search}
                onChange={setSearch}
                startIcon={SearchIcon}
                size="lg"
              />
              <HStack vAlign="center" gap={4}>
                <StackItem size="fill">
                  <VStack>
                    <ToggleButtonGroup
                      label="按分类筛选"
                      value={activeTab}
                      onChange={value =>
                        setActiveTab(
                          (value as '全部' | ProjectCategory | undefined) ??
                            '全部',
                        )
                      }>
                      <OverflowList
                        gap={1}
                        behavior="observeParent"
                        overflowRenderer={overflowItems => (
                          <DropdownMenu
                            button={{
                              label: `+${overflowItems.length}`,
                              variant: 'ghost',
                              size: 'lg',
                            }}
                            items={overflowItems.map(({index}) => ({
                              label: CATEGORIES[index],
                              onClick: () => setActiveTab(CATEGORIES[index]),
                            }))}
                          />
                        )}>
                        {CATEGORIES.map(cat => (
                          <ToggleButton
                            key={cat}
                            label={cat}
                            value={cat}
                            size="lg"
                          />
                        ))}
                      </OverflowList>
                    </ToggleButtonGroup>
                  </VStack>
                </StackItem>
                <DropdownMenu
                  button={{label: sortOrder, size: 'lg'}}
                  items={[
                    {
                      label: '默认推荐',
                      onClick: () => setSortOrder('默认推荐'),
                    },
                    {label: 'A-Z', onClick: () => setSortOrder('A-Z')},
                    {label: 'Z-A', onClick: () => setSortOrder('Z-A')},
                  ]}
                />
              </HStack>
            </VStack>

            {filtered.length === 0 ? (
              <Center>
                <Text type="supporting" color="secondary">
                  未找到匹配的开源项目。
                </Text>
              </Center>
            ) : (
              <VStack gap={6}>
                {(
                  groupedSections ?? [{category: activeTab, items: filtered}]
                ).flatMap(section => [
                  <Divider key={`d-${section.category}`} />,
                  <LibrarySection
                    key={section.category}
                    category={section.category}
                    items={section.items}
                  />,
                ])}
              </VStack>
            )}

            <Divider />

            <footer {...stylex.props(styles.footer)}>
              <div {...stylex.props(styles.footerRow)}>
                <Text type="supporting" color="secondary">
                  © 2026 MiYoo（米由） · 个人开源项目
                </Text>
                <HStack gap={4} vAlign="center" wrap="wrap">
                  <Link
                    href={MIIT_BEIAN_URL}
                    {...EXTERNAL_LINK_PROPS}
                    color="secondary"
                    size="sm">
                    {ICP_NUMBER}
                  </Link>
                  <Link
                    href={MPS_BEIAN_URL}
                    target="_blank"
                    rel="noreferrer"
                    color="secondary"
                    size="sm">
                    <span {...stylex.props(styles.filingInline)}>
                      <img
                        src="/mps-beian.png"
                        alt=""
                        width={14}
                        height={15}
                        aria-hidden="true"
                        {...stylex.props(styles.filingBadge)}
                      />
                      <span>{MPS_NUMBER}</span>
                    </span>
                  </Link>
                </HStack>
              </div>
            </footer>
          </VStack>
        </LayoutContent>
      }
    />
  );
}
