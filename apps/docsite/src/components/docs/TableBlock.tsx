// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useLocale} from '../LocaleProvider';
import * as stylex from '@stylexjs/stylex';
import {Text} from '@astryxdesign/core/Text';
import {
  Table,
  pixel,
  proportional,
  type TableColumn,
} from '@astryxdesign/core/Table';
import {Card} from '@astryxdesign/core/Card';
import {HStack} from '@astryxdesign/core/Layout';
import {Icon, getIconRegistry} from '@astryxdesign/core/Icon';
import type {IconName} from '@astryxdesign/core/Icon';
import {renderInlineMarkdown} from './inlineMarkdown';

const styles = stylex.create({
  tableCard: {maxWidth: 'var(--docs-table-max-width)'},
  iconNameCell: {minWidth: 0},
  iconNameText: {minWidth: 0},
});

const semanticIconNames = new Set<IconName>(
  Object.keys(getIconRegistry()) as IconName[],
);

// The header is display copy; values in these columns are reference identifiers.
const identifierHeaders = new Set([
  'Name',
  'Field',
  'Property',
  'Prop',
  'Key',
  'Type',
  'Default',
  'Value',
  'Command',
  'Flag',
  'Path',
  'Package',
  'Export',
  'Identifier',
  'Token',
  'CSS variable',
  'CSS property',
  'Signature',
  'Code',
]);

function isIconName(value: string): value is IconName {
  return semanticIconNames.has(value as IconName);
}

function renderCellContent(value: string, header: string) {
  if (header === 'Name' && isIconName(value)) {
    return (
      <HStack gap={2} align="center" xstyle={styles.iconNameCell}>
        <Icon icon={value} size="sm" color="secondary" />
        <Text type="code" maxLines={1} xstyle={styles.iconNameText}>
          {value}
        </Text>
      </HStack>
    );
  }

  return <Text>{renderInlineMarkdown(value)}</Text>;
}

export function TableBlock({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  const {t} = useLocale();
  const data = rows.map((row, i) => {
    const obj: Record<string, unknown> = {_idx: i};
    headers.forEach((h, j) => {
      obj[h] = row[j] ?? '';
    });
    return obj;
  });

  const columns: TableColumn<Record<string, unknown>>[] = headers.map(h => ({
    key: h,
    header: t(h),
    // Every column gets an explicit width so it has a min-width floor. Without
    // one, text-heavy columns squish to near-zero and character-wrap on narrow
    // viewports; with a floor, the table's horizontal scroll wrapper takes over
    // on mobile instead. The `Name` column is a fixed reference column.
    width: h === 'Name' ? pixel(220) : proportional(1),
    renderCell: (item: Record<string, unknown>) => {
      const value = (item[h] as string) ?? '';
      return renderCellContent(identifierHeaders.has(h) ? value : t(value), h);
    },
  }));

  return (
    <Card xstyle={styles.tableCard}>
      <Table
        data={data}
        columns={columns}
        density="spacious"
        dividers="rows"
        hasHover
      />
    </Card>
  );
}
