// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * Finalized brand asset catalog for `/brand`.
 * Every file path points to a real, published asset under `apps/docsite/public/`.
 */

export interface BrandSwatch {
  nameZh: string;
  nameEn: string;
  token: string;
  hex: string;
  textHex: string;
  contrastLabel: string;
}

export const BRAND_SWATCHES: readonly BrandSwatch[] = [
  {
    nameZh: '灵动鸢尾紫 · 主色',
    nameEn: 'Iris Primary',
    token: '--miyoo-iris-primary',
    hex: '#764FD1',
    textHex: '#FFFFFF',
    contrastLabel: 'AA 5.56:1 on White',
  },
  {
    nameZh: '柔雾鸢尾 · 浅调',
    nameEn: 'Iris Soft',
    token: '--miyoo-iris-soft',
    hex: '#B091E2',
    textHex: '#221C26',
    contrastLabel: 'AAA 7.42:1 on Dark Plum',
  },
  {
    nameZh: '深邃鸢尾 · 正文强调',
    nameEn: 'Iris Deep Text',
    token: '--miyoo-iris-deep',
    hex: '#522E9E',
    textHex: '#FFFFFF',
    contrastLabel: 'AAA 8.91:1 on Paper',
  },
  {
    nameZh: '暖宣纸白 · 浅色基底',
    nameEn: 'Warm Paper',
    token: '--miyoo-bg-paper',
    hex: '#F7F3EE',
    textHex: '#302833',
    contrastLabel: 'AAA 12.6:1 with Plum Ink',
  },
  {
    nameZh: '柔焦灰梅 · 色阶容器',
    nameEn: 'Tonal Muted',
    token: '--miyoo-surface-tonal',
    hex: '#ECE6DF',
    textHex: '#302833',
    contrastLabel: 'AAA 11.2:1 with Plum Ink',
  },
  {
    nameZh: '深梅墨黑 · 主文字色',
    nameEn: 'Plum Ink',
    token: '--miyoo-ink-primary',
    hex: '#302833',
    textHex: '#F7F3EE',
    contrastLabel: 'AAA 12.6:1 Primary Ink',
  },
  {
    nameZh: '曜石暗梅 · 深色基底',
    nameEn: 'Obsidian Plum',
    token: '--miyoo-bg-obsidian',
    hex: '#110E15',
    textHex: '#F7F3EE',
    contrastLabel: 'AAA 16.4:1 Dark Base',
  },
  {
    nameZh: '夜梅容器 · 深色层叠',
    nameEn: 'Night Plum Surface',
    token: '--miyoo-surface-night',
    hex: '#1C1722',
    textHex: '#F7F3EE',
    contrastLabel: 'AAA 14.3:1 Dark Surface',
  },
];

export type LogoCategory =
  'horizontal' | 'vertical' | 'wordmark' | 'endorsement';

export interface LogoVariantItem {
  id: string;
  category: LogoCategory;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  plum: string;
  reverse?: string;
  mono?: string;
}

