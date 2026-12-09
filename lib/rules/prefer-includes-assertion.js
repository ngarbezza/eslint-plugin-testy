/**
 * @fileoverview Prefer `includes()` / `doesNotInclude()` over asserting the boolean result of `collection.includes(item)`.
 */

import { isAssertThatCall, isNamedMember } from '../support/testy_ast.js';

const REPLACEMENTS = {
  isTrue: 'includes',
  isFalse: 'doesNotInclude',
};

/** Matches `<collection>.includes(<item>)` with exactly one argument (a second one would be `fromIndex`) */
const isPlainIncludesCall = node =>
  node.type === 'CallExpression' &&
  isNamedMember(node.callee, 'includes') &&
  node.arguments.length === 1 &&
  node.arguments[0].type !== 'SpreadElement';

const isWithin = (comment, [start, end]) => comment.range[0] >= start && comment.range[1] <= end;

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Prefer `includes()` and `doesNotInclude()` over asserting the result of `collection.includes(item)` with `isTrue` and `isFalse`',
      url: 'https://github.com/ngarbezza/eslint-plugin-testy/blob/main/docs/rules/prefer-includes-assertion.md',
    },
    fixable: 'code',
    schema: [],
    messages: {
      preferIncludesAssertion: 'Use `{{replacement}}({{item}})` instead of `includes({{item}})` with `{{original}}()`.',
    },
  },

  create(context) {
    const { sourceCode } = context;

    return {
      CallExpression(node) {
        const { callee } = node;
        if (callee.type !== 'MemberExpression' || callee.computed || callee.property.type !== 'Identifier') return;

        const original = callee.property.name;
        if (!Object.hasOwn(REPLACEMENTS, original) || node.arguments.length !== 0) return;

        const assertThatCall = callee.object;
        if (!isAssertThatCall(assertThatCall) || assertThatCall.arguments.length !== 1) return;

        const [includesCall] = assertThatCall.arguments;
        if (!isPlainIncludesCall(includesCall)) return;

        const replacement = REPLACEMENTS[original];
        const collection = includesCall.callee.object;
        const [item] = includesCall.arguments;
        const [methodStart] = callee.property.range;

        // The argument list is moved as a whole, so comments (and parentheses) around the item are kept
        const openParen = sourceCode.getTokenAfter(includesCall.callee);
        const closeParen = sourceCode.getLastToken(includesCall);
        const canLocateArguments = openParen.value === '(';
        const argumentsRange = [openParen.range[1], closeParen.range[0]];

        const hasCommentsToDrop =
          sourceCode.getCommentsInside(node).some(comment => comment.range[0] >= methodStart) ||
          sourceCode
            .getCommentsInside(includesCall)
            .some(comment => !isWithin(comment, collection.range) && !isWithin(comment, argumentsRange));

        context.report({
          node: callee.property,
          messageId: 'preferIncludesAssertion',
          data: { original, replacement, item: sourceCode.getText(item) },
          fix: !canLocateArguments || hasCommentsToDrop
            ? null
            : fixer => [
              fixer.replaceText(includesCall, sourceCode.getText(collection)),
              fixer.replaceTextRange(
                [methodStart, node.range[1]],
                `${replacement}(${sourceCode.text.slice(...argumentsRange)})`,
              ),
            ],
        });
      },
    };
  },
};

export default rule;
