// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import type {LocalizedText} from '../i18n/LocaleContext';

export interface BrandVideoSlotConfig {
  id: 'home-brand-film' | 'brand-page-film';
  /** Built-in real-time theme & locale reactive Flat Kinetic Geometry SVG scene. */
  kineticScene?: 'home' | 'brand';
  /** Optional custom video override path (e.g. '/brand/motion/miyoo-brand-loop-zh-light.mp4'). */
  src?: string;
  /** Optional WebM source. */
  webmSrc?: string;
  /** Optional custom poster image. */
  poster?: string;
  aspectRatio: '16 / 9' | '21 / 9';
  title: LocalizedText;
  subtitle: LocalizedText;
  statusLabel: LocalizedText;
}

export const BRAND_VIDEO_SLOTS: Record<
  BrandVideoSlotConfig['id'],
  BrandVideoSlotConfig
> = {
  'home-brand-film': {
    id: 'home-brand-film',
    kineticScene: 'home',
    aspectRatio: '16 / 9',
    title: {
      'zh-CN': '米由母品牌起源与横竖排动态识别',
      en: 'MiYoo Origin & Stacked Lockup Motion',
    },
    subtitle: {
      'zh-CN': '从三点母题、+7% 光学微提到「米由」横排向竖排组合的几何转场',
      en: 'From 3-dot motif and +7% optical lift to horizontal-to-vertical MiYoo lockup',
    },
    statusLabel: {
      'zh-CN': '品牌动态识别',
      en: 'Kinetic Identity',
    },
  },
  'brand-page-film': {
    id: 'brand-page-film',
    kineticScene: 'brand',
    aspectRatio: '21 / 9',
    title: {
      'zh-CN': '米由全生态动态识别系统',
      en: 'MiYoo Ecosystem Kinetic Identity',
    },
    subtitle: {
      'zh-CN':
        '母品牌与米由设计系统、米由设计、米由相册、米由妙记、米由工具箱的同源连续演变',
      en: 'Continuous flat kinetic evolution across Design System, Canvas, Album, Memo, and MiYoo ToolHub',
    },
    statusLabel: {
      'zh-CN': '品牌动态识别',
      en: 'Kinetic Identity',
    },
  },
};