export const LOGO_LIBRARY: readonly LogoVariantItem[] = [
  {
    id: 'lockup-zh-horizontal',
    category: 'horizontal',
    titleZh: '中文标准横排',
    titleEn: 'Chinese Horizontal Primary',
    descZh: '图形 + 米由设计，导航栏与正式场景默认组合',
    descEn: 'Graphic mark + Chinese full name for primary horizontal surfaces',
    plum: '/brand/kit/logos/lockup-zh-horizontal-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-horizontal-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-horizontal-mono-black.svg',
  },
  {
    id: 'lockup-zh-compact',
    category: 'horizontal',
    titleZh: '中文紧凑简称',
    titleEn: 'Chinese Compact Lockup',
    descZh: '图形 + 米由，适合窄顶栏与折叠侧栏',
    descEn: 'Compact lockup for narrow headers and collapsed sidebars',
    plum: '/brand/kit/logos/lockup-zh-compact-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-compact-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-compact-mono-black.svg',
  },
  {
    id: 'lockup-en-horizontal-accented',
    category: 'horizontal',
    titleZh: '英文标准横排（带声标）',
    titleEn: 'English Primary Horizontal',
    descZh: '图形 + MiYoó，保留呼应「由」的声调韵律',
    descEn: 'Graphic mark + MiYoó with tone-mark rhythm',
    plum: '/brand/kit/logos/lockup-en-horizontal-accented-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-horizontal-accented-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-horizontal-accented-mono-black.svg',
  },
  {
    id: 'lockup-en-horizontal',
    category: 'horizontal',
    titleZh: '英文无声标横排',
    titleEn: 'English Plain Horizontal',
    descZh: '图形 + MiYoo，适合极小尺寸或单声源场景',
    descEn: 'Minimal mark + MiYoo for small or restrained placements',
    plum: '/brand/kit/logos/lockup-en-horizontal-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-horizontal-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-horizontal-mono-black.svg',
  },
  {
    id: 'lockup-en-system',
    category: 'horizontal',
    titleZh: '设计系统英文全称',
    titleEn: 'Design System Full Lockup',
    descZh: '图形 + MiYoo Design，适合开源封面与文档扉页',
    descEn:
      'Mark + MiYoo Design for repository headers and documentation covers',
    plum: '/brand/kit/logos/lockup-en-system-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-system-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-system-mono-black.svg',
  },
  {
    id: 'lockup-zh-vertical',
    category: 'vertical',
    titleZh: '中文中轴竖排',
    titleEn: 'Chinese Vertical Lockup',
    descZh: '以胶囊主体水平重心对齐下方字标',
    descEn: 'Centered by capsule optical mass above the Chinese wordmark',
    plum: '/brand/kit/logos/lockup-zh-vertical-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-vertical-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-vertical-mono-black.svg',
  },
  {
    id: 'lockup-en-vertical-accented',
    category: 'vertical',
    titleZh: '英文带声标竖排',
    titleEn: 'English Accented Vertical',
    descZh: '适合海报封面、展板与方形陈列',
    descEn: 'Balanced stacked lockup for posters and square displays',
    plum: '/brand/kit/logos/lockup-en-vertical-accented-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-vertical-accented-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-vertical-accented-mono-black.svg',
  },
  {
    id: 'lockup-en-vertical',
    category: 'vertical',
    titleZh: '英文极简竖排',
    titleEn: 'English Plain Vertical',
    descZh: '去声标精简版，适配紧凑方幅物料',
    descEn: 'Plain stacked lockup for compact square applications',
    plum: '/brand/kit/logos/lockup-en-vertical-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-vertical-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-vertical-mono-black.svg',
  },
  {
    id: 'wordmark-zh-full',
    category: 'wordmark',
    titleZh: '中文全称独立字标',
    titleEn: 'Chinese Full Wordmark',
    descZh: '页脚、署名与纯文字识别触点（最小高度 16px）',
    descEn: 'Footers, credits, and text-only touchpoints (min height 16px)',
    plum: '/brand/kit/logos/wordmark-zh-full-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-full-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-full-mono-black.svg',
  },
  {
    id: 'wordmark-zh-short',
    category: 'wordmark',
    titleZh: '中文简称独立字标',
    titleEn: 'Chinese Short Wordmark',
    descZh: '移动端窄顶栏、角标与紧凑印记',
    descEn: 'Compact mark for mobile bars and small badges',
    plum: '/brand/kit/logos/wordmark-zh-short-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-short-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-short-mono-black.svg',
  },
  {
    id: 'wordmark-en-studio',
    category: 'wordmark',
    titleZh: '英文视觉主字标',
    titleEn: 'English Studio Wordmark',
    descZh: 'MiYoó · Plus Jakarta Sans Bold 矢量轮廓',
    descEn: 'MiYoó set in Plus Jakarta Sans Bold outlined paths',
    plum: '/brand/kit/logos/wordmark-en-studio-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-studio-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-studio-mono-black.svg',
  },
  {
    id: 'wordmark-en-plain',
    category: 'wordmark',
    titleZh: '英文无声标字标',
    titleEn: 'English Plain Wordmark',
    descZh: 'MiYoo，适合技术文档与小尺寸铭牌',
    descEn: 'Plain MiYoo for technical docs and small plates',
    plum: '/brand/kit/logos/wordmark-en-plain-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-plain-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-plain-mono-black.svg',
  },
  {
    id: 'wordmark-en-system',
    category: 'wordmark',
    titleZh: '设计系统英文独立字标',
    titleEn: 'System Full Wordmark',
    descZh: 'MiYoo Design，开源文档与发布页标题',
    descEn: 'MiYoo Design for documentation and release titles',
    plum: '/brand/kit/logos/wordmark-en-system-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-system-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-system-mono-black.svg',
  },
  {
    id: 'endorsement-zh-studio',
    category: 'endorsement',
    titleZh: '中文官方出品背书',
    titleEn: 'Chinese Studio Endorsement',
    descZh: '用于米由相册、米由设计等下游产品页脚署名',
    descEn: 'Footer attribution for downstream MiYoo products',
    plum: '/brand/kit/logos/endorsement-zh-studio-plum.svg',
    reverse: '/brand/kit/logos/endorsement-zh-studio-reverse.svg',
    mono: '/brand/kit/logos/endorsement-zh-studio-mono-black.svg',
  },
  {
    id: 'endorsement-en-powered',
    category: 'endorsement',
    titleZh: '英文设计系统驱动背书',
    titleEn: 'Powered by MiYoo Design',
    descZh: '对外开源或英文业务底部技术背书',
    descEn: 'Technical endorsement badge for open-source and English apps',
    plum: '/brand/kit/logos/endorsement-en-powered-plum.svg',
    reverse: '/brand/kit/logos/endorsement-en-powered-reverse.svg',
    mono: '/brand/kit/logos/endorsement-en-powered-mono-black.svg',
  },
  {
    id: 'cobranding-guide',
    category: 'endorsement',
    titleZh: '外部联名并置比例标尺',
    titleEn: 'Co-branding Spacing Guide',
    descZh: '规定主标、细竖线与合作方标识的安全净空',
    descEn: 'Clearspace rules between MiYoo and partner marks',
    plum: '/brand/kit/logos/cobranding-lockup-guide.svg',
  },
];

