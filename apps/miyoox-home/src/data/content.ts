// Copyright (c) Meta Platforms, Inc. and affiliates.

export type WorkId = 'canvas' | 'design' | 'album' | 'memo';

export interface WorkLink {
  label: string;
  href: string;
}

export interface WorkItem {
  id: WorkId;
  index: string;
  name: string;
  subtitle: string;
  meta: string;
  summary: string;
  links: WorkLink[];
}

export const WORKS: WorkItem[] = [
  {
    id: 'canvas',
    index: '01',
    name: 'MiYoo Canvas',
    subtitle: '通用设计展示画布 · Orca 插件',
    meta: 'v0.14.0 · 开源 Apache-2.0',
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
    index: '02',
    name: 'MiYoo Design',
    subtitle: '设计系统与品牌规范库',
    meta: 'v0.2.1 · 开源 Apache-2.0',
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
    index: '03',
    name: '微柚相册 · MiYoo Album',
    subtitle: '真实演进中的相册产品',
    meta: '真实产品 · miyooTheme',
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
    index: '04',
    name: 'MiYoo Memo · 微柚记',
    subtitle: '家庭管理 Agent',
    meta: '家庭管理 Agent · 微信小程序',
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
  code: string;
  host: string;
  role: string;
  runtime: string;
  status: string;
  href?: string;
  ctaLabel?: string;
  summary: string;
  stack: string;
  directionNote: string;
  lineageNote: string;
  /** Connected node IDs in the SVG topology graph for each view */
  siteEdges: SiteNodeId[];
  lineageTargets: string[];
}

export const SITE_NODES: SiteNode[] = [
  {
    id: 'miyoox-home',
    code: 'N-01',
    host: 'miyoox.com',
    role: '母品牌门户',
    runtime: '静态直出 · /srv/miyoox-home',
    status: '当前站点',
    summary:
      'MiYoo 母品牌对外入口，采用 Vite + React 19 静态直出，经国内双备案云主机 Caddy 自动 HTTPS 分发，与后端服务保持 systemd 进程隔离。',
    stack: 'Vite · React 19 · WebGL · Caddy + systemd',
    directionNote:
      '入口门户 → 导流至 design.miyoox.com / 品牌中心 / 开源源码仓',
    lineageNote:
      '消费 MiYoo 母品牌基础色阶（brand-tokens.css）与 @zhoujieh/miyoo-design/motion 动效原语',
    siteEdges: ['design-site', 'brand-center', 'canvas-gateway', 'github-org'],
    lineageTargets: ['design-site', 'brand-center', 'github-org'],
  },
  {
    id: 'design-site',
    code: 'N-02',
    host: 'design.miyoox.com',
    role: '设计系统文档站',
    runtime: 'Next.js 16 · 127.0.0.1:3100 反代',
    status: '在线',
    href: 'https://design.miyoox.com',
    ctaLabel: '访问',
    summary:
      '公开设计系统与组件文档站，运行 Next.js 16 独立服务并由 Caddy 反向代理至 127.0.0.1:3100，完整承载 200+ 组件文档、工作台原语与双主题切换。',
    stack: 'Next.js 16 · Astryx 0.7.28 · StyleX · Caddy 反代',
    directionNote:
      '组件文档与主题真源 → 驱动 miyoox.com、MiYoo Canvas 与微柚相册',
    lineageNote:
      '直接消费 @zhoujieh/miyoo-design，输出 miyooTheme 与 canvasTheme 两套业务主题',
    siteEdges: ['miyoox-home', 'brand-center', 'github-org'],
    lineageTargets: ['miyoox-home', 'canvas-gateway', 'album-downstream'],
  },
  {
    id: 'brand-center',
    code: 'N-03',
    host: 'design.miyoox.com/brand',
    role: '品牌规范与资产库',
    runtime: 'C1 字标 · oó 符号 · 3D 精灵',
    status: '在线',
    href: 'https://design.miyoox.com/brand',
    ctaLabel: '访问',
    summary:
      '沉淀 MiYoo 母品牌视觉识别体系、C1 字标、oó 超级符号、Iris Balanced 色阶规范与 3D 精灵资产库，确保主站与子站血脉同源。',
    stack: 'Brand Tokens v1.1 · SVG 超级符号 · 视觉规范',
    directionNote:
      '品牌识别真源 → 为 miyoox.com 与 design.miyoox.com 提供统一色阶与图形边界',
    lineageNote: '定义 90/8/2 色彩纪律与 40° 鸢尾紫声标几何约束',
    siteEdges: ['miyoox-home', 'design-site'],
    lineageTargets: ['miyoox-home', 'design-site'],
  },
  {
    id: 'canvas-gateway',
    code: 'N-04',
    host: 'canvas.miyoox.com',
    role: 'MiYoo Canvas 公网评审网关',
    runtime: 'Node 评审服务 · 反向代理',
    status: '在线',
    summary:
      '面向多端页面画板与远程批注协作的公网评审网关，承载 MiYoo Canvas 画板快照同步与批注回传链路。',
    stack: 'Node.js · 评审网关 · canvasTheme 高密度工作台',
    directionNote: '公网评审网关 ↔ 配合本地 Orca 插件与 Agent 批注工作流',
    lineageNote: '界面体系消费 MiYoo Design 的 canvasTheme 与工作台原语',
    siteEdges: ['miyoox-home', 'github-org'],
    lineageTargets: ['design-site', 'github-org'],
  },
  {
    id: 'github-org',
    code: 'N-05',
    host: 'github.com/zhoujieh',
    role: '开源源码仓',
    runtime: 'miyoo-canvas · miyoo-design · Apache-2.0',
    status: '公开开源',
    href: 'https://github.com/zhoujieh',
    ctaLabel: '访问',
    summary:
      '公开发布 MiYoo Canvas（v0.14.0）与 MiYoo Design（v0.2.1）两个 Apache-2.0 开源仓库，源码、主题包与文档站同步演进。',
    stack: 'GitHub · Apache-2.0 · pnpm Monorepo',
    directionNote: '开源源码上游 → 持续构建并交付设计系统包与插件发行版',
    lineageNote:
      '涵盖 packages/miyoo-design、apps/docsite 与 apps/miyoox-home 完整源码',
    siteEdges: ['miyoox-home', 'design-site', 'canvas-gateway'],
    lineageTargets: ['miyoox-home', 'design-site', 'canvas-gateway'],
  },
];
