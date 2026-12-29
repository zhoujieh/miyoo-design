// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * Finalized brand asset catalog for `/brand`.
 * Every file path points to a real, published asset under `public/`.
 */

export interface BrandSectionLink {
  id: string;
  href: string;
  zh: string;
  en: string;
}

export const BRAND_SECTION_LINKS: readonly BrandSectionLink[] = [
  {id: 'story', href: '#story', zh: '背景故事', en: 'Story'},
  {id: 'marks', href: '#marks', zh: '标识与字标', en: 'Marks'},
  {id: 'typography', href: '#typography', zh: '字体排版', en: 'Typography'},
  {id: 'colors', href: '#colors', zh: '色彩系统', en: 'Color'},
  {
    id: 'applications',
    href: '#applications',
    zh: '应用延展',
    en: 'Applications',
  },
  {id: 'avatar-ip', href: '#avatar-ip', zh: '形象与 3D', en: 'Character'},
  {
    id: 'supergraphics',
    href: '#supergraphics',
    zh: '辅助图形',
    en: 'Supergraphics',
  },
  {id: 'access', href: '#access', zh: 'MCP 与下载', en: 'MCP & Files'},
];

export interface BrandSwatch {
  nameZh: string;
  nameEn: string;
  token: string;
  hex: string;
  textHex: string;
  contrastLabelZh: string;
  contrastLabelEn: string;
}

export const BRAND_SWATCHES: readonly BrandSwatch[] = [
  {
    nameZh: '灵动鸢尾紫 · 主色',
    nameEn: 'Iris Primary',
    token: '--miyoo-iris-primary',
    hex: '#764FD1',
    textHex: '#FFFFFF',
    contrastLabelZh: 'AA 5.51:1 · 纯白文字',
    contrastLabelEn: 'AA 5.51:1 with White',
  },
  {
    nameZh: '柔雾鸢尾 · 浅调',
    nameEn: 'Iris Soft',
    token: '--miyoo-iris-soft',
    hex: '#B091E2',
    textHex: '#221C26',
    contrastLabelZh: 'AA 6.33:1 · 深梅暗底',
    contrastLabelEn: 'AA 6.33:1 on Dark Plum',
  },
  {
    nameZh: '深邃鸢尾 · 正文强调',
    nameEn: 'Iris Deep Text',
    token: '--miyoo-iris-deep',
    hex: '#522E9E',
    textHex: '#FFFFFF',
    contrastLabelZh: 'AAA 8.47:1 · 暖宣纸底',
    contrastLabelEn: 'AAA 8.47:1 on Paper',
  },
  {
    nameZh: '暖宣纸白 · 浅色基底',
    nameEn: 'Warm Paper',
    token: '--miyoo-bg-paper',
    hex: '#F7F3EE',
    textHex: '#302833',
    contrastLabelZh: 'AAA 12.87:1 · 配梅墨黑',
    contrastLabelEn: 'AAA 12.87:1 with Plum Ink',
  },
  {
    nameZh: '柔焦灰梅 · 色阶容器',
    nameEn: 'Tonal Muted',
    token: '--miyoo-surface-tonal',
    hex: '#ECE6DF',
    textHex: '#302833',
    contrastLabelZh: 'AAA 11.4:1 · 配梅墨黑',
    contrastLabelEn: 'AAA 11.4:1 with Plum Ink',
  },
  {
    nameZh: '深梅墨黑 · 主文字色',
    nameEn: 'Plum Ink',
    token: '--miyoo-ink-primary',
    hex: '#302833',
    textHex: '#F7F3EE',
    contrastLabelZh: 'AAA 12.87:1 · 浅色主墨',
    contrastLabelEn: 'AAA 12.87:1 Primary Ink',
  },
  {
    nameZh: '曜石暗梅 · 深色基底',
    nameEn: 'Obsidian Plum',
    token: '--miyoo-bg-obsidian',
    hex: '#110E15',
    textHex: '#F7F3EE',
    contrastLabelZh: 'AAA 17.5:1 · 深色画布',
    contrastLabelEn: 'AAA 17.5:1 Dark Base',
  },
  {
    nameZh: '夜梅容器 · 深色层叠',
    nameEn: 'Night Plum Surface',
    token: '--miyoo-surface-night',
    hex: '#1C1722',
    textHex: '#F7F3EE',
    contrastLabelZh: 'AAA 15.8:1 · 深色容器',
    contrastLabelEn: 'AAA 15.8:1 Dark Surface',
  },
];

export type LogoCategory =
  'horizontal' | 'vertical' | 'wordmark' | 'endorsement';

export type BrandAssetLocale = 'zh' | 'en' | 'all';

