// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file siteConfig.ts
 *
 * Single source of truth for the docsite's public origin and identity.
 * Consumed by the root layout (metadataBase, OG/Twitter) and the sitemap so
 * absolute URLs stay consistent across metadata and crawler surfaces.
 *
 * Override SITE_URL per environment (e.g. preview deploys) via
 * NEXT_PUBLIC_SITE_URL; the local default does not claim a production domain.
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const SITE_NAME = 'MiYoo Design';
export const SITE_TITLE = '米由设计系统';
export const SITE_DESCRIPTION =
  '米由设计系统以真实产品实践为基础，提供统一的主题、可复用组件、页面模板与开发规范。';
