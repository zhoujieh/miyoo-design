/** Supported site languages. A first visit is always Simplified Chinese. */
export const DEFAULT_LOCALE = 'zh-CN' as const;
export const LOCALE_STORAGE_KEY = 'miyoo-docsite-locale';
export type SiteLocale = 'zh-CN' | 'en';

export function resolveLocale(value: unknown): SiteLocale {
  return value === 'en' ? 'en' : DEFAULT_LOCALE;
}

export type MessageValues = Readonly<Record<string, string | number>>;

export function formatMessage(message: string, values?: MessageValues): string {
  if (!values) return message;
  return message.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder,
  );
}
