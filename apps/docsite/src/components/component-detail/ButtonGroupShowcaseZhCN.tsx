// Copyright (c) MiYoo.
//
// A documentation-only localized showcase. The original CLI template and
// source-code examples remain untouched for consumers to copy.
'use client';

import {ButtonGroup} from '@astryxdesign/core/ButtonGroup';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Stack} from '@astryxdesign/core/Layout';
import {Icon} from '@astryxdesign/core/Icon';
import {
  ClipboardDocumentIcon,
  ScissorsIcon,
  ClipboardIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';

export function ButtonGroupShowcaseZhCN() {
  return (
    <Stack direction="horizontal" gap={6} vAlign="center">
      <ButtonGroup label="剪贴板操作">
        <Button label="复制" icon={<Icon icon={ClipboardDocumentIcon} />} />
        <Button label="剪切" icon={<Icon icon={ScissorsIcon} />} />
        <Button label="粘贴" icon={<Icon icon={ClipboardIcon} />} />
      </ButtonGroup>
      <ButtonGroup label="保存选项">
        <Button label="保存" variant="primary" />
        <IconButton
          label="更多保存选项"
          variant="primary"
          icon={<Icon icon={ChevronDownIcon} />}
        />
      </ButtonGroup>
    </Stack>
  );
}
