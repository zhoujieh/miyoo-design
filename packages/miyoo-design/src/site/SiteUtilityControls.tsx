// Copyright (c) MiYoo.

import {type MouseEvent, type ReactNode} from 'react';
import {LanguageSwitchIcon, ThemeMorphIcon} from '../icons/Icons.js';

export interface SiteUtilityControlsProps {
  /** Active locale used for default accessible labels. */
  locale?: 'zh' | 'en';
  /** Current theme mode. */
  isDark?: boolean;
  /** Toggle locale handler; omitted hides the language button. */
  onToggleLocale?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Toggle theme handler; omitted hides the theme button. */
  onToggleTheme?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Optional explicit aria-label override for language switch. */
  languageLabel?: string;
  /** Optional explicit aria-label override for theme switch. */
  themeLabel?: string;
  /** Optional extra controls rendered after built-in buttons. */
  extra?: ReactNode;
  className?: string;
}

/**
 * Shared language + theme switch control shell using animated MiYoo icons.
 */
export function SiteUtilityControls({
  locale = 'zh',
  isDark = false,
  onToggleLocale,
  onToggleTheme,
  languageLabel,
  themeLabel,
  extra,
  className,
}: SiteUtilityControlsProps) {
  const isZh = locale === 'zh';
  const resolvedLangLabel =
    languageLabel ?? (isZh ? 'Switch to English' : '切换为中文');
  const resolvedThemeLabel =
    themeLabel ??
    (isZh
      ? isDark
        ? '切换为浅色主题'
        : '切换为深色主题'
      : isDark
        ? 'Switch to light theme'
        : 'Switch to dark theme');

  return (
    <div
      className={`miyoo-site-utility-controls${className ? ` ${className}` : ''}`}>
      {onToggleLocale ? (
        <button
          type="button"
          className="miyoo-site-icon-btn"
          aria-label={resolvedLangLabel}
          title={resolvedLangLabel}
          data-language-switcher=""
          onClick={onToggleLocale}>
          <LanguageSwitchIcon size={16} />
        </button>
      ) : null}

      {onToggleTheme ? (
        <button
          type="button"
          className="miyoo-site-icon-btn"
          aria-label={resolvedThemeLabel}
          title={resolvedThemeLabel}
          data-theme-switcher=""
          onClick={onToggleTheme}>
          <ThemeMorphIcon isDark={isDark} size={16} />
        </button>
      ) : null}

      {extra}
    </div>
  );
}
