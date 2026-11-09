// Copyright (c) MiYoo.

import ts from 'typescript';
import path from 'node:path';

/** Explicitly reviewed sources only. Authored/copyable source files stay intact. */
export function builtinSamples(root: string) {
  const target = path.join(
    root,
    'apps/storybook/stories/Typeahead.stories.tsx',
  );
  const helper = path.join(
    root,
    'apps/storybook/.storybook/BuiltinFruitTypeahead.tsx',
  );
  return {
    name: 'miyoo-reviewed-builtin-samples',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (
        id.split('?')[0] ===
        path.join(root, 'apps/storybook/stories/RichTextEditor.playground.tsx')
      ) {
        const tree = ts.createSourceFile(
          id,
          code,
          ts.ScriptTarget.Latest,
          true,
          ts.ScriptKind.TSX,
        );
        const fn = tree.statements.find(
          node =>
            ts.isFunctionDeclaration(node) &&
            node.name?.text === 'RichTextEditorPlayground',
        );
        if (!fn || !ts.isFunctionDeclaration(fn) || !fn.body) {
          throw new Error('Reviewed rich text playground changed');
        }
        const body = fn.body;
        const edits: {start: number; end: number; value: string}[] = [];
        const visit = (node: ts.Node) => {
          if (ts.isIdentifier(node) && node.text === 'DOCUMENTS') {
            edits.push({
              start: node.getStart(tree),
              end: node.end,
              value: 'MiYooBuiltinDocuments',
            });
          }
          ts.forEachChild(node, visit);
        };
        visit(body);
        edits.push({
          start: body.getStart(tree) + 1,
          end: body.getStart(tree) + 1,
          value:
            'const MiYooBuiltinDocuments=MiYooUseBuiltinDocuments(DOCUMENTS);',
        });
        for (const edit of edits.sort((a, b) => b.start - a.start)) {
          code = code.slice(0, edit.start) + edit.value + code.slice(edit.end);
        }
        return {
          code:
            `import {useBuiltinDocuments as MiYooUseBuiltinDocuments} from ${JSON.stringify(path.join(root, 'apps/storybook/.storybook/BuiltinSeed.tsx'))};\n` +
            code,
          map: null,
        };
      }

      if (
        id.split('?')[0] ===
        path.join(root, 'apps/storybook/stories/RichTextEditor.stories.tsx')
      ) {
        const tree = ts.createSourceFile(
          id,
          code,
          ts.ScriptTarget.Latest,
          true,
          ts.ScriptKind.TSX,
        );
        const replacements: {start: number; end: number; value: string}[] = [];
        for (const statement of tree.statements) {
          if (!ts.isVariableStatement(statement)) {
            continue;
          }
          for (const declaration of statement.declarationList.declarations) {
            const name = declaration.name.getText(tree);
            if (
              !declaration.initializer ||
              !ts.isObjectLiteralExpression(declaration.initializer)
            ) {
              continue;
            }
            if (name === 'WithInitialValue') {
              replacements.push({
                start: declaration.initializer.getStart(tree) + 1,
                end: declaration.initializer.getStart(tree) + 1,
                value: 'render: args => <MiYooBuiltinSeedEditor {...args} />,',
              });
            }
            if (
              ![
                'ControlledPersistence',
                'ImperativeRef',
                'MarkdownSerializers',
              ].includes(name)
            ) {
              continue;
            }
            const render = declaration.initializer.properties.find(
              p =>
                ts.isPropertyAssignment(p) && p.name.getText(tree) === 'render',
            );
            if (
              !render ||
              !ts.isPropertyAssignment(render) ||
              !ts.isArrowFunction(render.initializer) ||
              !ts.isBlock(render.initializer.body)
            ) {
              throw new Error('Reviewed editor render changed: ' + name);
            }
            const body = render.initializer.body;
            const original =
              name === 'MarkdownSerializers' ? 'SAMPLE_MARKDOWN' : 'SEED';
            const visit = (node: ts.Node) => {
              if (ts.isIdentifier(node) && node.getText(tree) === original) {
                replacements.push({
                  start: node.getStart(tree),
                  end: node.end,
                  value: 'MiYooBuiltinSeed',
                });
              }
              ts.forEachChild(node, visit);
            };
            visit(body);
            replacements.push({
              start: body.getStart(tree) + 1,
              end: body.getStart(tree) + 1,
              value: `const MiYooBuiltinSeed=MiYooUseBuiltinSeed(${original});`,
            });
          }
        }
        for (const edit of replacements.sort((a, b) => b.start - a.start)) {
          code = code.slice(0, edit.start) + edit.value + code.slice(edit.end);
        }
        const seedHelper = path.join(
          root,
          'apps/storybook/.storybook/BuiltinSeed.tsx',
        );
        return {
          code:
            `import {BuiltinSeedEditor as MiYooBuiltinSeedEditor,useBuiltinSeed as MiYooUseBuiltinSeed} from ${JSON.stringify(seedHelper)};\n` +
            code,
          map: null,
        };
      }
      if (id.split('?')[0] !== target) {
        return;
      }
      const tree = ts.createSourceFile(
        id,
        code,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      );
      const edits: {start: number; end: number}[] = [];
      const approved = new Set([
        'fruitSource',
        'longFruitSource',
        'slowFruitSource',
      ]);
      function visit(node: ts.Node) {
        if (ts.isJsxSelfClosingElement(node) || ts.isJsxElement(node)) {
          const opening = ts.isJsxElement(node) ? node.openingElement : node;
          if (
            opening.tagName.getText(tree) === 'Typeahead' &&
            opening.attributes.properties.some(
              attribute =>
                ts.isJsxAttribute(attribute) &&
                attribute.name.getText(tree) === 'searchSource' &&
                attribute.initializer &&
                ts.isJsxExpression(attribute.initializer) &&
                attribute.initializer.expression &&
                approved.has(attribute.initializer.expression.getText(tree)),
            )
          ) {
            edits.push({
              start: opening.tagName.getStart(tree),
              end: opening.tagName.end,
            });
            if (ts.isJsxElement(node)) {
              edits.push({
                start: node.closingElement.tagName.getStart(tree),
                end: node.closingElement.tagName.end,
              });
            }
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(tree);
      if (!edits.length) {
        throw new Error(
          'Reviewed fruit demo source changed; recheck localization binding.',
        );
      }
      for (const edit of edits.sort((a, b) => b.start - a.start)) {
        code =
          code.slice(0, edit.start) +
          'MiYooBuiltinFruitTypeahead' +
          code.slice(edit.end);
      }
      return {
        code:
          `import {BuiltinFruitTypeahead as MiYooBuiltinFruitTypeahead} from ${JSON.stringify(helper)};\n` +
          code,
        map: null,
      };
    },
  };
}
