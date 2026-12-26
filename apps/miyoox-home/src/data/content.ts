// Copyright (c) Meta Platforms, Inc. and affiliates.

export type WorkId = 'canvas' | 'design' | 'album' | 'memo';

export interface WorkLink {
  label: string;
  href: string;
}

export interface WorkItem {
  id: WorkId;
  name: string;
  menuBrief: string;
  summary: string;
  links: WorkLink[];
}

export const WORKS: WorkItem[] = [
  {
    id: 'canvas',
    name: 'MiYoo Canvas',
    menuBrief: '面向 AI Coding 的多端设计展示与批注画布',
    summary:
      '面向 AI Coding 的通用设计展示画布（Orca 插件）。并排查看多端真实页面画板，按 V 点选元素实时改样式，按 C 就地留批注直发 Agent 修改。',
    links: [
      {
        label: 'GitHub',
        href: 'https://github.com/zhoujieh/miyoo-canvas',
      },
    ],
  },
  {
    id: 'design',
    name: 'MiYoo Design',
    menuBrief: '基于 React 19 的开源设计系统与双主题规范库',
    summary:
      '基于 Astryx 0.7.28 与 React 19 的设计系统与品牌规范库，沉淀 200+ 可换肤组件、8 个工作台原语、5 个物理动效原语与双业务主题。',
    links: [
      {
        label: '组件库官网',
        href: 'https://design.miyoox.com',
      },
      {
        label: '品牌中心',
        href: 'https://design.miyoox.com/brand',
      },
      {
        label: 'GitHub',
        href: 'https://github.com/zhoujieh/miyoo-design',
      },
    ],
  },
  {
    id: 'album',
    name: '微柚相册 · MiYoo Album',
    menuBrief: '暖宣橄榄主题与 React 19 演进中的相册产品',
    summary:
      '基于 MiYoo Design 暖宣橄榄主题与 React 19 逐步重构的相册产品，验证设计系统在真实高频移动与桌面体验中的长期演进。',
    links: [
      {
        label: '查看主题规范',
        href: 'https://design.miyoox.com/themes',
      },
    ],
  },
  {
    id: 'memo',
    name: 'MiYoo Memo · 微柚记',
    menuBrief: '面向家庭的夫妻共享记账、礼金与待办 Agent',
    summary:
      '面向家庭的个人管理 Agent，以微信小程序承载夫妻共享的自然语言记账、家庭收支、孩子红包礼金与家庭待办。',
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
  role: string;
  status: string;
  href?: string;
  ctaLabel?: string;
  summary: string;
  lineageSummary: string;
  siteEdges: SiteNodeId[];
  lineageTargets: string[];
}

export const SITE_NODES: SiteNode[] = [
  {
    id: 'miyoox-home',
    host: 'miyoox.com',
    role: '母品牌门户',
    status: '当前站点',
    summary:
      'MiYoo 母品牌对外入口，静态构建直出并由国内双备案云主机 Caddy 自动 HTTPS 分发，与后端服务保持独立进程隔离。',
    lineageSummary:
      '消费 MiYoo 母品牌基础色阶与物理动效原语，对外统一导流至设计系统文档站、品牌中心与开源源码仓。',
    siteEdges: ['design-site', 'brand-center', 'canvas-gateway', 'github-org'],
    lineageTargets: ['design-site', 'brand-center', 'github-org'],
  },
  {
    id: 'design-site',
    host: 'design.miyoox.com',
    role: '设计系统文档站',
    status: '在线',
    href: 'https://design.miyoox.com',
    ctaLabel: '访问',
    summary:
      '公开设计系统与组件文档站，以 Next.js 16 独立运行并经 Caddy 反向代理对外服务，承载 200+ 组件与双主题预览。',
    lineageSummary:
      '直接消费 @zhoujieh/miyoo-design，向上承接品牌色阶规范，向下驱动 MiYoo Canvas 与微柚相册两套业务主题。',
    siteEdges: ['miyoox-home', 'brand-center', 'github-org'],
    lineageTargets: ['miyoox-home', 'canvas-gateway', 'album-downstream'],
  },
  {
    id: 'brand-center',
    host: 'design.miyoox.com/brand',
    role: '品牌规范与资产库',
    status: '在线',
    href: 'https://design.miyoox.com/brand',
    ctaLabel: '访问',
    summary:
      '沉淀 MiYoo 母品牌视觉识别、C1 字标、oó 超级符号与 3D 精灵资产库，确保主站与设计文档站血脉同源。',
    lineageSummary:
      '定义母品牌 90/8/2 色彩纪律与 40° 鸢尾紫声标约束，为 miyoox.com 与 design.miyoox.com 提供统一视觉底座。',
    siteEdges: ['miyoox-home', 'design-site'],
    lineageTargets: ['miyoox-home', 'design-site'],
  },
  {
    id: 'canvas-gateway',
    host: 'canvas.miyoox.com',
    role: 'Canvas 评审网关',
    status: '在线',
    summary:
      '面向多端页面画板与远程批注协作的公网评审网关，承载 MiYoo Canvas 画板快照同步与批注回传。',
    lineageSummary:
      '工作台界面直接消费 MiYoo Design 的 canvasTheme 高密度主题与工作台原语，配合本地 Orca 插件运行。',
    siteEdges: ['miyoox-home', 'github-org'],
    lineageTargets: ['design-site', 'github-org'],
  },
  {
    id: 'github-org',
    host: 'github.com/zhoujieh',
    role: '开源源码仓',
    status: '开源',
    href: 'https://github.com/zhoujieh',
    ctaLabel: '访问',
    summary:
      '公开维护 MiYoo Canvas 与 MiYoo Design 两个 Apache-2.0 开源仓库，源码、主题包与文档站同步演进。',
    lineageSummary:
      '承载 packages/miyoo-design、apps/docsite 与 apps/miyoox-home 的完整源码与发行构建。',
    siteEdges: ['miyoox-home', 'design-site', 'canvas-gateway'],
    lineageTargets: ['miyoox-home', 'design-site', 'canvas-gateway'],
  },
];
