// Copyright (c) MiYoo.

const path = require('node:path');
const builtinBindingSource = require('./builtin-binding-source.cjs');
const manifest = require('../docs/i18n/builtin-state-bindings.json');
const root = path.resolve(__dirname, '..');
const helper = path.join(
  root,
  'apps/docsite/src/components/useBuiltinState.ts',
);

module.exports = function builtinStateBabel({types: t}) {
  return {
    visitor: {
      Program(program, state) {
        const relative = builtinBindingSource(
          root,
          state.filename,
          state.file.code,
          manifest,
        );
        const recipes = manifest.filter(entry => entry.path === relative);
        if (!recipes.length) return;
        const hook = program.scope.generateUidIdentifier('useBuiltinState');
        const found = new Set();
        program.traverse({
          CallExpression(call) {
            if (
              !t.isIdentifier(call.node.callee, {name: 'useState'}) ||
              !(
                t.isStringLiteral(call.node.arguments[0]) ||
                (t.isLogicalExpression(call.node.arguments[0], {
                  operator: '??',
                }) &&
                  t.isStringLiteral(call.node.arguments[0].right))
              )
            )
              return;
            const parent = call.parentPath.node;
            if (
              !t.isVariableDeclarator(parent) ||
              !t.isArrayPattern(parent.id) ||
              !t.isIdentifier(parent.id.elements[0])
            )
              return;
            const argument = call.node.arguments[0];
            const fallback = t.isLogicalExpression(argument, {operator: '??'});
            const literal = fallback ? argument.right : argument;
            const match = recipes.find(
              recipe =>
                recipe.binding === parent.id.elements[0].name &&
                recipe.original === literal.value &&
                !!recipe.fallback === fallback,
            );
            if (!match) return;
            call.node.callee = hook;
            call.node.arguments.push(t.stringLiteral(match.chinese));
            if (fallback)
              call.node.arguments.push(
                t.logicalExpression(
                  '||',
                  t.binaryExpression(
                    '===',
                    argument.left,
                    t.identifier('undefined'),
                  ),
                  t.binaryExpression(
                    '===',
                    argument.left,
                    t.stringLiteral(match.original),
                  ),
                ),
              );
            found.add(match);
          },
        });
        if (found.size !== recipes.length)
          throw program.buildCodeFrameError(
            'Reviewed initial state changed: ' + relative,
          );
        program.unshiftContainer(
          'body',
          t.importDeclaration(
            [t.importSpecifier(hook, t.identifier('useBuiltinState'))],
            t.stringLiteral(helper),
          ),
        );
      },
    },
  };
};
