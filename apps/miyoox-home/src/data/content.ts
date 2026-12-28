// Copyright (c) Meta Platforms, Inc. and affiliates.

import type {LocalizedText} from '../i18n/LocaleContext';

export type WorkId = 'canvas' | 'design' | 'album' | 'memo' | 'toolhub';

export interface WorkLink {
  label: LocalizedText;
  href: string;
}

export interface WorkItem {
  id: WorkId;
  name: LocalizedText;
  /** Concise positioning subtitle displayed under product name in the index. */
  tagline: LocalizedText;
  /** Plain-language core value statement displayed directly under the live stage. */
  valueHeadline: LocalizedText;
  /** Concise real-world scenario description. */
  summary: LocalizedText;
  /** Standardized concise English title & brief used in metadata/menus. */
  menuTitle: string;
  menuBrief: string;
  links: WorkLink[];
}

export const WORKS: WorkItem[] = [
  {
    id: 'design',
    name: {
      'zh-CN': '米由设计系统',
      en: 'MiYoo Design System',
    },
    tagline: {
      'zh-CN': '多产品共享的开源设计系统',
      en: 'Multi-brand React design system',
    },
    valueHeadline: {
      'zh-CN': '一套组件与品牌真源，同时驱动风格迥异的多款产品',
      en: 'One component & brand truth, powering distinct products',
    },
    summary: {
      'zh-CN':
        '服务多端产品研发与品牌资产统一，涵盖 200+ 可换肤组件、工作台原语与物理动效体系。',
      en: 'Built for multi-product teams needing 200+ themeable components, workbench primitives, and spring motion.',
    },
    menuTitle: 'MiYoo Design System',
    menuBrief: 'Open-source React 19 design system & brand hub',
    links: [
      {
        label: {'zh-CN': '组件库官网', en: 'Docs'},
        href: 'https://design.miyoox.com',
      },
      {
        label: {'zh-CN': '品牌中心', en: 'Brand'},
        href: '/brand',
      },
      {
        label: {'zh-CN': 'GitHub', en: 'GitHub'},
        href: 'https://github.com/zhoujieh/miyoo-design',
      },
    ],
  },
  {
    id: 'canvas',
    name: {
      'zh-CN': '米由设计',
      en: 'MiYoo Canvas',
    },
    tagline: {
      'zh-CN': 'AI 编程实时设计画布',
      en: 'Live design canvas for AI coding',
    },
    valueHeadline: {
      'zh-CN': '把 AI 写的真实页面摆上画布，微调样式与批注直通代码',
      en: 'Put AI-built pages on a live canvas to tune and annotate back to code',
    },
    summary: {
      'zh-CN':
        '服务 AI 编程视觉走查场景，多端真页并排对照，按 V 实时调样式、按 C 贴批注直发 Agent 修改。',
      en: 'An Orca canvas plugin for AI coding review — compare live screens side by side, press V to tweak styles, or C to send edits to your Agent.',
    },
    menuTitle: 'MiYoo Canvas',
    menuBrief: 'Multi-board design canvas for AI coding',
    links: [
      {
        label: {'zh-CN': '产品官网', en: 'Website'},
        href: 'https://canvas.miyoox.com',
      },
      {
        label: {'zh-CN': 'GitHub', en: 'GitHub'},
        href: 'https://github.com/zhoujieh/miyoo-canvas',
      },
    ],
  },
  {
    id: 'album',
    name: {
      'zh-CN': '米由相册',
      en: 'MiYoo Album',
    },
    tagline: {
      'zh-CN': '多端真实相册产品实践',
      en: 'Real multi-device photo product',
    },
    valueHeadline: {
      'zh-CN': '在高频日常相册里长期实战，打磨跨端一致的温润浏览体验',
      en: 'Battle-tested daily inside a real desktop & mobile photo product',
    },
    summary: {
      'zh-CN':
        '服务个人与家庭照片整理回看场景，以暖宣纸主题验证设计系统在移动与桌面高频交互下的长期演进。',
      en: 'Serving everyday photo curation and recall, validating the warm-paper design system across desktop and mobile.',
    },
    menuTitle: 'MiYoo Album',
    menuBrief: 'Warm-paper photo app across desktop and mobile',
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
      'zh-CN': '米由妙记',
      en: 'MiYoo Memo',
    },
    tagline: {
      'zh-CN': '夫妻共享的家庭 AI 助手',
      en: 'Shared family AI assistant',
    },
    valueHeadline: {
      'zh-CN': '发一句大白话自动记账、管红包与排日程，夫妻实时共享',
      en: 'One sentence logs shared expenses, red packets, and family plans',
    },
    summary: {
      'zh-CN':
        '以微信小程序服务日常家庭协作，聊天式记录收支、孩子礼金与育儿提醒，双方账本自动同步。',
      en: 'A WeChat Mini-Program family agent turning casual messages into synced couple ledgers, kid gift records, and reminders.',
    },
    menuTitle: 'MiYoo Memo',
    menuBrief: 'Personal family finance & routine agent',
    links: [],
  },
  {
    id: 'toolhub',
    name: {
      'zh-CN': '米由工具箱',
      en: 'MiYoo ToolHub',
    },
    tagline: {
      'zh-CN': 'macOS 一站式桌面工具箱 · 演进中',
      en: 'All-in-one macOS desktop toolbox · In progress',
    },
    valueHeadline: {
      'zh-CN': '全局快捷键一键呼出，把高频小工具与小插件收进同一入口',
      en: 'One global shortcut puts everyday desktop tools and plugins in a single launcher',
    },
    summary: {
      'zh-CN':
        '基于 Electron、React 与本地 SQLite 构建的 macOS 桌面工具箱，整合极速片段快搜、截图 OCR 翻译、AI 文本润色与模块化插件主机，持续演进实现一站式管理。',
      en: 'MiYoo ToolHub is a macOS desktop toolbox built with Electron, React, and local SQLite — combining <50ms snippet search, screenshot OCR & translation, AI polish, and modular plugins in one evolving hub.',
    },
    menuTitle: 'MiYoo ToolHub',
    menuBrief: 'All-in-one macOS desktop toolbox & plugin hub',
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
        '直接消费 @zhoujieh/miyoo-design，向上承接品牌色阶规范，向下驱动米由设计、米由相册，以及持续演进中的 macOS 桌面端应用米由工具箱。',
      en: 'Consumes @zhoujieh/miyoo-design directly, inheriting master brand standards while powering MiYoo Canvas, MiYoo Album, and the evolving macOS desktop app MiYoo ToolHub.',
    },
    siteEdges: ['miyoox-home', 'brand-center', 'github-org'],
    lineageTargets: [
      'miyoox-home',
      'canvas-gateway',
      'album-downstream',
      'toolhub-downstream',
    ],
  },
  {
    id: 'brand-center',
    host: 'miyoox.com/brand',
    role: {'zh-CN': '品牌规范与资产库', en: 'Brand Hub & Assets'},
    status: {'zh-CN': '在线', en: 'Live'},
    href: '/brand',
    summary: {
      'zh-CN':
        '沉淀米由母品牌视觉识别、独立中英文字标、oó 超级符号与 3D 精灵资产库，直接承载于母品牌门户并与设计系统文档站血脉同源。',
      en: 'Canonical archive of MiYoo identity guidelines, independent wordmarks, oó supergraphics, and 3D buddy assets hosted directly on the master brand portal.',
    },
    lineageSummary: {
      'zh-CN':
        '定义全线官网黑白灰（微紫偏）基底与 ≤ 2% 鸢尾紫特别强调纪律，为 miyoox.com、design.miyoox.com 与 canvas.miyoox.com 提供统一视觉底座。',
      en: 'Defines the unified 96%+ monochrome neutral base with <= 2% Iris focal emphasis shared across miyoox.com, design.miyoox.com, and canvas.miyoox.com.',
    },
    siteEdges: ['miyoox-home', 'design-site'],
    lineageTargets: ['miyoox-home', 'design-site'],
  },
  {
    id: 'canvas-gateway',
    host: 'canvas.miyoox.com',
    role: {'zh-CN': '米由设计独立官网', en: 'MiYoo Canvas Website'},
    status: {'zh-CN': '在线', en: 'Live'},
    href: 'https://canvas.miyoox.com',
    summary: {
      'zh-CN':
        '米由设计独立官网与多端评审网关，承载产品介绍、画板快照同步与远程批注回传协作。',
      en: 'Standalone MiYoo Canvas website and review gateway hosting product documentation, multi-surface board sync, and remote annotation round-trips.',
    },
    lineageSummary: {
      'zh-CN':
        '工作台界面直接消费米由设计系统的 canvasTheme 高密度主题与工作台原语，配合本地 Orca 插件运行。',
      en: 'Workbench UI directly consumes canvasTheme and workbench primitives from MiYoo Design System alongside the local Orca plugin.',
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
        '公开维护米由设计与米由设计系统两个 Apache-2.0 开源仓库，源码、主题包与文档站同步演进。',
      en: 'Public Apache-2.0 repositories maintaining MiYoo Canvas and MiYoo Design System, evolving source packages, themes, and docs together.',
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
