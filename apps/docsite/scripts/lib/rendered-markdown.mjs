// Copyright (c) MiYoo.

import {createRequire} from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
let parseMarkdownAst;

/** Read only literal data; never evaluate repository code or arbitrary calls. */
export function scanRenderedMarkdown(tree, emit) {
  const definitions = new Map(), ambiguous = new Set();
  const define = (name, value) => {
    if (definitions.has(name)) ambiguous.add(name);
    definitions.set(name, value);
  };
  function collect(node) {
    if (ts.isVariableDeclarationList(node) && (node.flags & ts.NodeFlags.Const)) {
      for (const entry of node.declarations) {
        if (ts.isIdentifier(entry.name)) define(entry.name.text, entry.initializer);
        else if (ts.isArrayBindingPattern(entry.name) && ts.isCallExpression(entry.initializer ?? {}) &&
            entry.initializer.expression.getText(tree) === 'useState') {
          const name = entry.name.elements[0]?.name;
          if (name && ts.isIdentifier(name)) define(name.text, entry.initializer.arguments[0]);
        }
      }
    }
    ts.forEachChild(node, collect);
  }
  collect(tree);
  function read(node, seen = new Set()) {
    if (!node) return;
    if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node) || ts.isSatisfiesExpression(node)) return read(node.expression, seen);
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isIdentifier(node)) {
      if (seen.has(node.text) || ambiguous.has(node.text)) return;
      return read(definitions.get(node.text), new Set([...seen, node.text]));
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const left = read(node.left, seen), right = read(node.right, seen);
      if (left !== undefined && right !== undefined) return left + right;
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const {expression, name} = node.expression;
      if (name.text === 'trim' && !node.arguments.length) return read(expression, seen)?.trim();
      if (name.text === 'join' && ts.isArrayLiteralExpression(expression) && node.arguments.length <= 1) {
        const parts = expression.elements.map(value => read(value, seen));
        const separator = node.arguments.length ? read(node.arguments[0], seen) : ',';
        if (separator !== undefined && parts.every(value => value !== undefined)) return parts.join(separator);
      }
    }
  }
  const sourceIds = new Set();
  const sources = definitions.get('sources');
  if (sources && ts.isObjectLiteralExpression(sources)) for (const property of sources.properties) {
    if (ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) sourceIds.add(property.name.text);
  }
  const parsed = new Set();
  function markdown(node, value) {
    if (value === undefined || parsed.has(value)) return;
    parsed.add(value);
    parseMarkdownAst ??= require('@astryxdesign/core/Markdown/parser').parseMarkdownAst;
    function text(part) {
      if (part.type === 'text') emit(node, part.value, 'Markdown text', 'raw');
      for (const child of part.children ?? []) text(child);
    }
    text(parseMarkdownAst(value, sourceIds));
  }
  let hasMarkdown = false;
  function jsx(node) {
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText(tree);
      const children = node.children.filter(child => !ts.isJsxText(child) || child.text.trim());
      if (tag === 'Markdown') {
        hasMarkdown = true;
        if (children.length === 1) {
          const child = children[0];
          if (ts.isJsxExpression(child)) markdown(node, read(child.expression));
          else if (ts.isJsxText(child)) markdown(node, child.text.replace(/\s+/g, ' ').trim());
        }
      } else if (tag === 'ChatTokenizedText') {
        for (const child of children) {
          const value = ts.isJsxText(child) ? child.text : ts.isJsxExpression(child) ? read(child.expression) : undefined;
          if (value !== undefined) for (const piece of value.split(/(?<![\w.])[@#][A-Za-z_][\w.-]*/)) emit(node, piece, 'tokenized text', 'raw');
        }
      }
    }
    ts.forEachChild(node, jsx);
  }
  jsx(tree);
  // Read-only samples may be selected from an object or appended by a demo button.
  if (hasMarkdown) for (const node of definitions.values()) {
    const value = read(node);
    if (value && /(?:^|\n)#{1,6} /.test(value)) markdown(node, value);
  }
}
