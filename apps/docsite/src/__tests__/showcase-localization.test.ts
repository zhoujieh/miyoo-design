// Copyright (c) MiYoo.
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, it, expect} from 'vitest';

const src = join(dirname(fileURLToPath(import.meta.url)), '../components/component-detail');
const read = (name: string) => readFileSync(join(src, name), 'utf8');

describe('documentation-only localized component previews', () => {
  it('uses the Chinese ButtonGroup demo without changing the English CLI example', () => {
    const showcase = read('ShowcasePreview.tsx');
    const chinese = read('ButtonGroupShowcaseZhCN.tsx');
    expect(showcase).toContain("locale === 'zh-CN' && name === 'ButtonGroup'");
    expect(showcase).toContain('const DisplayedComponent = LocalizedComponent ?? Component');
    for (const label of ['复制', '剪切', '粘贴', '保存', '更多保存选项']) {
      expect(chinese).toContain('label="' + label + '"');
    }
    expect(chinese).toContain('<ButtonGroup label="剪贴板操作">');
  });
});
