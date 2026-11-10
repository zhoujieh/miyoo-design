// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/** The approved mark follows surrounding text in light and dark themes. */
export function BrandMark() {
  return <span aria-hidden="true" className="miyoo-brand-mark" />;
}

/** The original outlined lockup scales as one mark in each language. */
export function BrandLockup({
  locale,
  large = false,
}: {
  locale: string;
  large?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`miyoo-brand-lockup ${locale === 'zh-CN' ? 'miyoo-brand-lockup-zh' : 'miyoo-brand-lockup-en'}${large ? ' miyoo-brand-lockup-large' : ''}`}
    />
  );
}