export const CONTAINER_ASSETS = [
  {
    id: 'app-icon-dark-plum',
    titleZh: 'App Icon · 暗梅',
    titleEn: 'App Icon · Dark Plum',
    svg: '/brand/kit/containers/app-icon-dark-plum.svg',
    png: '/brand/kit/containers/app-icon-dark-plum-512.png',
    shape: 'square' as const,
  },
  {
    id: 'app-icon-lavender',
    titleZh: 'App Icon · 柔雾鸢尾',
    titleEn: 'App Icon · Lavender',
    svg: '/brand/kit/containers/app-icon-lavender.svg',
    png: '/brand/kit/containers/app-icon-lavender-512.png',
    shape: 'square' as const,
  },
  {
    id: 'app-icon-warm-paper',
    titleZh: 'App Icon · 暖宣纸',
    titleEn: 'App Icon · Warm Paper',
    svg: '/brand/kit/containers/app-icon-warm-paper.svg',
    png: '/brand/kit/containers/app-icon-warm-paper-512.png',
    shape: 'square' as const,
  },
  {
    id: 'avatar-dark-plum',
    titleZh: '社交头像 · 暗梅',
    titleEn: 'Avatar · Dark Plum',
    svg: '/brand/kit/containers/avatar-dark-plum.svg',
    png: '/brand/kit/containers/avatar-dark-plum-512.png',
    shape: 'circle' as const,
  },
  {
    id: 'avatar-lavender',
    titleZh: '社交头像 · 柔雾鸢尾',
    titleEn: 'Avatar · Lavender',
    svg: '/brand/kit/containers/avatar-lavender.svg',
    png: '/brand/kit/containers/avatar-lavender-512.png',
    shape: 'circle' as const,
  },
  {
    id: 'avatar-warm-paper',
    titleZh: '社交头像 · 暖宣纸',
    titleEn: 'Avatar · Warm Paper',
    svg: '/brand/kit/containers/avatar-warm-paper.svg',
    png: '/brand/kit/containers/avatar-warm-paper-512.png',
    shape: 'circle' as const,
  },
] as const;

