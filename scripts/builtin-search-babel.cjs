// Copyright (c) MiYoo.

const path = require('node:path');
const builtinBindingSource = require('./builtin-binding-source.cjs');
const manifest = require('../docs/i18n/builtin-search-bindings.json');
const root = path.resolve(__dirname, '..');
const helper = path.join(root, 'apps/docsite/src/components/BuiltinSearch.tsx');

/** Build-only bindings: raw example files and copied/exported code are untouched. */
module.exports = function builtinSearchBabel({types: t}) {
  return {
    visitor: {
      Program(program, state) {
        const relative = builtinBindingSource(
          root,
          state.filename,
          state.file.code,
          manifest,
        );
        const recipe = manifest.find(entry => entry.path === relative);
        if (!recipe) return;
        const wrapped =
          program.scope.generateUidIdentifier('MiYooBuiltinSearch');
        const factory =
          program.scope.generateUidIdentifier('withBuiltinSearch');
        let count = 0;
        program.traverse({
          JSXElement(element) {
            const opening = element.node.openingElement;
            if (!t.isJSXIdentifier(opening.name, {name: recipe.component}))
              return;
            if (
              !opening.attributes.some(
                attribute =>
                  t.isJSXAttribute(attribute) &&
                  t.isJSXIdentifier(attribute.name, {name: 'searchSource'}) &&
                  t.isJSXExpressionContainer(attribute.value) &&
                  t.isIdentifier(attribute.value.expression) &&
                  recipe.sources.includes(attribute.value.expression.name),
              )
            )
              return;
            opening.name = t.jsxIdentifier(wrapped.name);
            if (element.node.closingElement)
              element.node.closingElement.name = t.jsxIdentifier(wrapped.name);
            count++;
          },
        });
        if (!count)
          throw program.buildCodeFrameError(
            'Reviewed search source changed: ' + relative,
          );
        program.unshiftContainer(
          'body',
          t.importDeclaration(
            [t.importSpecifier(factory, t.identifier('withBuiltinSearch'))],
            t.stringLiteral(helper),
          ),
        );
        // Imports are hoisted; this stable component is created once per module.
        program.pushContainer(
          'body',
          t.variableDeclaration('const', [
            t.variableDeclarator(
              wrapped,
              t.callExpression(factory, [
                t.identifier(recipe.component),
                t.stringLiteral(recipe.labels),
              ]),
            ),
          ]),
        );
      },
    },
  };
};