export interface LogoVariantItem {
  id: string;
  category: LogoCategory;
  locale: BrandAssetLocale;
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
    id: 'lockup-zh-compact',
    category: 'horizontal',
    locale: 'zh',
    titleZh: '母品牌横排（米由）',
    titleEn: 'Master Lockup',
    descZh: '图形 + 米由，母品牌标准识别与顶栏导航首选',
    descEn: 'Master-brand lockup for primary identity and headers',
    plum: '/brand/kit/logos/lockup-zh-compact-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-compact-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-compact-mono-black.svg',
  },
  {
    id: 'lockup-en-horizontal',
    category: 'horizontal',
    locale: 'en',
    titleZh: '母品牌横排（MiYoo）',
    titleEn: 'MiYoo Primary Horizontal',
    descZh: '图形 + 无声标 MiYoo，单声标焦点规则首选标准横排',
    descEn: 'Primary mark + plain MiYoo lockup (single-accent focus rule)',
    plum: '/brand/kit/logos/lockup-en-horizontal-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-horizontal-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-horizontal-mono-black.svg',
  },
  {
    id: 'lockup-zh-system',
    category: 'horizontal',
    locale: 'zh',
    titleZh: '米由设计系统横排',
    titleEn: 'Design System Horizontal',
    descZh: '图形 + 米由 设计系统，双阶双色定制轮廓（v2.1）',
    descEn: 'Graphic mark + Design System in dual-tone v2.1',
    plum: '/brand/kit/logos/lockup-zh-system-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-system-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-system-mono-black.svg',
  },
  {
    id: 'lockup-en-system',
    category: 'horizontal',
    locale: 'en',
    titleZh: '设计系统横排',
    titleEn: 'MiYoo Design Horizontal',
    descZh: '适合开源设计系统封面与技术文档扉页',
    descEn: 'Graphic mark + MiYoo Design for repository and docs covers',
    plum: '/brand/kit/logos/lockup-en-system-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-system-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-system-mono-black.svg',
  },
  {
    id: 'lockup-zh-horizontal',
    category: 'horizontal',
    locale: 'zh',
    titleZh: '米由设计横排（画布工作台）',
    titleEn: 'Canvas Horizontal',
    descZh: '图形 + 米由 设计，双阶双色（~560 + Regular 400）',
    descEn: 'Graphic mark + Canvas in dual-tone v2.1',
    plum: '/brand/kit/logos/lockup-zh-horizontal-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-horizontal-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-horizontal-mono-black.svg',
  },
  {
    id: 'lockup-en-canvas',
    category: 'horizontal',
    locale: 'en',
    titleZh: '画布工作台横排',
    titleEn: 'MiYoo Canvas Horizontal',
    descZh: 'Bold 700 主干 + Regular 400 双阶后缀（0.64H）',
    descEn: 'Graphic mark + MiYoo Canvas for workbench and product headers',
    plum: '/brand/kit/logos/lockup-en-canvas-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-canvas-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-canvas-mono-black.svg',
  },
  {
    id: 'lockup-zh-album',
    category: 'horizontal',
    locale: 'zh',
    titleZh: '米由相册横排',
    titleEn: 'Album Horizontal',
    descZh: '图形 + 米由 相册，削平「相/目」底突脚 · 双阶双色',
    descEn: 'Graphic mark + Album in dual-tone v2.1',
    plum: '/brand/kit/logos/lockup-zh-album-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-album-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-album-mono-black.svg',
  },
  {
    id: 'lockup-en-album',
    category: 'horizontal',
    locale: 'en',
    titleZh: '相册产品横排',
    titleEn: 'MiYoo Album Horizontal',
    descZh: '无声标 Bold 700 主干 + Regular 400 双阶后缀（0.64H）',
    descEn: 'Graphic mark + MiYoo Album in outlined Plus Jakarta Sans Bold',
    plum: '/brand/kit/logos/lockup-en-album-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-album-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-album-mono-black.svg',
  },
  {
    id: 'lockup-zh-memo',
    category: 'horizontal',
    locale: 'zh',
    titleZh: '米由妙记横排（独立子品牌）',
    titleEn: 'MiYoo Memo Sub-brand Horizontal',
    descZh: '鹅卵石聊天气泡 + 米由 妙记，暖陶橙 #B95B20（v2.0）',
    descEn: 'Sub-brand chat bubble mark + Memo lockup (#B95B20)',
    plum: '/brand/kit/logos/subbrands/memo/lockup-zh.svg',
    reverse: '/brand/kit/logos/subbrands/memo/lockup-zh-reverse.svg',
    mono: '/brand/kit/logos/subbrands/memo/mark-mono-black.svg',
  },
  {
    id: 'lockup-en-memo',
    category: 'horizontal',
    locale: 'en',
    titleZh: '妙记产品横排（独立子品牌）',
    titleEn: 'MiYoo Memo Sub-brand Horizontal',
    descZh: '鹅卵石聊天气泡 + 无声标 MiYoo Memo，暖陶橙 #B95B20',
    descEn: 'Sub-brand chat bubble mark + plain MiYoo Memo (#B95B20)',
    plum: '/brand/kit/logos/subbrands/memo/lockup-en.svg',
    reverse: '/brand/kit/logos/subbrands/memo/lockup-en-reverse.svg',
    mono: '/brand/kit/logos/subbrands/memo/mark-mono-black.svg',
  },
  {
    id: 'lockup-zh-toolhub',
    category: 'horizontal',
    locale: 'zh',
    titleZh: '米由工具箱横排',
    titleEn: 'ToolHub Horizontal',
    descZh: '图形 + 米由 工具箱，双阶双色（~560 + Regular 400）',
    descEn: 'Graphic mark + ToolHub in dual-tone v2.1',
    plum: '/brand/kit/logos/lockup-zh-toolhub-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-toolhub-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-toolhub-mono-black.svg',
  },
  {
    id: 'lockup-en-toolhub',
    category: 'horizontal',
    locale: 'en',
    titleZh: '工具箱产品横排',
    titleEn: 'MiYoo ToolHub Horizontal',
    descZh: '无声标 Bold 700 主干 + Regular 400 双阶后缀（0.64H）',
    descEn: 'Graphic mark + MiYoo ToolHub in dual-tone v2.1',
    plum: '/brand/kit/logos/lockup-en-toolhub-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-toolhub-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-toolhub-mono-black.svg',
  },
  {
    id: 'lockup-zh-vertical',
    category: 'vertical',
    locale: 'zh',
    titleZh: '母品牌中轴竖排（米由）',
    titleEn: 'Vertical Master Lockup',
    descZh: '图形居中在上 + 纯母品牌「米由」居中在下（0.25H 净空）',
    descEn: 'Centered mark above pure mother brand (0.25H clearspace)',
    plum: '/brand/kit/logos/lockup-zh-vertical-plum.svg',
    reverse: '/brand/kit/logos/lockup-zh-vertical-reverse.svg',
    mono: '/brand/kit/logos/lockup-zh-vertical-mono-black.svg',
  },
  {
    id: 'lockup-en-vertical',
    category: 'vertical',
    locale: 'en',
    titleZh: '母品牌中轴竖排（MiYoo）',
    titleEn: 'MiYoo Primary Vertical',
    descZh: '图形居中在上 + 无声标 MiYoo，单声标焦点规则首选竖排（0.25H 净空）',
    descEn:
      'Primary stacked mark + plain MiYoo lockup for posters and square displays (0.25H clearspace)',
    plum: '/brand/kit/logos/lockup-en-vertical-plum.svg',
    reverse: '/brand/kit/logos/lockup-en-vertical-reverse.svg',
    mono: '/brand/kit/logos/lockup-en-vertical-mono-black.svg',
  },
  {
    id: 'wordmark-zh-short',
    category: 'wordmark',
    locale: 'zh',
    titleZh: '母品牌独立字标（米由）',
    titleEn: 'Master Wordmark',
    descZh: '母品牌纯文字识别触点、移动端窄顶栏与紧凑印记（最小高度 14px）',
    descEn: 'Master-brand wordmark for mobile bars and badges (min 14px)',
    plum: '/brand/kit/logos/wordmark-zh-short-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-short-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-short-mono-black.svg',
  },
  {
    id: 'wordmark-en-studio',
    category: 'wordmark',
    locale: 'en',
    titleZh: '母品牌视觉主字标（唯一带声标）',
    titleEn: 'MiYoó Studio Wordmark',
    descZh:
      '唯一允许携带 40° 声标的英文文字标，仅限独立存在无图形标时使用（最小高度 15px）',
    descEn:
      'The only English wordmark allowed to carry the 40° acute — standalone use without the graphic mark only (min 15px)',
    plum: '/brand/kit/logos/wordmark-en-studio-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-studio-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-studio-mono-black.svg',
  },
  {
    id: 'wordmark-en-plain',
    category: 'wordmark',
    locale: 'en',
    titleZh: '母品牌无声标字标',
    titleEn: 'MiYoo Plain Wordmark',
    descZh: '适合技术文档与极小尺寸铭牌（最小高度 13px）',
    descEn: 'Plain MiYoo for technical docs and small plates',
    plum: '/brand/kit/logos/wordmark-en-plain-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-plain-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-plain-mono-black.svg',
  },
  {
    id: 'wordmark-zh-system',
    category: 'wordmark',
    locale: 'zh',
    titleZh: '米由设计系统独立字标',
    titleEn: 'Design System Wordmark',
    descZh: '思源黑体 CN 双阶双色独立字标（最小高度 16px）',
    descEn: 'Standalone Design System in Source Han Sans CN v2.1',
    plum: '/brand/kit/logos/wordmark-zh-system-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-system-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-system-mono-black.svg',
  },
  {
    id: 'wordmark-en-system',
    category: 'wordmark',
    locale: 'en',
    titleZh: '设计系统独立字标',
    titleEn: 'MiYoo Design Wordmark',
    descZh: '开源文档与发布页标题（最小高度 15px）',
    descEn: 'MiYoo Design for documentation and release titles',
    plum: '/brand/kit/logos/wordmark-en-system-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-system-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-system-mono-black.svg',
  },
  {
    id: 'wordmark-zh-full',
    category: 'wordmark',
    locale: 'zh',
    titleZh: '米由设计独立字标（画布工作台）',
    titleEn: 'Canvas Wordmark',
    descZh: '画布工作台纯文字识别触点（最小高度 16px）',
    descEn: 'Canvas wordmark for footers, credits, and text-only touchpoints',
    plum: '/brand/kit/logos/wordmark-zh-full-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-full-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-full-mono-black.svg',
  },
  {
    id: 'wordmark-en-canvas',
    category: 'wordmark',
    locale: 'en',
    titleZh: '画布工作台独立字标',
    titleEn: 'MiYoo Canvas Wordmark',
    descZh: 'Bold 700 主干 + Regular 400 双阶后缀（最小高度 15px）',
    descEn: 'MiYoo Canvas standalone wordmark for product headers',
    plum: '/brand/kit/logos/wordmark-en-canvas-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-canvas-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-canvas-mono-black.svg',
  },
  {
    id: 'wordmark-zh-album',
    category: 'wordmark',
    locale: 'zh',
    titleZh: '米由相册独立字标',
    titleEn: 'Album Wordmark',
    descZh: '思源黑体 CN 双阶双色轮廓（最小高度 16px）',
    descEn: 'Standalone Album in Source Han Sans CN v2.1',
    plum: '/brand/kit/logos/wordmark-zh-album-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-album-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-album-mono-black.svg',
  },
  {
    id: 'wordmark-en-album',
    category: 'wordmark',
    locale: 'en',
    titleZh: '相册产品独立字标',
    titleEn: 'MiYoo Album Wordmark',
    descZh: 'Bold 700 主干 + Regular 400 双阶后缀（最小高度 15px）',
    descEn: 'MiYoo Album standalone wordmark in outlined vector paths',
    plum: '/brand/kit/logos/wordmark-en-album-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-album-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-album-mono-black.svg',
  },
  {
    id: 'wordmark-zh-memo',
    category: 'wordmark',
    locale: 'zh',
    titleZh: '米由妙记独立字标',
    titleEn: 'Memo Wordmark',
    descZh: '思源黑体 CN 双阶双色轮廓（最小高度 16px）',
    descEn: 'Standalone Memo in Source Han Sans CN v2.1',
    plum: '/brand/kit/logos/wordmark-zh-memo-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-memo-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-memo-mono-black.svg',
  },
  {
    id: 'wordmark-en-memo',
    category: 'wordmark',
    locale: 'en',
    titleZh: '妙记产品独立字标',
    titleEn: 'MiYoo Memo Wordmark',
    descZh: 'Bold 700 主干 + Regular 400 双阶后缀（最小高度 15px）',
    descEn: 'MiYoo Memo standalone wordmark in outlined vector paths',
    plum: '/brand/kit/logos/wordmark-en-memo-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-memo-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-memo-mono-black.svg',
  },
  {
    id: 'wordmark-zh-toolhub',
    category: 'wordmark',
    locale: 'zh',
    titleZh: '米由工具箱独立字标',
    titleEn: 'ToolHub Wordmark',
    descZh: '思源黑体 CN 双阶双色轮廓，削平「箱」底突脚（最小高度 16px）',
    descEn: 'Standalone ToolHub wordmark in Source Han Sans CN v2.1',
    plum: '/brand/kit/logos/wordmark-zh-toolhub-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-toolhub-reverse.svg',
    mono: '/brand/kit/logos/wordmark-zh-toolhub-mono-black.svg',
  },
  {
    id: 'wordmark-en-toolhub',
    category: 'wordmark',
    locale: 'en',
    titleZh: '工具箱产品独立字标',
    titleEn: 'MiYoo ToolHub Wordmark',
    descZh: '无声标 Bold 700 主干 + Regular 400 双阶后缀（最小高度 15px）',
    descEn: 'MiYoo ToolHub wordmark in dual-tone v2.1',
    plum: '/brand/kit/logos/wordmark-en-toolhub-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-toolhub-reverse.svg',
    mono: '/brand/kit/logos/wordmark-en-toolhub-mono-black.svg',
  },
  {
    id: 'endorsement-zh-studio',
    category: 'endorsement',
    locale: 'zh',
    titleZh: '官方出品背书',
    titleEn: 'Studio Endorsement',
    descZh: '图形 + 米由 · 出品，用于下游产品页脚署名（v2.1 纯矢量）',
    descEn: 'Mark + studio attribution for downstream product footers',
    plum: '/brand/kit/logos/endorsement-zh-studio-plum.svg',
    reverse: '/brand/kit/logos/endorsement-zh-studio-reverse.svg',
    mono: '/brand/kit/logos/endorsement-zh-studio-mono-black.svg',
  },
  {
    id: 'endorsement-zh-powered',
    category: 'endorsement',
    locale: 'zh',
    titleZh: '设计系统驱动背书',
    titleEn: 'Powered by Design System',
    descZh: '图形 + 米由设计系统 · 驱动，双阶双色技术署名（v2.1 纯矢量）',
    descEn: 'Technical endorsement badge for apps built on MiYoo Design',
    plum: '/brand/kit/logos/endorsement-zh-powered-plum.svg',
    reverse: '/brand/kit/logos/endorsement-zh-powered-reverse.svg',
    mono: '/brand/kit/logos/endorsement-zh-powered-mono-black.svg',
  },
  {
    id: 'cobranding-guide-zh',
    category: 'endorsement',
    locale: 'zh',
    titleZh: '外部联名并置比例标尺',
    titleEn: 'Co-branding Spacing Guide',
    descZh: '规定主标、细竖线与合作方标识的 0.5H 安全净空（深浅双底）',
    descEn: 'Clearspace rules between MiYoo and partner marks (0.5H)',
    plum: '/brand/kit/logos/cobranding-lockup-guide-zh-plum.svg',
    reverse: '/brand/kit/logos/cobranding-lockup-guide-zh-reverse.svg',
  },
  {
    id: 'endorsement-en-studio',
    category: 'endorsement',
    locale: 'en',
    titleZh: 'Crafted by MiYoo',
    titleEn: 'Crafted by MiYoo',
    descZh: 'Mark + Crafted by MiYoo, Plus Jakarta Sans v2.1 dual-tone',
    descEn: 'Footer attribution badge for downstream MiYoo products',
    plum: '/brand/kit/logos/endorsement-en-studio-plum.svg',
    reverse: '/brand/kit/logos/endorsement-en-studio-reverse.svg',
    mono: '/brand/kit/logos/endorsement-en-studio-mono-black.svg',
  },
  {
    id: 'endorsement-en-powered',
    category: 'endorsement',
    locale: 'en',
    titleZh: 'Powered by MiYoo Design',
    titleEn: 'Powered by MiYoo Design',
    descZh: 'Mark + Powered by MiYoo Design, Plus Jakarta Sans v2.1 dual-tone',
    descEn: 'Technical endorsement badge for open-source and web apps',
    plum: '/brand/kit/logos/endorsement-en-powered-plum.svg',
    reverse: '/brand/kit/logos/endorsement-en-powered-reverse.svg',
    mono: '/brand/kit/logos/endorsement-en-powered-mono-black.svg',
  },
  {
    id: 'cobranding-guide-en',
    category: 'endorsement',
    locale: 'en',
    titleZh: 'Co-branding Spacing Guide',
    titleEn: 'Co-branding Spacing Guide',
    descZh: 'Clearspace rules between MiYoo and partner marks (0.5H)',
    descEn: 'Clearspace rules between MiYoo and partner marks (0.5H)',
    plum: '/brand/kit/logos/cobranding-lockup-guide-en-plum.svg',
    reverse: '/brand/kit/logos/cobranding-lockup-guide-en-reverse.svg',
  },
];

