'use client';

import {Button} from '@astryxdesign/core/Button';
import {Languages} from 'lucide-react';
import {useLocale} from './LocaleProvider';

export function LanguageSwitcher({
  onChange,
  compact = false,
}: {
  onChange?: () => void;
  compact?: boolean;
}) {
  const {locale, setLocale} = useLocale();
  const isChinese = locale === 'zh-CN';
  return (
    <Button
      label={compact ? (isChinese ? '切换到英文' : 'Switch to Chinese') : (isChinese ? 'English' : '中文')}
      tooltip={isChinese ? '切换到英文' : 'Switch to Chinese'}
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
