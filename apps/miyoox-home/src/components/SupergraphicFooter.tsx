// Copyright (c) Meta Platforms, Inc. and affiliates.

import {ArrowRightIcon, ArrowUpRightIcon} from '@heroicons/react/20/solid';
import {motion, useReducedMotion} from 'motion/react';
import type {WorkId} from '../data/content';
import {useLocale, type LocalizedText} from '../i18n/LocaleContext';
import {useRouter, type PortalRoute} from '../router/RouterContext';

interface ClosingLinkItem {
  label: LocalizedText;
  host: LocalizedText;
  href: string;
  internalRoute?: PortalRoute;
  workId?: WorkId;
  featured?: boolean;
}

const SHARED_PRODUCT_LINKS: ClosingLinkItem[] = [
  {
    label: {
      'zh-CN': '米由设计系统',
      en: 'MiYoo Design System',
    },
    host: {
      'zh-CN': 'design.miyoox.com',
      en: 'design.miyoox.com',
    },
    href: 'https://design.miyoox.com',
    featured: true,
  },
  {
    label: {
      'zh-CN': '米由设计',
      en: 'MiYoo Canvas',
    },
    host: {
      'zh-CN': 'AI 画布 · #works',
      en: 'AI Canvas · #works',
    },
    href: '/#works',
    workId: 'canvas',
  },
  {
    label: {
      'zh-CN': '米由相册',
      en: 'MiYoo Album',
    },
    host: {
      'zh-CN': '多端产品 · #works',
      en: 'Multi-device · #works',
    },
    href: '/#works',
    workId: 'album',
  },
  {
    label: {
      'zh-CN': '米由妙记',
      en: 'MiYoo Memo',
    },
    host: {
      'zh-CN': '微信小程序 · #works',
      en: 'Mini-Program · #works',
    },
    href: '/#works',
    workId: 'memo',
  },
  {
    label: {
      'zh-CN': '米由工具箱',
      en: 'MiYoo ToolHub',
    },
    host: {
      'zh-CN': 'macOS · #works',
      en: 'macOS · #works',
    },
    href: '/#works',
    workId: 'toolhub',
  },
];

const HOME_CLOSING_LINKS: ClosingLinkItem[] = [
  ...SHARED_PRODUCT_LINKS,
  {
    label: {
      'zh-CN': '品牌中心',
      en: 'Brand Hub',
    },
    host: {
      'zh-CN': 'miyoox.com/brand',
      en: 'miyoox.com/brand',
    },
    href: '/brand',
    internalRoute: '/brand',
  },
  {
    label: {
      'zh-CN': 'GitHub 开源仓',
      en: 'GitHub Open Source',
    },
    host: {
      'zh-CN': 'github.com/zhoujieh',
      en: 'github.com/zhoujieh',
    },
    href: 'https://github.com/zhoujieh',
  },
];

const BRAND_CLOSING_LINKS: ClosingLinkItem[] = [
  ...SHARED_PRODUCT_LINKS,
  {
    label: {
      'zh-CN': '米由门户首页',
      en: 'MiYoo Portal Home',
    },
    host: {
      'zh-CN': 'miyoox.com',
      en: 'miyoox.com',
    },
    href: '/',
    internalRoute: '/',
  },
  {
    label: {
      'zh-CN': 'GitHub 开源仓',
      en: 'GitHub Open Source',
    },
    host: {
      'zh-CN': 'github.com/zhoujieh',
      en: 'github.com/zhoujieh',
    },
    href: 'https://github.com/zhoujieh',
  },
];

const REVEAL_TRANSITION = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1] as const,
};