export const CONTAINER_ASSETS = [
  {
    id: 'app-icon-dark-plum',
    titleZh: '应用图标 · 暗梅',
    titleEn: 'App Icon · Dark Plum',
    svg: '/brand/kit/containers/app-icon-dark-plum.svg',
    png: '/brand/kit/containers/app-icon-dark-plum-512.png',
    shape: 'square' as const,
  },
  {
    id: 'app-icon-lavender',
    titleZh: '应用图标 · 柔雾鸢尾',
    titleEn: 'App Icon · Lavender',
    svg: '/brand/kit/containers/app-icon-lavender.svg',
    png: '/brand/kit/containers/app-icon-lavender-512.png',
    shape: 'square' as const,
  },
  {
    id: 'app-icon-warm-paper',
    titleZh: '应用图标 · 暖宣纸',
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
    locale: 'zh' as BrandAssetLocale,
    src: '/brand/kit/posters/miyoo-social-zh.png',
    filename: 'miyoo-social-zh.png',
    titleZh: '社交分享封面',
    titleEn: 'OpenGraph Preview',
    meta: '1200 × 630 PNG',
    aspect: '1200 / 630',
  },
  {
    id: 'og-en',
    locale: 'en' as BrandAssetLocale,
    src: '/brand/miyoo-social-en.png',
    filename: 'miyoo-social-en.png',
    titleZh: '社交分享封面',
    titleEn: 'OpenGraph Preview',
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
    zh: '收到',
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
    titleZh: '巨幅出血',
    titleEn: 'Oversized Bleed',
    descZh: '纯暖纸底配单枚低透 oó 裁切出血，适合海报与封面底纹',
    descEn:
      'Pure warm paper with oversized cropped oó bleed for posters and covers.',
  },
  {
    id: 'SG-02',
    file: '/brand/supergraphics/supergraphic-02-slash-anchors.svg',
    download: 'miyoo-sg02-acute-anchor.svg',
    titleZh: '单枚声标',
    titleEn: 'Single Acute Anchor',
    descZh: '纯暗梅底配单枚 40° 声标，适合章节页与名片压角焦点',
    descEn:
      'Obsidian plum field with a single 40° acute anchor for dividers and cards.',
  },
  {
    id: 'SG-03',
    file: '/brand/supergraphics/supergraphic-03-viewport-mask.svg',
    download: 'miyoo-sg03-twin-window.svg',
    titleZh: '纯净双视窗',
    titleEn: 'Twin Window Mask',
    descZh: '两个干净圆形视窗，可装入摄影或明暗界面对比',
    descEn:
      'Two clean circular clipPath windows for photography or dual-theme UI.',
  },
] as const;

