// Copyright (c) Meta Platforms, Inc. and affiliates.

import type {LocalizedText} from '../i18n/LocaleContext';

export type WorkId = 'canvas' | 'design' | 'album' | 'memo';

export interface WorkLink {
  label: LocalizedText;
  href: string;
}

export interface WorkItem {
  id: WorkId;
  name: LocalizedText;
  /** Standardized concise English title & brief used in the navbar dropdown in all locales. */
  menuTitle: string;
  menuBrief: string;
  summary: LocalizedText;
  links: WorkLink[];
}

export const WORKS: WorkItem[] = [
  {
    id: 'canvas',
    name: {
      'zh-CN': 'MiYoo Canvas',
      en: 'MiYoo Canvas',
    },
    menuTitle: 'MiYoo Canvas',
    menuBrief: 'Multi-board design canvas for AI coding',
    summary: {
      'zh-CN':
        '面向 AI Coding 的通用设计展示画布（Orca 插件）。并排查看多端真实页面画板，按 V 点选元素实时改样式，按 C 就地留批注直发 Agent 修改。',
      en: 'Universal design canvas for AI coding (Orca plugin). Inspect live multi-surface boards side by side, press V to tune element styles in real time, and press C to leave pinned notes directly for your Agent.',
    },
    links: [
      {
        label: {'zh-CN': 'GitHub', en: 'GitHub'},
        href: 'https://github.com/zhoujieh/miyoo-canvas',
      },
    ],
  },
  {
    id: 'design',
    name: {
      'zh-CN': 'MiYoo Design',
      en: 'MiYoo Design',
    },
    menuTitle: 'MiYoo Design',
    menuBrief: 'Open-source React 19 design system & brand hub',
    summary: {
      'zh-CN':
        '基于 Astryx 0.7.28 与 React 19 的设计系统与品牌规范库，沉淀 200+ 可换肤组件、8 个工作台原语、5 个物理动效原语与双业务主题。',
      en: 'Open-source React 19 design system and brand hub built on Astryx 0.7.28, shipping 200+ themeable components, 8 workbench primitives, 5 spring motion primitives, and dual product themes.',
    },
    links: [
      {
        label: {'zh-CN': '组件库官网', en: 'Docs'},
        href: 'https://design.miyoox.com',
      },
      {
        label: {'zh-CN': '品牌中心', en: 'Brand'},
        href: 'https://design.miyoox.com/brand',
      },
      {
        label: {'zh-CN': 'GitHub', en: 'GitHub'},
        href: 'https://github.com/zhoujieh/miyoo-design',
      },
    ],
  },
  {
    id: 'album',
    name: {
      'zh-CN': '微柚相册 · MiYoo Album',
      en: 'MiYoo Album',
    },
    menuTitle: 'MiYoo Album',
    menuBrief: 'Warm-paper photo experience built on miyooTheme',
    summary: {
      'zh-CN':
        '基于 MiYoo Design 暖宣橄榄主题与 React 19 逐步重构的相册产品，验证设计系统在真实高频移动与桌面体验中的长期演进。',
      en: 'Photo experience progressively rebuilt on React 19 and the warm-paper olive miyooTheme, validating the design system across daily mobile and desktop workflows.',
    },
    links: [
      {
        label: {'zh-CN': '查看主题规范', en: 'Theme tokens'},
        href: 'https://design.miyoox.com/themes',
      },
    ],
  },
  {
    id: 'memo',
    name: {
      'zh-CN': 'MiYoo Memo · 微柚记',
      en: 'MiYoo Memo',
    },
    menuTitle: 'MiYoo Memo',
    menuBrief: 'Personal family finance & routine agent',
    summary: {
      'zh-CN':
        '面向家庭的个人管理 Agent，以微信小程序承载夫妻共享的自然语言记账、家庭收支、孩子红包礼金与家庭待办。',
      en: 'Personal family management Agent delivered as a WeChat mini-program for shared natural-language bookkeeping, household budgets, baby gift ledgers, and routines.',
    },
    links: [],
  },
];

export type ArchitectureView = 'sites' | 'lineage';

export type SiteNodeId =
  | 'miyoox-home'
  | 'design-site'
  | 'brand-center'
  | 'canvas-gateway'
  | 'github-org';

export interface SiteNode {
  id: SiteNodeId;
  host: string;
  role: LocalizedText;
  status: LocalizedText;
  href?: string;
  summary: LocalizedText;
  lineageSummary: LocalizedText;
  siteEdges: SiteNodeId[];
  lineageTargets: string[];
}

