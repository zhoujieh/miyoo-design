// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Badge} from '@astryxdesign/core/Badge';
import {Table} from '@astryxdesign/core/Table';
import {List, ListItem} from '@astryxdesign/core/List';
import {renderInlineMarkdown} from './inlineMarkdown';
import {useSiteLanguage} from '../../app/providers';

export function ListBlock({
  items,
  listStyle,
}: {
  items: string[];
  listStyle?: string;
}) {
  const {text} = useSiteLanguage();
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
            header: text('Guidance'),
            renderCell: (item: Record<string, unknown>) => (
              <Badge
                label={text(item.guidance as string)}
                variant={(item.isDo as boolean) ? 'success' : 'error'}
              />
            ),
          },
          {
            key: 'text',
            header: text('Practice'),
            renderCell: (item: Record<string, unknown>) =>
              renderInlineMarkdown(item.text as string),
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
        <ListItem key={i} label={renderInlineMarkdown(item)} />
      ))}
    </List>
  );
}