export interface DownloadIndexItem {
  label: string;
  href: string;
  meta: string;
  locale?: BrandAssetLocale;
}

export interface DownloadIndexGroup {
  id: string;
  titleZh: string;
  titleEn: string;
  items: readonly DownloadIndexItem[];
}

export const DOWNLOAD_INDEX_GROUPS: readonly DownloadIndexGroup[] = [
  {
    id: 'masters',
    titleZh: '图形母版与分层源文件',
    titleEn: 'Graphic Mark Masters',
    items: [
      {
        label: 'miyoo-mark-layered.svg',
        href: '/brand/kit/logos/miyoo-mark-layered.svg',
        meta: '3-layer SVG',
        locale: 'all',
      },
      {
        label: 'miyoo-mark-plum.svg',
        href: '/brand/kit/logos/miyoo-mark-plum.svg',
        meta: '#302833 SVG',
        locale: 'all',
      },
      {
        label: 'miyoo-mark-reverse.svg',
        href: '/brand/kit/logos/miyoo-mark-reverse.svg',
        meta: 'White SVG',
        locale: 'all',
      },
      {
        label: 'miyoo-mark-mono-black.svg',
        href: '/brand/kit/logos/miyoo-mark-mono-black.svg',
        meta: 'Mono SVG',
        locale: 'all',
      },
    ],
  },
  {
    id: 'motion',
    titleZh: '品牌动态识别母带（1080p）',
    titleEn: 'Kinetic Identity Films (1080p)',
    items: [
      {
        label: 'miyoo-brand-loop-zh-light.mp4',
        href: '/brand/motion/miyoo-brand-loop-zh-light.mp4',
        meta: '22.7s Light',
        locale: 'zh',
      },
      {
        label: 'miyoo-brand-loop-zh-dark.mp4',
        href: '/brand/motion/miyoo-brand-loop-zh-dark.mp4',
        meta: '22.7s Dark',
        locale: 'zh',
      },
      {
        label: 'miyoo-brand-loop-en-light.mp4',
        href: '/brand/motion/miyoo-brand-loop-en-light.mp4',
        meta: '22.7s Light',
        locale: 'en',
      },
      {
        label: 'miyoo-brand-loop-en-dark.mp4',
        href: '/brand/motion/miyoo-brand-loop-en-dark.mp4',
        meta: '22.7s Dark',
        locale: 'en',
      },
      {
        label: 'miyoo-home-origin-zh-light.mp4',
        href: '/brand/motion/miyoo-home-origin-zh-light.mp4',
        meta: '12.0s Light',
        locale: 'zh',
      },
      {
        label: 'miyoo-home-origin-zh-dark.mp4',
        href: '/brand/motion/miyoo-home-origin-zh-dark.mp4',
        meta: '12.0s Dark',
        locale: 'zh',
      },
      {
        label: 'miyoo-home-origin-en-light.mp4',
        href: '/brand/motion/miyoo-home-origin-en-light.mp4',
        meta: '12.0s Light',
        locale: 'en',
      },
      {
        label: 'miyoo-home-origin-en-dark.mp4',
        href: '/brand/motion/miyoo-home-origin-en-dark.mp4',
        meta: '12.0s Dark',
        locale: 'en',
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
        locale: 'all',
      },
      {
        label: 'favicon-badge-lavender.svg',
        href: '/brand/kit/containers/favicon-badge-lavender.svg',
        meta: 'Badge SVG',
        locale: 'all',
      },
      {
        label: 'favicon.ico',
        href: '/brand/kit/containers/favicon.ico',
        meta: 'Multi-size ICO',
        locale: 'all',
      },
      {
        label: 'favicon-64.png',
        href: '/brand/kit/containers/favicon-64.png',
        meta: '64px PNG',
        locale: 'all',
      },
      {
        label: 'favicon-32.png',
        href: '/brand/kit/containers/favicon-32.png',
        meta: '32px PNG',
        locale: 'all',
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
        locale: 'all',
      },
      {
        label: 'brand-tokens.json',
        href: '/brand/brand-tokens.json',
        meta: 'JSON Tokens',
        locale: 'all',
      },
      {
        label: 'miyoo-logo-buddy.glb',
        href: '/brand/3d/miyoo-logo-buddy.glb',
        meta: '3D Model GLB',
        locale: 'all',
      },
    ],
  },
  {
    id: 'subbrands',
    titleZh: '子品牌资产包 · 米由妙记 v2.0',
    titleEn: 'Sub-brand Kit · MiYoo Memo v2.0',
    items: [
      {
        label: 'memo-mark-terracotta.svg',
        href: '/brand/kit/logos/subbrands/memo/mark-terracotta.svg',
        meta: '#B95B20 SVG',
        locale: 'all',
      },
      {
        label: 'memo-mark-plum.svg',
        href: '/brand/kit/logos/subbrands/memo/mark-plum.svg',
        meta: '#302833 SVG',
        locale: 'all',
      },
      {
        label: 'memo-mark-reverse.svg',
        href: '/brand/kit/logos/subbrands/memo/mark-reverse.svg',
        meta: 'Reverse SVG',
        locale: 'all',
      },
      {
        label: 'memo-mark-mono-black.svg',
        href: '/brand/kit/logos/subbrands/memo/mark-mono-black.svg',
        meta: 'Mono SVG',
        locale: 'all',
      },
      {
        label: 'memo-lockup-zh.svg',
        href: '/brand/kit/logos/subbrands/memo/lockup-zh.svg',
        meta: 'ZH Light SVG',
        locale: 'zh',
      },
      {
        label: 'memo-lockup-zh-reverse.svg',
        href: '/brand/kit/logos/subbrands/memo/lockup-zh-reverse.svg',
        meta: 'ZH Dark SVG',
        locale: 'zh',
      },
      {
        label: 'memo-lockup-en.svg',
        href: '/brand/kit/logos/subbrands/memo/lockup-en.svg',
        meta: 'EN Light SVG',
        locale: 'en',
      },
      {
        label: 'memo-lockup-en-reverse.svg',
        href: '/brand/kit/logos/subbrands/memo/lockup-en-reverse.svg',
        meta: 'EN Dark SVG',
        locale: 'en',
      },
      {
        label: 'memo-app-icon.svg',
        href: '/brand/kit/logos/subbrands/memo/app-icon.svg',
        meta: 'App Icon SVG',
        locale: 'all',
      },
      {
        label: 'memo-avatar-circle.svg',
        href: '/brand/kit/logos/subbrands/memo/avatar-circle.svg',
        meta: 'Avatar SVG',
        locale: 'all',
      },
    ],
  },
];

