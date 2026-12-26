// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * MiYoo Design's bilingual brand copy. This is brand-owned content, not the
 * upstream translation catalog. The independent brand's visual mark is not yet
 * approved; these strings are names/copy only, never a finalized wordmark.
 */
import type {SiteLocale} from './i18n/locale';

export interface BrandColumn {
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface MiYooBrandCopy {
  siteName: string;
  studioName: string;
  heroLead: string;
  heroEmphasis: string;
  heroNote: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutColumns: readonly BrandColumn[];
  discoverTitle: string;
  discoverDescription: string;
  legalNav: string;
  legalTitle: string;
  legalDescription: string;
  upstreamNotice: string;
  ownNotice: string;
}

const CONTENT: Record<SiteLocale, MiYooBrandCopy> = {
  'zh-CN': {
    siteName: '米由设计系统',
    studioName: '米由',
    heroLead: '面向真实产品，',
    heroEmphasis: '让设计持续复用。',
    heroNote: '统一主题 · 组件 · 页面模板 · 开发规范',
    aboutTitle: '在产品实践中持续生长',
    aboutDescription:
      '米由设计系统将产品迭代中经过验证的体验方案沉淀为统一主题、组件和模板，减少重复设计与开发。',
    aboutColumns: [
      {
        title: '统一设计基础',
        description: '通过主题、排版与布局规则，让每个新页面保持一致的体验。',
        ctaLabel: '查看主题 →',
        ctaHref: '/themes',
      },
      {
        title: '复用真实组件',
        description: '将稳定的交互能力集中维护，在实际业务页面中持续验证。',
        ctaLabel: '浏览组件 →',
        ctaHref: '/components',
      },
      {
        title: '服务持续迭代',
        description: '让开发工具读取准确的组件文档与模板，并在产品中使用。',
        ctaLabel: '开始使用 →',
        ctaHref: '/docs/getting-started',
      },
    ],
    discoverTitle: '探索米由设计系统',
    discoverDescription:
      '浏览组件、主题与页面模板，从真实可用的设计资产开始下一次产品迭代。',
    legalNav: '版权与许可',
    legalTitle: '版权与第三方许可',
    legalDescription:
      '米由设计系统是独立维护的开源设计系统。本页说明软件与设计内容的版权边界。',
    upstreamNotice:
      '底层使用的第三方软件及其原始版权和许可证保留在仓库中。法律信息不构成品牌联合宣传。',
    ownNotice:
      '米由自有主题、组件、模板与品牌内容的归属说明独立维护；不将第三方代码声明为米由独占原创。',
  },
  en: {
    siteName: 'MiYoo Design',
    studioName: 'MiYoo',
    heroLead: 'Built for real products,',
    heroEmphasis: 'designed to be reused.',
    heroNote: 'Themes · Components · Templates · Development guidance',
    aboutTitle: 'A system shaped through real use',
    aboutDescription:
      'MiYoo Design turns patterns validated in product work into shared themes, components, and templates that reduce repeated design and development.',
    aboutColumns: [
      {
        title: 'Consistent foundations',
        description:
          'Keep new experiences coherent with a shared theme, typography, and layout rules.',
        ctaLabel: 'Explore themes →',
        ctaHref: '/themes',
      },
      {
        title: 'Reusable components',
        description:
          'Maintain shared interaction capabilities and refine them in real product flows.',
        ctaLabel: 'Browse components →',
        ctaHref: '/components',
      },
      {
        title: 'Built for iteration',
        description:
          'Help development agents use accurate component docs and templates in product work.',
        ctaLabel: 'Get started →',
        ctaHref: '/docs/getting-started',
      },
    ],
    discoverTitle: 'Explore MiYoo Design',
    discoverDescription:
      'Find components, themes, and page templates to start your next product iteration with real, reusable assets.',
    legalNav: 'Legal & licenses',
    legalTitle: 'Copyright & third-party licenses',
    legalDescription:
      'MiYoo Design is independently maintained. This page explains the copyright boundaries of the software and design content.',
    upstreamNotice:
      'Original copyright and license notices for third-party software are retained in the repository. Legal attribution does not imply co-branding.',
    ownNotice:
      'MiYoo-created themes, components, templates, and brand assets have separate attribution. Third-party code is not claimed as MiYoo-exclusive work.',
  },
};

export function getBrandCopy(locale: SiteLocale): MiYooBrandCopy {
  return CONTENT[locale];
}
