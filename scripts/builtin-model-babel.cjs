// Copyright (c) MiYoo.

const path = require('node:path');
const builtinBindingSource = require('./builtin-binding-source.cjs');
const manifest = require('../docs/i18n/builtin-model-bindings.json');
const root = path.resolve(__dirname, '..');
const helper = path.join(root, 'apps/docsite/src/components/BuiltinModel.tsx');
module.exports = function ({types: t}) {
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
        const imports = [];
        const dependency = name => {
          const local = program.scope.generateUidIdentifier(name);
          imports.push(t.importSpecifier(local, t.identifier(name)));
          return local;
        };
        let found = 0;
        if (recipe.model) {
          const hook = dependency('useBuiltinModel'),
            builder = program.scope.generateUidIdentifier('seedBuiltinModel');
          program.traverse({
            VariableDeclarator(declaration) {
              const {id, init} = declaration.node;
              if (
                t.isArrayPattern(id) &&
                t.isIdentifier(id.elements[0], {name: recipe.model.binding}) &&
                t.isCallExpression(init) &&
                t.isIdentifier(init.callee, {name: 'useState'}) &&
                t.isIdentifier(init.arguments[0], {
                  name: recipe.model.initializer,
                })
              ) {
                init.callee = hook;
                id.elements.push(builder);
                found++;
              }
              if (
                t.isIdentifier(id, {name: recipe.model.newItem}) &&
                t.isObjectExpression(init)
              ) {
                declaration.node.init = t.callExpression(builder, [init]);
                found++;
              }
            },
          });
          if (found !== 2)
            throw program.buildCodeFrameError('Reviewed editor model changed');
        }
        if (recipe.subject) {
          const hook = dependency('useBuiltinSubjectTranslator'),
            translator = program.scope.generateUidIdentifier(
              'translateBuiltinSubject',
            );
          let scopeFound = false;
          program.traverse({
            FunctionDeclaration(fn) {
              if (!t.isIdentifier(fn.node.id, {name: recipe.subject.function}))
                return;
              scopeFound = true;
              fn.get('body').unshiftContainer(
                'body',
                t.variableDeclaration('const', [
                  t.variableDeclarator(translator, t.callExpression(hook, [])),
                ]),
              );
              fn.traverse({
                CallExpression(call) {
                  if (
                    t.isIdentifier(call.node.callee, {
                      name: recipe.subject.setter,
                    }) &&
                    t.isMemberExpression(call.node.arguments[0]) &&
                    t.isIdentifier(call.node.arguments[0].object, {
                      name: 'draft',
                    }) &&
                    t.isIdentifier(call.node.arguments[0].property, {
                      name: 'subject',
                    })
                  ) {
                    call.node.arguments[0] = t.callExpression(translator, [
                      call.node.arguments[0],
                    ]);
                    found++;
                  }
                },
              });
            },
          });
          if (!scopeFound || found !== 1)
            throw program.buildCodeFrameError('Reviewed reply draft changed');
        }
        if (recipe.values) {
          const factory = dependency('withBuiltinValue');
          const wrapped = new Map();
          const matches = new Set();
          for (const value of recipe.values)
            if (!wrapped.has(value.component))
              wrapped.set(
                value.component,
                program.scope.generateUidIdentifier(
                  'Builtin' + value.component,
                ),
              );
          program.traverse({
            JSXElement(element) {
              const opening = element.node.openingElement;
              if (!t.isJSXIdentifier(opening.name)) return;
              const component = opening.name.name;
              const attribute = opening.attributes.find(
                a =>
                  t.isJSXAttribute(a) &&
                  t.isJSXIdentifier(a.name, {name: 'value'}) &&
                  t.isStringLiteral(a.value),
              );
              if (!attribute) return;
              const match = recipe.values.find(
                value =>
                  value.component === component &&
                  value.original === attribute.value.value,
              );
              if (!match) return;
              matches.add(match);
              opening.name = t.jsxIdentifier(wrapped.get(component).name);
              if (element.node.closingElement)
                element.node.closingElement.name = t.jsxIdentifier(
                  wrapped.get(component).name,
                );
            },
          });
          if (matches.size !== recipe.values.length)
            throw program.buildCodeFrameError(
              'Reviewed literal input value changed: ' + relative,
            );
          for (const [component, local] of wrapped) {
            const labels = recipe.values.filter(v => v.component === component);
            program.pushContainer(
              'body',
              t.variableDeclaration('const', [
                t.variableDeclarator(
                  local,
                  t.callExpression(factory, [
                    t.identifier(component),
                    t.objectExpression(
                      labels.map(label =>
                        t.objectProperty(
                          t.stringLiteral(label.original),
                          t.stringLiteral(label.chinese),
                        ),
                      ),
                    ),
                  ]),
                ),
              ]),
            );
          }
        }
        program.unshiftContainer(
          'body',
          t.importDeclaration(imports, t.stringLiteral(helper)),
        );
      },
    },
  };
};