export const COLLATERAL_ASSETS = [
  {
    id: 'og-zh',
    src: '/brand/kit/posters/miyoo-social-zh.png',
    filename: 'miyoo-social-zh.png',
    titleZh: 'OpenGraph 分享图（中文）',
    titleEn: 'OpenGraph Preview (ZH)',
    meta: '1200 × 630 PNG',
    aspect: '1200 / 630',
  },
  {
    id: 'og-en',
    src: '/brand/miyoo-social-en.png',
    filename: 'miyoo-social-en.png',
    titleZh: 'OpenGraph 分享图（英文）',
    titleEn: 'OpenGraph Preview (EN)',
    meta: '1200 × 630 PNG',
    aspect: '1200 / 630',
  },
  {
    id: 'poster-anatomy',
    src: '/brand/kit/posters/poster-release-anatomy-v1.png',
    filename: 'poster-release-anatomy-v1.png',
    titleZh: '品牌体系全景海报',
    titleEn: 'Brand Anatomy Poster',
    meta: '1080 × 1440 PNG',
    aspect: '3 / 4',
  },
  {
    id: 'poster-dark-eng',
    src: '/brand/kit/posters/poster-dark-engineering.png',
    filename: 'poster-dark-engineering.png',
    titleZh: '暗夜工程架构海报',
    titleEn: 'Dark Engineering Poster',
    meta: '1080 × 1440 PNG',
    aspect: '3 / 4',
  },
  {
    id: 'card-01',
    src: '/brand/kit/posters/card-01-cover.png',
    filename: 'miyoo-social-card-01-cover.png',
    titleZh: '社媒套卡 · 封面',
    titleEn: 'Social Card · Cover',
    meta: '1080 × 1440 PNG',
    aspect: '3 / 4',
  },
  {
    id: 'card-02',
    src: '/brand/kit/posters/card-02-theme-decoupling.png',
    filename: 'miyoo-social-card-02-theme-decoupling.png',
    titleZh: '社媒套卡 · 三轨主题解耦',
    titleEn: 'Social Card · Theme Decoupling',
    meta: '1080 × 1440 PNG',
    aspect: '3 / 4',
  },
  {
    id: 'card-03',
    src: '/brand/kit/posters/card-03-ecosystem-cta.png',
    filename: 'miyoo-social-card-03-ecosystem-cta.png',
    titleZh: '社媒套卡 · 资产与入口',
    titleEn: 'Social Card · Ecosystem',
    meta: '1080 × 1440 PNG',
    aspect: '3 / 4',
  },
] as const;

export const STICKER_ITEMS = [
  {
    file: '/brand/stickers/logo-buddy-01-ok.webp',
    name: 'logo-buddy-01-ok.webp',
    zh: '收到 OK',
    en: 'OK',
  },
  {
    file: '/brand/stickers/logo-buddy-02-idea.webp',
    name: 'logo-buddy-02-idea.webp',
    zh: '灵感闪现',
    en: 'Idea',
  },
  {
    file: '/brand/stickers/logo-buddy-03-focus.webp',
    name: 'logo-buddy-03-focus.webp',
    zh: '专注打磨',
    en: 'Focus',
  },
  {
    file: '/brand/stickers/logo-buddy-04-ship.webp',
    name: 'logo-buddy-04-ship.webp',
    zh: '顺利发版',
    en: 'Ship',
  },
  {
    file: '/brand/stickers/logo-buddy-05-thanks.webp',
    name: 'logo-buddy-05-thanks.webp',
    zh: '感谢支持',
    en: 'Thanks',
  },
  {
    file: '/brand/stickers/logo-buddy-06-thinking.webp',
    name: 'logo-buddy-06-thinking.webp',
    zh: '深度思考',
    en: 'Thinking',
  },
  {
    file: '/brand/stickers/logo-buddy-07-dizzy.webp',
    name: 'logo-buddy-07-dizzy.webp',
    zh: '头晕过载',
    en: 'Dizzy',
  },
  {
    file: '/brand/stickers/logo-buddy-08-recharge.webp',
    name: 'logo-buddy-08-recharge.webp',
    zh: '满电续航',
    en: 'Recharge',
  },
] as const;

export const PRODUCT_ILLUSTRATIONS = [
  {
    id: 'empty',
    titleZh: '空状态',
    titleEn: 'Empty State',
    light: '/brand/avatars/illus-01-empty-state-light.svg',
    dark: '/brand/avatars/illus-01-empty-state-dark.svg',
  },
  {
    id: 'thinking',
    titleZh: '思考加载',
    titleEn: 'Thinking / Loading',
    light: '/brand/avatars/illus-02-thinking-loading-light.svg',
    dark: '/brand/avatars/illus-02-thinking-loading-dark.svg',
  },
  {
    id: 'verified',
    titleZh: '校验通过',
    titleEn: 'Verified / Passed',
    light: '/brand/avatars/illus-03-verified-passed-light.svg',
    dark: '/brand/avatars/illus-03-verified-passed-dark.svg',
  },
  {
    id: 'warning',
    titleZh: '轻度提示',
    titleEn: 'Gentle Warning',
    light: '/brand/avatars/illus-04-gentle-warning-light.svg',
    dark: '/brand/avatars/illus-04-gentle-warning-dark.svg',
  },
  {
    id: 'release',
    titleZh: '版本发布',
    titleEn: 'Release Tag',
    light: '/brand/avatars/illus-05-release-tag-light.svg',
    dark: '/brand/avatars/illus-05-release-tag-dark.svg',
  },
] as const;

