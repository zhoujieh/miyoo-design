// Copyright (c) MiYoo.

import {expect, it} from 'vitest';
import type {
  CallExpression,
  PropertyAccessExpression,
  ArrayLiteralExpression,
  StringLiteral,
} from 'typescript';
import {localizeBuiltinSeed} from '../lib/i18n/builtinSeed';

it('localizes only the reviewed initial sample and preserves arbitrary model data', () => {
  const markdown =
    '# Release notes\n\nSupports **bold**, _italic_, and lists:\n\n- First item\n- Second item\n\n> A blockquote for good measure.';
  expect(localizeBuiltinSeed(markdown, 'zh-CN')).toContain('# 发布说明');
  expect(localizeBuiltinSeed(markdown, 'en')).toBe(markdown);
  for (const value of [
    '# User Home\n\n**Apple**',
    '{"text":"The quick brown fox jumps over the lazy dog."}',
    'invalid JSON',
    '',
  ]) {
    expect(localizeBuiltinSeed(value, 'zh-CN')).toBe(value);
  }
});

it('keeps plugin handles, URLs and fenced code intact in the reviewed ordinary documents', async () => {
  const {readFileSync} = await import('node:fs');
  const {default: ts} = await import('typescript');
  const {default: path} = await import('node:path');
  const file = path.resolve(
    import.meta.dirname,
    '../../../storybook/stories/RichTextEditor.playground.tsx',
  );
  const source = readFileSync(file, 'utf8'),
    tree = ts.createSourceFile(
      file,
      source,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
  for (const name of ['PLUGIN_DOCUMENT', 'INTERACTION_DOCUMENT']) {
    const declaration = tree.statements
      .filter(ts.isVariableStatement)
      .flatMap(statement => [...statement.declarationList.declarations])
      .find(declaration => declaration.name.getText(tree) === name)!;
    const init = declaration.initializer as CallExpression;
    const array = (init.expression as PropertyAccessExpression)
      .expression as ArrayLiteralExpression;
    const original = array.elements
      .map(element => (element as StringLiteral).text)
      .join('\n');
    const localized = localizeBuiltinSeed(original, 'zh-CN');
    expect(localized).not.toBe(original);
    expect(localized).toMatch(/[\u4e00-\u9fff]/);
    expect(localizeBuiltinSeed(original, 'en')).toBe(original);
    const code = original.match(/```[\s\S]*?```/g);
    if (code) {
      expect(localized.match(/```[\s\S]*?```/g)).toEqual(code);
    }
    expect(localized.match(/@\{\w+\}/g)).toEqual(original.match(/@\{\w+\}/g));
  }
});
