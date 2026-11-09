// Copyright (c) MiYoo.

'use client';

import {Button} from '@astryxdesign/core/Button';
import {Languages} from 'lucide-react';
import {useLocale} from './LocaleContext';

export function LanguageSwitcher({
  onChange,
  compact = false,
}: {
  onChange?: () => void;
  compact?: boolean;
}) {
  const {locale, setLocale, t} = useLocale();
  const isChinese = locale === 'zh-CN';
  const label = compact
    ? isChinese
      ? t('Switch to English')
      : t('Switch to Chinese')
    : isChinese
      ? t('English')
      : '中文';
  return (
    <Button
      label={label}
      tooltip={isChinese ? t('Switch to English') : t('Switch to Chinese')}
      variant="ghost"
      size="md"
      isIconOnly={compact}
      icon={<Languages size={20} />}
      data-language-switcher
      onClick={() => {
        setLocale(isChinese ? 'en' : 'zh-CN');
        onChange?.();
      }}
    />
  );
}