/* ============================================================================
 * Structured Typography & Color Ramp Data
 * Single source of truth synced verbatim from:
 * - brand/foundations/brand-tokens.json (v1.1.0)
 * - brand/foundations/brand-tokens.css
 * - brand/logos/TYPOGRAPHY-CONSTRUCTION-SPEC.md (v2.1)
 * ========================================================================== */

export type BrandTypeTrackId = 'display' | 'editorial' | 'body' | 'mono';

export interface BrandTypeTrack {
  id: BrandTypeTrackId;
  token: string;
  nameZh: string;
  shortZh: string;
  nameEn: string;
  roleZh: string;
  roleEn: string;
  primaryFamily: string;
  stack: string;
  defaultSize: number;
  defaultLineHeight: number;
  defaultWeight: number;
  defaultTracking: string;
  glyphZh: string;
  glyphEn: string;
}

export const BRAND_TYPE_TRACKS: readonly BrandTypeTrack[] = [
  {
    id: 'display',
    token: '--miyoo-font-display',
    nameZh: '展示标题轨',
    shortZh: '展示标题',
    nameEn: 'Display',
    roleZh: '页面主标题、规范章节标题与大尺幅展板宣言，强调几何张力与紧缩字距',
    roleEn:
      'Hero headlines, monograph chapters, and large exhibition titles with crisp, tight tracking.',
    primaryFamily: 'Plus Jakarta Sans / PingFang SC',
    stack:
      "'Plus Jakarta Sans', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif",
    defaultSize: 44,
    defaultLineHeight: 1.08,
    defaultWeight: 600,
    defaultTracking: '-0.035em',
    glyphZh: '永序',
    glyphEn: 'Aa',
  },
  {
    id: 'editorial',
    token: '--miyoo-font-editorial',
    nameZh: '编辑衬线轨',
    shortZh: '编辑衬线',
    nameEn: 'Editorial',
    roleZh: '品牌故事引语、专题扉页与长篇论述中的人文强调，带来纸媒书卷温度',
    roleEn:
      'Origin stories, pull quotes, and monograph accents carrying calm editorial warmth.',
    primaryFamily: 'Newsreader / Source Serif 4 / Songti SC',
    stack: "'Newsreader', 'Source Serif 4', 'Songti SC', Georgia, serif",
    defaultSize: 34,
    defaultLineHeight: 1.28,
    defaultWeight: 400,
    defaultTracking: '-0.015em',
    glyphZh: '温润',
    glyphEn: 'Ag',
  },
  {
    id: 'body',
    token: '--miyoo-font-body',
    nameZh: '正文与界面轨',
    shortZh: '正文界面',
    nameEn: 'Body',
    roleZh: '中英文界面正文、规范说明与长读段落，兼顾高清晰度与舒适行高节奏',
    roleEn:
      'UI prose, guidelines copy, and long-form reading tuned for effortless legibility.',
    primaryFamily: 'Plus Jakarta Sans / Inter / PingFang SC',
    stack:
      "'Plus Jakarta Sans', 'Inter', 'PingFang SC', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif",
    defaultSize: 20,
    defaultLineHeight: 1.65,
    defaultWeight: 400,
    defaultTracking: '0em',
    glyphZh: '清晰',
    glyphEn: 'Ab',
  },
  {
    id: 'mono',
    token: '--miyoo-font-mono',
    nameZh: '令牌与代码轨',
    shortZh: '代码令牌',
    nameEn: 'Mono',
    roleZh: '设计令牌名、色值 HEX、比例参数与 MCP JSON 调用示例，默认等宽对齐',
    roleEn:
      'Design tokens, HEX values, optical metrics, and MCP JSON payloads in tabular rhythm.',
    primaryFamily: 'Google Sans Code / JetBrains Mono / SF Mono',
    stack:
      "'Google Sans Code', 'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace",
    defaultSize: 18,
    defaultLineHeight: 1.6,
    defaultWeight: 500,
    defaultTracking: '-0.01em',
    glyphZh: '01',
    glyphEn: '{}',
  },
];

