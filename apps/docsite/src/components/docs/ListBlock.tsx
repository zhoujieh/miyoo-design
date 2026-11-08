// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useLocale} from '../LocaleProvider';
import {Badge} from '@astryxdesign/core/Badge';
import {Table} from '@astryxdesign/core/Table';
import {List, ListItem} from '@astryxdesign/core/List';
import {renderInlineMarkdown} from './inlineMarkdown';

export function ListBlock({
  items,
  listStyle,
}: {
  items: string[];
  listStyle?: string;
}) {
  const {t} = useLocale();
  if (listStyle === 'do-dont-merged') {
    const data = items.map((item, i) => {
      const isDo = item.startsWith('do:');
      return {
        _idx: i,
        guidance: isDo ? 'Do' : "Don't",
        isDo,
        text: item.replace(/^(do|dont):/, ''),
      };
    });

    return (
      <Table
        data={data as Record<string, unknown>[]}
        columns={[
          {
            key: 'guidance',
            header: t('Guidance'),
            renderCell: (item: Record<string, unknown>) => (
              <Badge
                label={t(item.guidance as string)}
                variant={(item.isDo as boolean) ? 'success' : 'error'}
              />
            ),
          },
          {
            key: 'text',
            header: t('Practice'),
            renderCell: (item: Record<string, unknown>) =>
              renderInlineMarkdown(t(item.text as string)),
          },
        ]}
        density="spacious"
        dividers="rows"
      />
    );
  }

  const resolvedListStyle =
    listStyle === 'ordered'
      ? 'decimal'
      : listStyle === 'unordered'
        ? 'disc'
        : 'none';

  return (
    <List density="compact" listStyle={resolvedListStyle}>
      {items.map((item, i) => (
        <ListItem key={i} label={renderInlineMarkdown(t(item))} />
      ))}
    </List>
  );
}