export const SUPERGRAPHIC_ITEMS = [
  {
    id: 'SG-01',
    file: '/brand/supergraphics/supergraphic-01-cropped-mark-bleed.svg',
    download: 'miyoo-sg01-oo-bleed.svg',
    titleZh: '巨幅出血（Bleed）',
    titleEn: 'Oversized Bleed',
    descZh: '纯暖纸底配单枚低透 oó 裁切出血，适合海报与封面底纹。',
    descEn:
      'Pure warm paper with oversized cropped oó bleed for posters and covers.',
  },
  {
    id: 'SG-02',
    file: '/brand/supergraphics/supergraphic-02-slash-anchors.svg',
    download: 'miyoo-sg02-acute-anchor.svg',
    titleZh: '单枚声标（Anchor）',
    titleEn: 'Single Acute Anchor',
    descZh: '纯暗梅底配单枚 40° 声标，适合章节页与名片压角焦点。',
    descEn:
      'Obsidian plum field with a single 40° acute anchor for dividers and cards.',
  },
  {
    id: 'SG-03',
    file: '/brand/supergraphics/supergraphic-03-viewport-mask.svg',
    download: 'miyoo-sg03-twin-window.svg',
    titleZh: '纯净双视窗（Window）',
    titleEn: 'Twin Window Mask',
    descZh: '两个干净圆形 clipPath 视窗，可装入摄影或明暗界面对比。',
    descEn:
      'Two clean circular clipPath windows for photography or dual-theme UI.',
  },
] as const;

export const DOWNLOAD_INDEX_GROUPS = [
  {
    id: 'masters',
    titleZh: '图形母版与分层源文件',
    titleEn: 'Graphic Mark Masters',
    items: [
      {
        label: 'miyoo-mark-layered.svg',
        href: '/brand/kit/logos/miyoo-mark-layered.svg',
        meta: '3-layer SVG',
      },
      {
        label: 'miyoo-mark-plum.svg',
        href: '/brand/kit/logos/miyoo-mark-plum.svg',
        meta: '#302833 SVG',
      },
      {
        label: 'miyoo-mark-reverse.svg',
        href: '/brand/kit/logos/miyoo-mark-reverse.svg',
        meta: 'White SVG',
      },
      {
        label: 'miyoo-mark-mono-black.svg',
        href: '/brand/kit/logos/miyoo-mark-mono-black.svg',
        meta: 'Mono SVG',
      },
    ],
  },
  {
    id: 'favicons',
    titleZh: '站点图标与 Favicon',
    titleEn: 'Favicon & Web Icons',
    items: [
      {
        label: 'favicon-adaptive-mark.svg',
        href: '/brand/kit/containers/favicon-adaptive-mark.svg',
        meta: 'Adaptive SVG',
      },
      {
        label: 'favicon-badge-lavender.svg',
        href: '/brand/kit/containers/favicon-badge-lavender.svg',
        meta: 'Badge SVG',
      },
      {
        label: 'favicon.ico',
        href: '/brand/kit/containers/favicon.ico',
        meta: 'Multi-size ICO',
      },
      {
        label: 'favicon-64.png',
        href: '/brand/kit/containers/favicon-64.png',
        meta: '64px PNG',
      },
      {
        label: 'favicon-32.png',
        href: '/brand/kit/containers/favicon-32.png',
        meta: '32px PNG',
      },
    ],
  },
  {
    id: 'tokens',
    titleZh: '品牌设计令牌与 3D 模型',
    titleEn: 'Tokens & 3D Source',
    items: [
      {
        label: 'brand-tokens.css',
        href: '/brand/brand-tokens.css',
        meta: 'CSS Variables',
      },
      {
        label: 'brand-tokens.json',
        href: '/brand/brand-tokens.json',
        meta: 'JSON Tokens',
      },
      {
        label: 'miyoo-logo-buddy.glb',
        href: '/brand/3d/miyoo-logo-buddy.glb',
        meta: '3D Model GLB',
      },
    ],
  },
] as const;
