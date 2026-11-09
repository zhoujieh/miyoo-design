// Copyright (c) MiYoo.

import type * as TS from 'typescript';
import bindings from '../../../generated/previewBuiltinSearchBindings.json';
import {stripCodeExampleCopyrightHeader} from '../../../lib/codeExamples';

export type BuiltinSearchBinding = {
  component: string;
  sources: string[];
  labels: 'fruit' | 'interface' | 'preserve';
  states?: {
    binding: string;
    original: string;
    chinese: string;
    fallback?: boolean;
  }[];
  model?: {binding: string; initializer: string; newItem: string};
  subject?: {function: string; setter: string; argument: string};
  values?: {component: string; original: string; chinese: string}[];
};

/** Exact source identity is required; user edits invalidate this recipe. */
export function builtinSearchBinding(
  source: string,
): BuiltinSearchBinding | undefined {
  const normalized = stripCodeExampleCopyrightHeader(source)
    .replace(/\r\n?/g, '\n')
    .trim();
  return bindings.find(binding => binding.source === normalized) as
    BuiltinSearchBinding | undefined;
}

export function inlineBuiltinSearch(
  ts: typeof TS,
  binding: BuiltinSearchBinding,
): TS.TransformerFactory<TS.SourceFile> {
  return context => file => {
    const visit: TS.Visitor = node => {
      if (binding.model && ts.isVariableDeclaration(node)) {
        const model = binding.model;
        if (
          ts.isArrayBindingPattern(node.name) &&
          node.name.elements[0] &&
          ts.isBindingElement(node.name.elements[0]) &&
          node.name.elements[0].name.getText(file) === model.binding &&
          node.initializer &&
          ts.isCallExpression(node.initializer) &&
          node.initializer.expression.getText(file) === 'useState' &&
          node.initializer.arguments[0]?.getText(file) === model.initializer
        ) {
          const name = ts.factory.updateArrayBindingPattern(node.name, [
            ...node.name.elements,
            ts.factory.createBindingElement(
              undefined,
              undefined,
              '__MiYooSeedBuiltinModel',
            ),
          ]);
          const call = ts.factory.updateCallExpression(
            node.initializer,
            ts.factory.createIdentifier('__MiYooUseBuiltinModel'),
            node.initializer.typeArguments,
            node.initializer.arguments,
          );
          return ts.factory.updateVariableDeclaration(
            node,
            name,
            node.exclamationToken,
            node.type,
            call,
          );
        }
        if (
          ts.isIdentifier(node.name) &&
          node.name.text === model.newItem &&
          node.initializer &&
          ts.isObjectLiteralExpression(node.initializer)
        ) {
          return ts.factory.updateVariableDeclaration(
            node,
            node.name,
            node.exclamationToken,
            node.type,
            ts.factory.createCallExpression(
              ts.factory.createIdentifier('__MiYooSeedBuiltinModel'),
              undefined,
              [node.initializer],
            ),
          );
        }
      }
      if (
        binding.subject &&
        ts.isFunctionDeclaration(node) &&
        node.name?.text === binding.subject.function &&
        node.body
      ) {
        const body = ts.visitEachChild(node.body, visit, context);
        const init = ts.factory.createVariableStatement(
          undefined,
          ts.factory.createVariableDeclarationList(
            [
              ts.factory.createVariableDeclaration(
                '__MiYooTranslateBuiltinSubject',
                undefined,
                undefined,
                ts.factory.createCallExpression(
                  ts.factory.createIdentifier(
                    '__MiYooUseBuiltinSubjectTranslator',
                  ),
                  undefined,
                  [],
                ),
              ),
            ],
            ts.NodeFlags.Const,
          ),
        );
        return ts.factory.updateFunctionDeclaration(
          node,
          node.modifiers,
          node.asteriskToken,
          node.name,
          node.typeParameters,
          node.parameters,
          node.type,
          ts.factory.updateBlock(body, [init, ...body.statements]),
        );
      }
      if (
        binding.subject &&
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === binding.subject.setter &&
        node.arguments[0]?.getText(file) === binding.subject.argument
      ) {
        return ts.factory.updateCallExpression(
          node,
          node.expression,
          node.typeArguments,
          [
            ts.factory.createCallExpression(
              ts.factory.createIdentifier('__MiYooTranslateBuiltinSubject'),
              undefined,
              [node.arguments[0]],
            ),
          ],
        );
      }

      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'useState' &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0])
      ) {
        const parent = node.parent;
        if (
          ts.isVariableDeclaration(parent) &&
          ts.isArrayBindingPattern(parent.name)
        ) {
          const first = parent.name.elements[0];
          const name =
            first && ts.isBindingElement(first) ? first.name : undefined;
          const value = node.arguments[0].text;
          const state = binding.states?.find(
            state =>
              name &&
              ts.isIdentifier(name) &&
              name.text === state.binding &&
              value === state.original,
          );
          if (state) {
            return ts.factory.updateCallExpression(
              node,
              ts.factory.createIdentifier('__MiYooUseBuiltinState'),
              node.typeArguments,
              [
                ...node.arguments,
                ts.factory.createStringLiteral(state.chinese),
              ],
            );
          }
        }
      }
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
        const opening = ts.isJsxElement(node) ? node.openingElement : node;
        const literal = opening.attributes.properties.find(
          attribute =>
            ts.isJsxAttribute(attribute) &&
            ts.isIdentifier(attribute.name) &&
            attribute.name.text === 'value' &&
            attribute.initializer &&
            ts.isStringLiteral(attribute.initializer),
        );
        const valueRecipe = binding.values?.find(
          value =>
            opening.tagName.getText(file) === value.component &&
            literal &&
            ts.isJsxAttribute(literal) &&
            literal.initializer &&
            ts.isStringLiteral(literal.initializer) &&
            literal.initializer.text === value.original,
        );
        const matches =
          ts.isIdentifier(opening.tagName) &&
          opening.tagName.text === binding.component &&
          opening.attributes.properties.some(
            attribute =>
              ts.isJsxAttribute(attribute) &&
              ts.isIdentifier(attribute.name) &&
              attribute.name.text === 'searchSource' &&
              attribute.initializer &&
              ts.isJsxExpression(attribute.initializer) &&
              attribute.initializer.expression &&
              ts.isIdentifier(attribute.initializer.expression) &&
              binding.sources.includes(attribute.initializer.expression.text),
          );
        if (matches || valueRecipe) {
          const name = ts.factory.createIdentifier(
            valueRecipe
              ? '__MiYooBuiltinValue_' + valueRecipe.component
              : '__MiYooBuiltinSearch',
          );
          if (ts.isJsxSelfClosingElement(node)) {
            return ts.factory.updateJsxSelfClosingElement(
              node,
              name,
              node.typeArguments,
              node.attributes,
            );
          }
          return ts.factory.updateJsxElement(
            node,
            ts.factory.updateJsxOpeningElement(
              node.openingElement,
              name,
              node.openingElement.typeArguments,
              node.openingElement.attributes,
            ),
            ts.visitNodes(node.children, visit) as TS.NodeArray<TS.JsxChild>,
            ts.factory.updateJsxClosingElement(node.closingElement, name),
          );
        }
      }
      return ts.visitEachChild(node, visit, context);
    };
    return ts.visitNode(file, visit) as TS.SourceFile;
  };
}
