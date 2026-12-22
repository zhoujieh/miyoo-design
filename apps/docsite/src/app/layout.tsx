// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @input Page content and site-wide metadata
 * @output Server-rendered document with root-owned optional reachability
 * @position Docsite root; page shells own the URL-aware info banner
 */

import type {Metadata} from 'next';
import {InternalDocsReachabilityProvider} from '../components/InternalDocsPrompt';
import './globals.css';
import {Providers} from './providers';
// Public origin and identity live in lib/siteConfig so the sitemap and
// metadata stay in sync. metadataBase resolves relative OG/Twitter image
// paths to absolute URLs — social scrapers (Facebook, X, LinkedIn, Slack,
// iMessage) require absolute image URLs or the card image is dropped.
import {
  SITE_URL,
  SITE_NAME,
  SITE_TITLE,
  SITE_DESCRIPTION,
} from '../lib/siteConfig';

// Note: the Astryx theme (src/themes/astryxTheme.ts) is Figtree-first.
// We can't use next/font/google here (it requires SWC, but this app pins
// a custom babel.config.js for StyleX — they're mutually exclusive per
// https://nextjs.org/docs/messages/babel-font-loader-conflict). Figtree
// loads via the shared Google Fonts <link> in <head> below, which is the
// "Good" path from the theming wiki §Font Declarations.

const OG_IMAGE = '/miyoo-social.png';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    // Per-page `title` values render as "<page> · MiYoo Design".
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  other: {
    'miyoo-page-title': 'MiYoo Design',
    'miyoo-page-description':
      'MiYoo Design brings shared themes, reusable components, page templates, and development guidance to real product work.',
    'miyoo-page-title-root': 'true',
    'miyoo-page-title-identifier': 'false',
  },
  icons: {
    icon: [
      {url: '/favicon.ico', sizes: 'any'},
      {url: '/miyoo-mark.svg', type: 'image/svg+xml'},
      {url: '/icon-192.png', sizes: '192x192', type: 'image/png'},
    ],
    apple: [
      {url: '/apple-touch-icon.png?v=2', sizes: '180x180', type: 'image/png'},
    ],
  },
  manifest: '/manifest.webmanifest',
  robots: {index: false, follow: false},
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: '/',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: '米由设计 — 面向真实产品的设计系统',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    // Server-render data-astryx-theme so the Astryx theme's @scope'd tokens (body
    // color, top spacing) apply on the first paint. Deliberately no data-theme:
    // reset.css then keeps `color-scheme: light dark`, so the light-dark()
    // tokens follow the OS preference with no script and no flash (#2713).
    <html lang="zh-CN" data-astryx-theme="astryx">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Playwrite US Trad: no page draws a weight of it below 400, and
            the file for weight 400 is smaller than the file for the range.
            The playground's preview frame adds the range
            (playground/preview/layout.tsx). */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600;700&family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&family=DM+Sans:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Fustat:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Manufacturing+Consent&family=Montserrat:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&family=PT+Serif:wght@400;700&family=Playwrite+US+Trad:wght@400&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Sarina&family=UnifrakturMaguntia&display=swap"
        />
      </head>
      <body>
        <Providers>
          <InternalDocsReachabilityProvider>
            {children}
          </InternalDocsReachabilityProvider>
        </Providers>
      </body>
    </html>
  );
}