export function SupergraphicFooter() {
  const prefersReduced = useReducedMotion();
  const {route, navigate, navigateToWork} = useRouter();
  const {isZh, pick} = useLocale();
  const closingLinks =
    route === '/brand' ? BRAND_CLOSING_LINKS : HOME_CLOSING_LINKS;

  return (
    <div className="closing-band band-closing">
      <div className="closing-inner">
        <div className="closing-supergraphic-wrap">
          <motion.svg
            className="closing-supergraphic"
            viewBox="0 0 240 200"
            role="img"
            aria-label={isZh ? '米由 oó 超级符号' : 'MiYoo oó supergraphic'}
            initial={prefersReduced ? false : {opacity: 0, y: 18}}
            whileInView={prefersReduced ? undefined : {opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.2}}
            transition={REVEAL_TRANSITION}>
            <path
              fill="currentColor"
              fillOpacity="0.14"
              fillRule="nonzero"
              d="M60.7 190Q45 190 32.1 182.7Q19.1 175.4 11.5 162.8Q4 150.2 4 134Q4 117.8 11.5 105.2Q19.1 92.6 32 85.3Q44.8 78 60.7 78Q76.3 78 89.1 85.3Q102 92.6 109.6 105.2Q117.3 117.8 117.3 134Q117.3 150.2 109.6 162.9Q102 175.6 89.1 182.8Q76.3 190 60.7 190M60.7 166.3Q69.2 166.3 75.9 162.2Q82.6 158.1 86.5 150.8Q90.3 143.5 90.3 134Q90.3 124.7 86.5 117.4Q82.6 110.1 75.9 105.9Q69.2 101.7 60.7 101.7Q51.9 101.7 45.2 105.9Q38.5 110.1 34.6 117.4Q30.8 124.7 30.8 134Q30.8 143.5 34.6 150.8Q38.5 158.1 45.2 162.2Q51.9 166.3 60.7 166.3ZM179.5 190Q163.7 190 150.8 182.7Q137.8 175.4 130.3 162.8Q122.7 150.2 122.7 134Q122.7 117.8 130.3 105.2Q137.8 92.6 150.7 85.3Q163.5 78 179.5 78Q195 78 207.8 85.3Q220.7 92.6 228.4 105.2Q236 117.8 236 134Q236 150.2 228.4 162.9Q220.7 175.6 207.8 182.8Q195 190 179.5 190M179.5 166.3Q187.9 166.3 194.6 162.2Q201.3 158.1 205.2 150.8Q209 143.5 209 134Q209 124.7 205.2 117.4Q201.3 110.1 194.6 105.9Q187.9 101.7 179.5 101.7Q170.6 101.7 163.9 105.9Q157.2 110.1 153.3 117.4Q149.5 124.7 149.5 134Q149.5 143.5 153.3 150.8Q157.2 158.1 163.9 162.2Q170.6 166.3 179.5 166.3Z"
            />
            <path fill="var(--iris)" d="M190 65 L166 65 L198 38 L222 38 Z" />
          </motion.svg>
        </div>

        <motion.div
          className="closing-links-col"
          initial={prefersReduced ? false : {opacity: 0, y: 18}}
          whileInView={prefersReduced ? undefined : {opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.2}}
          transition={REVEAL_TRANSITION}>
          <p className="closing-statement">
            {isZh
              ? '克制、清晰、可验证。所有产品、开源代码与设计规范均可在以下入口直接查阅。'
              : 'Restrained, legible, verifiable. Explore every product, open-source repo, and design standard below.'}
          </p>

          <nav
            className="closing-link-list closing-link-grid"
            aria-label={isZh ? '主要入口' : 'Primary links'}>
            {closingLinks.map(item => {
              const labelText = pick(item.label);
              const isInternal = Boolean(item.internalRoute || item.workId);
              return (
                <a
                  key={`${item.href}-${item.workId ?? item.internalRoute ?? 'ext'}`}
                  href={item.href}
                  target={isInternal ? undefined : '_blank'}
                  rel={isInternal ? undefined : 'noopener noreferrer'}
                  className={`closing-entry-card closing-big-link${item.featured ? ' closing-entry-card-wide' : ''}`}
                  onClick={
                    item.workId
                      ? event => {
                          event.preventDefault();
                          navigateToWork(item.workId!);
                        }
                      : item.internalRoute
                        ? event => {
                            event.preventDefault();
                            navigate(item.internalRoute!);
                          }
                        : undefined
                  }>
                  <span className="closing-link-stack">
                    <span className="closing-link-title">{labelText}</span>
                    <span className="closing-link-host">{pick(item.host)}</span>
                  </span>
                  <span className="closing-link-arrow" aria-hidden="true">
                    {isInternal ? (
                      <ArrowRightIcon width={16} height={16} />
                    ) : (
                      <ArrowUpRightIcon width={16} height={16} />
                    )}
                  </span>
                </a>
              );
            })}
          </nav>
        </motion.div>
      </div>

      <footer className="legal-footer">
        <div className="legal-footer-inner">
          <span>{isZh ? '© 2026 米由' : '© 2026 MiYoo'}</span>

          <div className="legal-beian-group">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="legal-link">
              湘ICP备2026024787号-2
            </a>

            <a
              href="https://beian.mps.gov.cn/#/query/webSearch?code=43072602000277"
              target="_blank"
              rel="noopener noreferrer"
              className="legal-link">
              <img
                src="/mps-beian.png"
                alt="公安备案标识"
                width={15}
                height={15}
                className="mps-badge-img"
              />
              <span>湘公网安备43072602000277号</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
