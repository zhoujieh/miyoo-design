'use client';

import {Heading, Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/Layout';
import {Link} from '@astryxdesign/core/Link';
import {useLocale} from '../../../components/LocaleProvider';
import {getBrandCopy} from '../../../lib/miyooBrand';

/** Legal attribution is intentionally separate from MiYoo brand marketing. */
export default function LegalPage() {
  const {locale} = useLocale();
  const copy = getBrandCopy(locale);
  return (
    <main style={{maxWidth: 760, margin: '0 auto', padding: '64px 24px'}}>
      <VStack gap={5} align="start">
        <Heading level={1} type="display-2">{copy.legalTitle}</Heading>
        <Text type="large">{copy.legalDescription}</Text>
        <Text type="body">{copy.upstreamNotice}</Text>
        <Text type="body">{copy.ownNotice}</Text>
        <Link href="https://github.com/meta/astryx/blob/main/LICENSE" target="_blank" hasUnderline>
          {locale === 'zh-CN' ? 'Astryx MIT 许可证' : 'Astryx MIT License'}
        </Link>
        <Link href="https://github.com/zhoujieh/miyoo-design/blob/main/MIYOO-NOTICE.md" target="_blank" hasUnderline>
          {locale === 'zh-CN' ? '米由内容归属说明' : 'MiYoo attribution notice'}
        </Link>
      </VStack>
    </main>
  );
}
