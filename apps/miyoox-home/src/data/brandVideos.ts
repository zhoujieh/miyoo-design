// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import type {LocalizedText} from '../i18n/LocaleContext';

export interface BrandVideoSlotConfig {
  id: 'home-brand-film' | 'brand-page-film';
  /** Put a real video path (e.g. '/videos/home-brand.mp4') to auto-render <video>. */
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
    aspectRatio: '16 / 9',
    title: {
      'zh-CN': '米由品牌影片',
      en: 'MiYoo Brand Film',
    },
    subtitle: {
      'zh-CN': '克制、清晰、温润——从图形母版到真实日常产品',
      en: 'Restrained, legible, warm — from master mark geometry to everyday products',
    },
    statusLabel: {
      'zh-CN': '品牌影片筹备中',
      en: 'Brand film in production',
    },
  },
  'brand-page-film': {
    id: 'brand-page-film',
    aspectRatio: '21 / 9',
    title: {
      'zh-CN': '米由品牌识别影片',
      en: 'MiYoo Identity Film',
    },
    subtitle: {
      'zh-CN': '双圆环与 40° 鸢尾声标的光学秩序与动态表达',
      en: 'Optical order and motion expression of the twin rings & 40° Iris acute',
    },
    statusLabel: {
      'zh-CN': '品牌影片筹备中',
      en: 'Brand film in production',
    },
  },
};
