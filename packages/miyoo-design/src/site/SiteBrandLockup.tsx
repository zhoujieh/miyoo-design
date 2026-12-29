// Copyright (c) MiYoo.

import {type MouseEvent} from 'react';

export interface SiteBrandLockupProps {
  /** Active display locale. */
  locale: 'zh' | 'en';
  /** Active surface color mode. */
  mode?: 'light' | 'dark';
  /** Light-mode lockup URLs for zh/en. */
  lightSrc: {zh: string; en: string};
  /** Dark-mode lockup URLs for zh/en. */
  darkSrc: {zh: string; en: string};
  /** Optional rendered height in px. */
  height?: number;
  /** Accessible label for the link/image. */
  ariaLabel?: string;
  /** Optional link href; when omitted renders a static wrapper. */
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

/**
 * Dual-theme / dual-locale brand lockup.
 * Keeps Chinese and English lockups strictly separate per brand spec.
 */
export function SiteBrandLockup({
  locale,
  mode = 'light',
  lightSrc,
  darkSrc,
  height = 24,
  ariaLabel,
  href,
  onClick,
  className,
}: SiteBrandLockupProps) {
  const src = mode === 'dark' ? darkSrc[locale] : lightSrc[locale];
  const resolvedLabel =
    ariaLabel ?? (locale === 'zh' ? '米由首页' : 'MiYoo Home');

  const img = (
    <img
      src={src}
      alt={href ? '' : resolvedLabel}
      aria-hidden={href ? true : undefined}
      height={height}
      draggable={false}
      style={{height, width: 'auto'}}
    />
  );

  if (href) {
    return (
      <a
        href={href}
        aria-label={resolvedLabel}
        onClick={onClick}
        className={`miyoo-site-brand-lockup${className ? ` ${className}` : ''}`}
        data-locale={locale}
        data-mode={mode}>
        {img}
      </a>
    );
  }

  return (
    <span
      className={`miyoo-site-brand-lockup${className ? ` ${className}` : ''}`}
      data-locale={locale}
      data-mode={mode}>
      {img}
    </span>
  );
}
