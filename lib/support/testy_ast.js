/**
 * @fileoverview AST helpers shared by the rules, to recognize the shape of Testy assertions.
 */

/** Matches `<anything>.<name>` (dot access, not computed) */
export const isNamedMember = (node, name) =>
  node.type === 'MemberExpression' && !node.computed && node.property.type === 'Identifier' && node.property.name === name;

/** Matches `assert.that(<anything>)` */
export const isAssertThatCall = node =>
  node.type === 'CallExpression' &&
  isNamedMember(node.callee, 'that') &&
  node.callee.object.type === 'Identifier' &&
  node.callee.object.name === 'assert';