export interface BrandTypeScaleRow {
  role: string;
  roleZh: string;
  trackId: BrandTypeTrackId;
  sizePx: number;
  previewPx: number;
  lineHeight: string;
  weight: number;
  tracking: string;
  sampleZh: string;
  sampleEn: string;
  usageZh: string;
  usageEn: string;
}

export const BRAND_TYPE_SCALE: readonly BrandTypeScaleRow[] = [
  {
    role: 'Display',
    roleZh: '展示大标',
    trackId: 'display',
    sizePx: 56,
    previewPx: 42,
    lineHeight: '1.02',
    weight: 600,
    tracking: '-0.04em',
    sampleZh: '专业而克制的识别',
    sampleEn: 'Rational in marks',
    usageZh: '门户与规范页首屏主标题',
    usageEn: 'Hero masthead & campaign covers',
  },
  {
    role: 'Headline',
    roleZh: '章节主标',
    trackId: 'display',
    sizePx: 32,
    previewPx: 28,
    lineHeight: '1.16',
    weight: 600,
    tracking: '-0.025em',
    sampleZh: '字体与排版构造规范',
    sampleEn: 'Typography & Construction',
    usageZh: '一级章节与展板主标题',
    usageEn: 'Primary chapter headings',
  },
  {
    role: 'Title',
    roleZh: '衬线引题',
    trackId: 'editorial',
    sizePx: 22,
    previewPx: 22,
    lineHeight: '1.35',
    weight: 500,
    tracking: '-0.012em',
    sampleZh: '双层刚性造字，让温润自有骨力',
    sampleEn: 'Built on discipline, shaped for warmth.',
    usageZh: '引语、衬线导语与专题小标题',
    usageEn: 'Editorial pull quotes & lead-ins',
  },
  {
    role: 'Body',
    roleZh: '正文段落',
    trackId: 'body',
    sizePx: 15,
    previewPx: 15,
    lineHeight: '1.68',
    weight: 400,
    tracking: '0em',
    sampleZh:
      '所有对外官方字标均以纯矢量轮廓交付，严禁使用系统字体拼打冒充；产品组合标统一使用无声标主干',
    sampleEn:
      'Every official wordmark ships as outlined SVG paths. Product lockups always use plain MiYoo without the tone mark.',
    usageZh: '规范正文、使用说明与界面文案',
    usageEn: 'Long-form guidelines & UI copy',
  },
  {
    role: 'Label',
    roleZh: '标签控件',
    trackId: 'body',
    sizePx: 12,
    previewPx: 12,
    lineHeight: '1.4',
    weight: 600,
    tracking: '0.02em',
    sampleZh: '光学上提 · 最小字高 16PX',
    sampleEn: 'OPTICAL LIFT · MIN 16PX',
    usageZh: '图注、标签、WCAG 徽章与按钮',
    usageEn: 'Captions, badges, buttons & nav',
  },
  {
    role: 'Code',
    roleZh: '代码令牌',
    trackId: 'mono',
    sizePx: 13,
    previewPx: 13,
    lineHeight: '1.6',
    weight: 500,
    tracking: '-0.01em',
    sampleZh: '--miyoo-iris-primary: #764FD1; /* AA 5.51:1 */',
    sampleEn: '--miyoo-iris-primary: #764FD1; /* AA 5.51:1 */',
    usageZh: '令牌名、参数标尺与 MCP 载荷',
    usageEn: 'CSS tokens, specs & MCP payloads',
  },
];

