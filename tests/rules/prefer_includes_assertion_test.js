import { assert, suite, test } from '@pmoo/testy';

import rule from '../../lib/rules/prefer-includes-assertion.js';
import { ruleHarness } from '../support/rule_harness.js';

const { lint, fix } = ruleHarness('prefer-includes-assertion', rule);

const messageIds = code => lint(code).map(message => message.messageId);

suite('prefer-includes-assertion rule', () => {
  const validCodes = [
    // already using the dedicated assertions
    'assert.that(lista).includes(item)',
    'assert.that(lista).doesNotInclude(item)',
    // other assertions over the result of includes are not covered
    'assert.that(lista.includes(item)).isEqualTo(true)',
    'assert.that(lista.includes(item)).isEqualTo(false)',
    'assert.that(lista.includes(item)).isNull()',
    // not a plain `includes(item)` call
    'assert.that(lista.includes()).isTrue()',
    'assert.that(lista.includes(item, 2)).isTrue()',
    'assert.that(lista.includes(...items)).isTrue()',
    'assert.that(lista?.includes(item)).isTrue()',
    'assert.that(lista[includes](item)).isTrue()',
    'assert.that(lista[\'includes\'](item)).isTrue()',
    'assert.that(includes(item)).isTrue()',
    'assert.that(lista.indexOf(item)).isTrue()',
    'assert.that(lista.has(item)).isTrue()',
    // the boolean is not just the result of includes
    'assert.that(!lista.includes(item)).isTrue()',
    'assert.that(lista.includes(item) && other).isTrue()',
    'assert.that(lista.includes(item) || other).isFalse()',
    'assert.that(lista.includes(item), other).isTrue()',
    'assert.that().isTrue()',
    'assert.that(lista.includes(item)).isTrue(otro)',
    // not a testy assertion
    'expect(lista.includes(item)).isTrue()',
    'other.that(lista.includes(item)).isTrue()',
    'assert.thing(lista.includes(item)).isTrue()',
    'lista.includes(item)',
    'lista.includes(item).isTrue()',
    'isTrue()',
  ];

  validCodes.forEach(code => {
    test(`does not report \`${code}\``, () => {
      assert.that(lint(code)).isEmpty();
    });
  });

  const subjects = [
    { description: 'array', subject: 'lista' },
    { description: 'string literal', subject: '\'hola\'' },
    { description: 'member access', subject: 'objeto.lista' },
    { description: 'method call', subject: 'lista.filter(x => x > 2)' },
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
    const [message] = lint('assert.that(lista.includes(otro.valor + 1)).isTrue()');

    assert.that(message.message).isEqualTo('Use `includes(otro.valor + 1)` instead of `includes(otro.valor + 1)` with `isTrue()`.');
  });

  test('reports the method name, not the whole statement', () => {
    const [message] = lint('assert.that(lista.includes(item))\n  .isFalse();');

    assert.that(message.line).isEqualTo(2);
    assert.that(message.column).isEqualTo(4);
  });

  test('keeps a complex argument untouched when fixing', () => {
    assert
      .that(fix('assert.that(lista.includes(otro.buscar(x => x > 2))).isTrue()'))
      .isEqualTo('assert.that(lista).includes(otro.buscar(x => x > 2))');
  });

  test('keeps the parentheses needed by the subject when fixing', () => {
    assert
      .that(fix('assert.that((una || otra).includes(item)).isTrue()'))
      .isEqualTo('assert.that(una || otra).includes(item)');
  });

  test('keeps the parentheses of a sequence argument when fixing', () => {
    assert
      .that(fix('assert.that(lista.includes((uno, dos))).isTrue()'))
      .isEqualTo('assert.that(lista).includes((uno, dos))');
  });

  test('fixes a chain split in several lines', () => {
    assert
      .that(fix('assert.that(lista.includes(item))\n  .isFalse();'))
      .isEqualTo('assert.that(lista)\n  .doesNotInclude(item);');
  });

  test('fixes a call with a trailing comma', () => {
    assert
      .that(fix('assert.that(lista.includes(item,)).isTrue();'))
      .isEqualTo('assert.that(lista).includes(item,);');
  });

  test('keeps a comment placed around the argument of includes', () => {
    assert
      .that(fix('assert.that(lista.includes(/* buscado */ item)).isTrue();'))
      .isEqualTo('assert.that(lista).includes(/* buscado */ item);');
  });

  test('reports and fixes several assertions in the same file', () => {
    const code = 'assert.that(a.includes(1)).isTrue(); assert.that(b.includes(2)).isFalse();';

    assert.that(messageIds(code)).isEqualTo(['preferIncludesAssertion', 'preferIncludesAssertion']);
    assert.that(fix(code)).isEqualTo('assert.that(a).includes(1); assert.that(b).doesNotInclude(2);');
  });

  test('reports but does not fix when the fix would drop a comment after the method name', () => {
    const code = 'assert.that(lista.includes(item)).isTrue(/* esperado */);';

    assert.that(messageIds(code)).isEqualTo(['preferIncludesAssertion']);
    assert.that(fix(code)).isEqualTo(code);
  });

  test('reports but does not fix when the fix would drop a comment next to the includes call', () => {
    const code = 'assert.that(lista /* coleccion */ .includes(item)).isTrue();';

    assert.that(messageIds(code)).isEqualTo(['preferIncludesAssertion']);
    assert.that(fix(code)).isEqualTo(code);
  });
});