export const SITE_NODES: SiteNode[] = [
  {
    id: 'miyoox-home',
    host: 'miyoox.com',
    role: {'zh-CN': '母品牌门户', en: 'Master Brand Portal'},
    status: {'zh-CN': '当前站点', en: 'Current'},
    summary: {
      'zh-CN':
        'MiYoo 母品牌对外入口，静态构建直出并由国内双备案云主机 Caddy 自动 HTTPS 分发，与后端服务保持独立进程隔离。',
      en: 'Master brand entrance served as a static build via Caddy auto-HTTPS on a dual-registered mainland server, cleanly isolated from backend services.',
    },
    lineageSummary: {
      'zh-CN':
        '消费 MiYoo 母品牌基础色阶与物理动效原语，对外统一导流至设计系统文档站、品牌中心与开源源码仓。',
      en: 'Consumes MiYoo master brand tokens and spring motion primitives, routing visitors across the design system docs, brand hub, and open-source repos.',
    },
    siteEdges: ['design-site', 'brand-center', 'canvas-gateway', 'github-org'],
    lineageTargets: ['design-site', 'brand-center', 'github-org'],
  },
  {
    id: 'design-site',
    host: 'design.miyoox.com',
    role: {'zh-CN': '设计系统文档站', en: 'Design System Docs'},
    status: {'zh-CN': '在线', en: 'Live'},
    href: 'https://design.miyoox.com',
    summary: {
      'zh-CN':
        '公开设计系统与组件文档站，以 Next.js 16 独立运行并经 Caddy 反向代理对外服务，承载 200+ 组件与双主题预览。',
      en: 'Public component and token documentation running independently on Next.js 16 behind Caddy, showcasing 200+ components and live dual-theme previews.',
    },
    lineageSummary: {
      'zh-CN':
        '直接消费 @zhoujieh/miyoo-design，向上承接品牌色阶规范，向下驱动 MiYoo Canvas 与微柚相册两套业务主题。',
      en: 'Consumes @zhoujieh/miyoo-design directly, inheriting master brand standards while powering both MiYoo Canvas and MiYoo Album product themes.',
    },
    siteEdges: ['miyoox-home', 'brand-center', 'github-org'],
    lineageTargets: ['miyoox-home', 'canvas-gateway', 'album-downstream'],
  },
  {
    id: 'brand-center',
    host: 'design.miyoox.com/brand',
    role: {'zh-CN': '品牌规范与资产库', en: 'Brand Hub & Assets'},
    status: {'zh-CN': '在线', en: 'Live'},
    href: 'https://design.miyoox.com/brand',
    summary: {
      'zh-CN':
        '沉淀 MiYoo 母品牌视觉识别、C1 字标、oó 超级符号与 3D 精灵资产库，确保主站与设计文档站血脉同源。',
      en: 'Canonical archive of MiYoo identity guidelines, outlined wordmarks, oó supergraphics, and 3D buddy assets keeping the portal and docs visually unified.',
    },
    lineageSummary: {
      'zh-CN':
        '定义母品牌 90/8/2 色彩纪律与 40° 鸢尾紫声标约束，为 miyoox.com 与 design.miyoox.com 提供统一视觉底座。',
      en: 'Defines the 90/8/2 neutral-plus-Iris palette and 40° acute accent rules shared as the visual bedrock of miyoox.com and design.miyoox.com.',
    },
    siteEdges: ['miyoox-home', 'design-site'],
    lineageTargets: ['miyoox-home', 'design-site'],
  },
  {
    id: 'canvas-gateway',
    host: 'canvas.miyoox.com',
    role: {'zh-CN': 'Canvas 评审网关', en: 'Canvas Review Gateway'},
    status: {'zh-CN': '在线', en: 'Live'},
    summary: {
      'zh-CN':
        '面向多端页面画板与远程批注协作的公网评审网关，承载 MiYoo Canvas 画板快照同步与批注回传。',
      en: 'Public review gateway powering multi-surface board snapshot sync and remote annotation round-trips for MiYoo Canvas.',
    },
    lineageSummary: {
      'zh-CN':
        '工作台界面直接消费 MiYoo Design 的 canvasTheme 高密度主题与工作台原语，配合本地 Orca 插件运行。',
      en: 'Workbench UI directly consumes canvasTheme and workbench primitives from MiYoo Design alongside the local Orca plugin.',
    },
    siteEdges: ['miyoox-home', 'github-org'],
    lineageTargets: ['design-site', 'github-org'],
  },
  {
    id: 'github-org',
    host: 'github.com/zhoujieh',
    role: {'zh-CN': '开源源码仓', en: 'Open-Source Repos'},
    status: {'zh-CN': '开源', en: 'OSS'},
    href: 'https://github.com/zhoujieh',
    summary: {
      'zh-CN':
        '公开维护 MiYoo Canvas 与 MiYoo Design 两个 Apache-2.0 开源仓库，源码、主题包与文档站同步演进。',
      en: 'Public Apache-2.0 repositories maintaining MiYoo Canvas and MiYoo Design, evolving source packages, themes, and docs together.',
    },
    lineageSummary: {
      'zh-CN':
        '承载 packages/miyoo-design、apps/docsite 与 apps/miyoox-home 的完整源码与发行构建。',
      en: 'Hosts the complete source and release builds for packages/miyoo-design, apps/docsite, and apps/miyoox-home.',
    },
    siteEdges: ['miyoox-home', 'design-site', 'canvas-gateway'],
    lineageTargets: ['miyoox-home', 'design-site', 'canvas-gateway'],
  },
];