export interface CjkMetricItem {
  index: string;
  labelZh: string;
  labelEn: string;
  value: string;
  detailZh: string;
  detailEn: string;
}

export const CJK_CONSTRUCTION_METRICS: readonly CjkMetricItem[] = [
  {
    index: '01',
    labelZh: '母品牌字重微提',
    labelEn: 'Mother brand weight',
    value: 'w560',
    detailZh: '思源黑体 CN Medium 500 精确插值 30% 至 Bold 700，锐利直角零圆角',
    detailEn:
      'Source Han Sans CN Medium 500 interpolated 30% toward Bold 700 with razor-sharp native miter corners.',
  },
  {
    index: '02',
    labelZh: '建筑轻修身',
    labelEn: 'Horizontal condense',
    value: '0.95×',
    detailZh: '全系汉字水平微收 5%，匹配 Plus Jakarta Sans 紧凑几何比例',
    detailEn:
      'CJK glyphs condense 5% horizontally to balance geometric Latin letterforms.',
  },
  {
    index: '03',
    labelZh: '光学紧字距',
    labelEn: 'CJK optical tracking',
    value: '-22u',
    detailZh: '千分网格下收紧字距 -22u，消除中文方块字天然松散感',
    detailEn:
      'Tight -22u tracking on the 1000 UPM grid removes excess square-em slack.',
  },
  {
    index: '04',
    labelZh: '削平封闭框突脚',
    labelEn: 'Flattened box feet',
    value: 'flush',
    detailZh: '「由 / 箱 / 目 / 相」封闭框底部多余突脚削平齐底，干净利落',
    detailEn:
      'Twin descending feet on enclosed boxes (由 / 相 / 箱) are removed flush to the horizontal bar.',
  },
  {
    index: '05',
    labelZh: 'Google 双阶后缀',
    labelEn: 'Dual-tone suffix',
    value: 'Regular 400',
    detailZh: '产品后缀降阶 Regular 400，留出 0.24em 清晰呼吸间距',
    detailEn:
      'Product suffixes step down to Regular 400 with a crisp 0.24em breathing gap.',
  },
  {
    index: '06',
    labelZh: '双阶语义色彩',
    labelEn: 'Suffix color tokens',
    value: '#5E5368',
    detailZh:
      '浅色柔灰梅 #5E5368 / 深色 #B8AEBF / 单色纯黑 #000000（纯靠字重落差）',
    detailEn:
      'Light suffix #5E5368, dark #B8AEBF, mono #000000 (separated purely by weight contrast).',
  },
  {
    index: '07',
    labelZh: '英文精密字距',
    labelEn: 'Latin optical kern',
    value: 'oo -24u',
    detailZh:
      'Plus Jakarta Sans Bold 700，在 GPOS 基础上微调 i-Y -12u / Y-o -30u / o-o -24u',
    detailEn:
      'Plus Jakarta Sans Bold 700 with extra deltas over GPOS: i-Y -12u, Y-o -30u, o-o -24u.',
  },
  {
    index: '08',
    labelZh: '40° 光学平行四边形声标',
    labelEn: '40° optical parallelogram acute',
    value: '#764FD1',
    detailZh:
      '仅独立存在（无图形标）的母品牌 MiYoó 以首页光学 oó 为唯一基准（cx + 18.5%W、净空 +6.2%H、高 23.6%H，w:h:dx = 0.088:0.092:0.112，深色 #B091E2 / 单黑 #000000）；凡与图形标同行一律无声标 MiYoo',
    detailEn:
      'Only standalone MiYoó (without the graphic mark) carries the hero OpticalLensCanvas oó acute (cx + 18.5%W, gap +6.2%H, h 23.6%H, w:h:dx = 0.088:0.092:0.112, #764FD1 / #B091E2). All lockups use plain MiYoo.',
  },
];

