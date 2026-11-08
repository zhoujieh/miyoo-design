// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useLocale} from '../LocaleProvider';
import {Badge} from '@astryxdesign/core/Badge';
import {Card} from '@astryxdesign/core/Card';
import {Table, pixel} from '@astryxdesign/core/Table';
import {MarkdownText} from '../MarkdownText';

interface BestPracticesItem {
  guidance: boolean;
  description: string;
}

export function BestPracticesBlock({items}: {items: BestPracticesItem[]}) {
  const {t} = useLocale();
  const data = items.map(item => ({
    guidance: item.guidance as unknown,
    description: item.description as unknown,
  })) as Record<string, unknown>[];

  return (
    <Card variant="default">
      <Table
        data={data}
        columns={[
          {
            key: 'guidance',
            header: t('Guidance'),
            width: pixel(100),
            renderCell: (item: Record<string, unknown>) => (
              <Badge
                label={t(item.guidance ? 'Do' : "Don't")}
                variant={item.guidance ? 'success' : 'error'}
              />
            ),
          },
          {
            key: 'description',
            header: t('Practices'),
            renderCell: (item: Record<string, unknown>) => (
              <MarkdownText type="body">
                {item.description as string}
              </MarkdownText>
            ),
          },
        ]}
        density="spacious"
        dividers="rows"
      />
    </Card>
  );
}
