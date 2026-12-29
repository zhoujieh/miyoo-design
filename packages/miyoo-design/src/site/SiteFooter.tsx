// Copyright (c) MiYoo.

import {type ReactNode} from 'react';
import {ExternalArrowIcon} from '../icons/Icons.js';

export interface SiteFooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteFooterColumn {
  heading: string;
  links: SiteFooterLink[];
}

export interface SiteFooterBeian {
  icp?: string;
  icpUrl?: string;
  mps?: string;
  mpsUrl?: string;
  mpsBadgeSrc?: string;
}

export interface SiteFooterProps {
  /** Multi-column footer link matrix. */
  columns?: SiteFooterColumn[];
  /** Copyright notice text. */
  copyright?: string;
  /** Optional China ICP & MPS filing info. */
  beian?: SiteFooterBeian | false;
  /** Optional custom legal slot. */
  extraLegal?: ReactNode;
  className?: string;
}

const DEFAULT_BEIAN: SiteFooterBeian = {
  icp: '湘ICP备2026024787号-2',
  icpUrl: 'https://beian.miit.gov.cn/',
  mps: '湘公网安备43072602000277号',
  mpsUrl: 'https://beian.mps.gov.cn/#/query/webSearch?code=43072602000277',
  mpsBadgeSrc: '/mps-beian.png',
};

/**
 * Unified MiYoo footer matrix with copyright, ICP/MPS filing links,
 * responsive narrow-screen reflow, and iOS `env(safe-area-inset-bottom)` padding.
 */
export function SiteFooter({
  columns = [],
  copyright = '© 2026 米由',
  beian = DEFAULT_BEIAN,
  extraLegal,
  className,
}: SiteFooterProps) {
  return (
    <footer className={`miyoo-site-footer${className ? ` ${className}` : ''}`}>
      {columns.length > 0 ? (
        <div className="miyoo-site-footer-matrix">
          {columns.map(col => (
            <div key={col.heading} className="miyoo-site-footer-col">
              <h3 className="miyoo-site-footer-heading">{col.heading}</h3>
              <ul className="miyoo-site-footer-list">
                {col.links.map(link => (
                  <li key={`${link.href}-${link.label}`}>
                    <a
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      className="miyoo-site-footer-link">
                      <span>{link.label}</span>
                      {link.external ? <ExternalArrowIcon size={12} /> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      <div className="miyoo-site-footer-legal">
        <div className="miyoo-site-footer-legal-inner">
          <span>{copyright}</span>

          {beian ? (
            <div className="miyoo-site-footer-beian">
              {beian.icp ? (
                <a
                  href={beian.icpUrl ?? 'https://beian.miit.gov.cn/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="miyoo-site-footer-link">
                  {beian.icp}
                </a>
              ) : null}

              {beian.mps ? (
                <a
                  href={
                    beian.mpsUrl ??
                    'https://beian.mps.gov.cn/#/query/webSearch?code=43072602000277'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="miyoo-site-footer-link">
                  {beian.mpsBadgeSrc ? (
                    <img
                      src={beian.mpsBadgeSrc}
                      alt="公安备案标识"
                      width={15}
                      height={15}
                      className="miyoo-site-footer-mps-img"
                    />
                  ) : null}
                  <span>{beian.mps}</span>
                </a>
              ) : null}
            </div>
          ) : null}

          {extraLegal}
        </div>
      </div>
    </footer>
  );
}