export const WORDMARK_SPECIMENS_ZH = [
  {
    id: 'wordmark-zh-short',
    labelZh: '米由（母品牌简称）',
    labelEn: 'Short · Mother Brand',
    plum: '/brand/kit/logos/wordmark-zh-short-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-short-reverse.svg',
    meta: '1778 × 954 · w560',
  },
  {
    id: 'wordmark-zh-full',
    labelZh: '米由 设计（画布工作台）',
    labelEn: 'Full · MiYoo Canvas',
    plum: '/brand/kit/logos/wordmark-zh-full-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-full-reverse.svg',
    meta: '3809 × 954 · G1 双阶',
  },
  {
    id: 'wordmark-zh-toolhub',
    labelZh: '米由 工具箱（桌面工具箱）',
    labelEn: 'MiYoo ToolHub · Desktop Toolbox',
    plum: '/brand/kit/logos/wordmark-zh-toolhub-plum.svg',
    reverse: '/brand/kit/logos/wordmark-zh-toolhub-reverse.svg',
    meta: '4717 × 955 · G1 双阶',
  },
] as const;

export const WORDMARK_SPECIMENS_EN = [
  {
    id: 'wordmark-en-studio',
    labelZh: 'MiYoó（母品牌视觉字标）',
    labelEn: 'MiYoó · Mother Brand',
    ruleZh:
      'SG-02 平行四边形声标（86:102:116）· i-Y -12u / Y-o -30u / o-o -24u',
    ruleEn:
      'SG-02 parallelogram acute (86:102:116) · i-Y -12u / Y-o -30u / o-o -24u',
    plum: '/brand/kit/logos/wordmark-en-studio-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-studio-reverse.svg',
    meta: 'Bold 700 · min 15px',
  },
  {
    id: 'wordmark-en-canvas',
    labelZh: 'MiYoo Canvas（画布工作台）',
    labelEn: 'MiYoo Canvas · Workbench',
    ruleZh: '无声标 Bold 700 主干 + Regular 400 双色后缀',
    ruleEn: 'Plain Bold 700 stem + Regular 400 dual-tone suffix',
    plum: '/brand/kit/logos/wordmark-en-canvas-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-canvas-reverse.svg',
    meta: 'G1 · min 15px',
  },
  {
    id: 'wordmark-en-toolhub',
    labelZh: 'MiYoo ToolHub（桌面工具箱）',
    labelEn: 'MiYoo ToolHub · Desktop Toolbox',
    ruleZh: '无声标 Bold 700 主干 + Regular 400 双色后缀',
    ruleEn: 'Plain Bold 700 stem + Regular 400 dual-tone suffix',
    plum: '/brand/kit/logos/wordmark-en-toolhub-plum.svg',
    reverse: '/brand/kit/logos/wordmark-en-toolhub-reverse.svg',
    meta: 'G1 · min 15px',
  },
] as const;

export const BRAND_COLOR_RAMPS = [
  {
    id: 'iris',
    titleZh: '鸢尾紫阶（50–900）',
    titleEn: 'Iris Balanced Ramp (50–900)',
    steps: [
      {step: '50', hex: '#F7F4FD', light: true},
      {step: '100', hex: '#F1ECFC', light: true},
      {step: '200', hex: '#DFD3F7', light: true},
      {step: '300', hex: '#B091E2', light: true},
      {step: '400', hex: '#926EDA', light: false},
      {step: '500', hex: '#764FD1', light: false},
      {step: '600', hex: '#623BB7', light: false},
      {step: '700', hex: '#522E9E', light: false},
      {step: '800', hex: '#3E2178', light: false},
      {step: '900', hex: '#2A1552', light: false},
    ],
  },
  {
    id: 'neutralPlum',
    titleZh: '中性灰梅阶（0–950）',
    titleEn: 'Neutral Plum Ramp (0–950)',
    steps: [
      {step: '0', hex: '#FFFFFF', light: true},
      {step: '50', hex: '#FAF8F5', light: true},
      {step: '100', hex: '#F7F3EE', light: true},
      {step: '200', hex: '#EAE4DC', light: true},
      {step: '300', hex: '#D6CEC5', light: true},
      {step: '400', hex: '#A398A6', light: true},
      {step: '500', hex: '#6E6275', light: false},
      {step: '600', hex: '#55495C', light: false},
      {step: '700', hex: '#3D3342', light: false},
      {step: '800', hex: '#302833', light: false},
      {step: '900', hex: '#221C26', light: false},
      {step: '950', hex: '#17131A', light: false},
    ],
  },
] as const;

export const BRAND_CONTRAST_AUDIT = [
  {
    fg: '#302833',
    bg: '#F7F3EE',
    pairZh: '梅墨黑 / 暖宣纸',
    pairEn: 'Plum Ink / Warm Paper',
    ratio: '12.87:1',
    wcag: 'AAA',
  },
  {
    fg: '#522E9E',
    bg: '#F7F3EE',
    pairZh: '深鸢尾 / 暖宣纸',
    pairEn: 'Iris 700 / Warm Paper',
    ratio: '8.47:1',
    wcag: 'AAA',
  },
  {
    fg: '#FFFFFF',
    bg: '#764FD1',
    pairZh: '纯白 / 鸢尾主紫',
    pairEn: 'White / Iris 500',
    ratio: '5.51:1',
    wcag: 'AA',
  },
  {
    fg: '#302833',
    bg: '#B091E2',
    pairZh: '梅墨黑 / 柔雾鸢尾',
    pairEn: 'Plum Ink / Iris 300',
    ratio: '5.41:1',
    wcag: 'AA',
  },
  {
    fg: '#F7F3EE',
    bg: '#221C26',
    pairZh: '暖宣纸 / 深梅暗底',
    pairEn: 'Warm Paper / Dark Plum',
    ratio: '15.06:1',
    wcag: 'AAA',
  },
  {
    fg: '#DFD3F7',
    bg: '#221C26',
    pairZh: '浅紫灰 / 深梅暗底',
    pairEn: 'Iris 200 / Dark Plum',
    ratio: '11.73:1',
    wcag: 'AAA',
  },
  {
    fg: '#B091E2',
    bg: '#221C26',
    pairZh: '柔雾鸢尾 / 深梅暗底',
    pairEn: 'Iris 300 / Dark Plum',
    ratio: '6.33:1',
    wcag: 'AA',
  },
] as const;
