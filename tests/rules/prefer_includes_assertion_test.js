import { assert, suite, test } from '@pmoo/testy';

import rule from '../../lib/rules/prefer-includes-assertion.js';
import { ruleHarness } from '../support/rule_harness.js';

const { lint, fix } = ruleHarness('prefer-includes-assertion', rule);

const messageIds = code => lint(code).map(message => message.messageId);

suite('prefer-includes-assertion rule', () => {
  const validCodes = [
    // already using the dedicated assertions
    'assert.that(list).includes(item)',
    'assert.that(list).doesNotInclude(item)',
    // other assertions over the result of includes are not covered
    'assert.that(list.includes(item)).isEqualTo(true)',
    'assert.that(list.includes(item)).isEqualTo(false)',
    'assert.that(list.includes(item)).isNull()',
    // not a plain `includes(item)` call
    'assert.that(list.includes()).isTrue()',
    'assert.that(list.includes(item, 2)).isTrue()',
    'assert.that(list.includes(...items)).isTrue()',
    'assert.that(list?.includes(item)).isTrue()',
    'assert.that(list[includes](item)).isTrue()',
    'assert.that(list[\'includes\'](item)).isTrue()',
    'assert.that(includes(item)).isTrue()',
    'assert.that(list.indexOf(item)).isTrue()',
    'assert.that(list.has(item)).isTrue()',
    // the boolean is not just the result of includes
    'assert.that(!list.includes(item)).isTrue()',
    'assert.that(list.includes(item) && other).isTrue()',
    'assert.that(list.includes(item) || other).isFalse()',
    'assert.that(list.includes(item), other).isTrue()',
    'assert.that().isTrue()',
    'assert.that(list.includes(item)).isTrue(another)',
    // not a testy assertion
    'expect(list.includes(item)).isTrue()',
    'other.that(list.includes(item)).isTrue()',
    'assert.thing(list.includes(item)).isTrue()',
    'list.includes(item)',
    'list.includes(item).isTrue()',
    'isTrue()',
  ];

  validCodes.forEach(code => {
    test(`does not report \`${code}\``, () => {
      assert.that(lint(code)).isEmpty();
    });
  });

  const subjects = [
    { description: 'array', subject: 'list' },
    { description: 'string literal', subject: '\'hello\'' },
    { description: 'member access', subject: 'object.list' },
    { description: 'method call', subject: 'list.filter(x => x > 2)' },
    { description: 'Set constructed inline', subject: 'new Set(items)' },
  ];

  subjects.forEach(({ description, subject }) => {
    test(`reports ${description} subject with isTrue() suggesting includes()`, () => {
      const [message, ...others] = lint(`assert.that(${subject}.includes(item)).isTrue()`);

      assert.that(others).isEmpty();
      assert.that(message.messageId).isEqualTo('preferIncludesAssertion');
      assert.that(message.message).isEqualTo('Use `includes(item)` instead of `includes(item)` with `isTrue()`.');
    });

    test(`reports ${description} subject with isFalse() suggesting doesNotInclude()`, () => {
      const [message, ...others] = lint(`assert.that(${subject}.includes(item)).isFalse()`);

      assert.that(others).isEmpty();
      assert.that(message.messageId).isEqualTo('preferIncludesAssertion');
      assert.that(message.message).isEqualTo('Use `doesNotInclude(item)` instead of `includes(item)` with `isFalse()`.');
    });

    test(`fixes ${description} subject with isTrue() into includes()`, () => {
      assert
        .that(fix(`assert.that(${subject}.includes(item)).isTrue()`))
        .isEqualTo(`assert.that(${subject}).includes(item)`);
    });

    test(`fixes ${description} subject with isFalse() into doesNotInclude()`, () => {
      assert
        .that(fix(`assert.that(${subject}.includes(item)).isFalse()`))
        .isEqualTo(`assert.that(${subject}).doesNotInclude(item)`);
    });
  });

  test('reports the argument of includes as it was written', () => {
    const [message] = lint('assert.that(list.includes(another.value + 1)).isTrue()');

    assert.that(message.message).isEqualTo('Use `includes(another.value + 1)` instead of `includes(another.value + 1)` with `isTrue()`.');
  });

  test('reports the method name, not the whole statement', () => {
    const [message] = lint('assert.that(list.includes(item))\n  .isFalse();');

    assert.that(message.line).isEqualTo(2);
    assert.that(message.column).isEqualTo(4);
  });

  test('keeps a complex argument untouched when fixing', () => {
    assert
      .that(fix('assert.that(list.includes(another.find(x => x > 2))).isTrue()'))
      .isEqualTo('assert.that(list).includes(another.find(x => x > 2))');
  });

  test('keeps the parentheses needed by the subject when fixing', () => {
    assert
      .that(fix('assert.that((first || second).includes(item)).isTrue()'))
      .isEqualTo('assert.that(first || second).includes(item)');
  });

  test('keeps the parentheses of a sequence argument when fixing', () => {
    assert
      .that(fix('assert.that(list.includes((one, two))).isTrue()'))
      .isEqualTo('assert.that(list).includes((one, two))');
  });

  test('fixes a chain split in several lines', () => {
    assert
      .that(fix('assert.that(list.includes(item))\n  .isFalse();'))
      .isEqualTo('assert.that(list)\n  .doesNotInclude(item);');
  });

  test('fixes a call with a trailing comma', () => {
    assert
      .that(fix('assert.that(list.includes(item,)).isTrue();'))
      .isEqualTo('assert.that(list).includes(item,);');
  });

  test('keeps a comment placed around the argument of includes', () => {
    assert
      .that(fix('assert.that(list.includes(/* wanted */ item)).isTrue();'))
      .isEqualTo('assert.that(list).includes(/* wanted */ item);');
  });

  test('reports and fixes several assertions in the same file', () => {
    const code = 'assert.that(a.includes(1)).isTrue(); assert.that(b.includes(2)).isFalse();';

    assert.that(messageIds(code)).isEqualTo(['preferIncludesAssertion', 'preferIncludesAssertion']);
    assert.that(fix(code)).isEqualTo('assert.that(a).includes(1); assert.that(b).doesNotInclude(2);');
  });

  test('reports but does not fix when the fix would drop a comment after the method name', () => {
    const code = 'assert.that(list.includes(item)).isTrue(/* expected */);';

    assert.that(messageIds(code)).isEqualTo(['preferIncludesAssertion']);
    assert.that(fix(code)).isEqualTo(code);
  });

  test('reports but does not fix when the fix would drop a comment next to the includes call', () => {
    const code = 'assert.that(list /* collection */ .includes(item)).isTrue();';

    assert.that(messageIds(code)).isEqualTo(['preferIncludesAssertion']);
    assert.that(fix(code)).isEqualTo(code);
  });
});
