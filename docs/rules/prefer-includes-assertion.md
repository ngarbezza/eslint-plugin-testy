# testy/prefer-includes-assertion

Prefer `includes(x)` and `doesNotInclude(x)` over checking the boolean result of `list.includes(x)` with `isTrue()` / `isFalse()`.

🔧 This rule is automatically fixable with `eslint --fix`.

## Rationale

`includes` and `doesNotInclude` state the intent directly, and Testy's failure message shows the collection and the searched item. With `isTrue()` / `isFalse()` the message only says that `true` or `false` was expected, with no context.

## Examples

**Incorrect** code:

```js
assert.that(results.includes(item)).isTrue();
assert.that(results.includes(item)).isFalse();
assert.that(name.includes('ab')).isTrue();
```

**Correct** code:

```js
assert.that(results).includes(item);
assert.that(results).doesNotInclude(item);
assert.that(name).includes('ab');

// Not reported: it is not just the result of includes
assert.that(!results.includes(item)).isTrue();
assert.that(results.includes(item) && otherCondition).isTrue();

// Not reported: the second argument of Array#includes is `fromIndex`, so it is not equivalent
assert.that(results.includes(item, 2)).isTrue();
```

## Notes

- Only the form `assert.that(<collection>.includes(<item>)).isTrue()` / `.isFalse()` is recognized, with exactly one argument in `includes`.
- `list?.includes(x)` is not reported: with optional chaining the result can be `undefined`, so it is not equivalent to `includes(x)` / `doesNotInclude(x)` on `list`.
- Comments inside the parentheses of `includes(...)` are preserved when the fix is applied. If there are comments elsewhere in the call (for example between the collection and `.includes`, or inside `isTrue(...)`), the rule reports but does not apply the autofix, so they are not lost.
- Testy's `includes` and `doesNotInclude` assertions work with arrays, strings, `Set` and `Map`, just like `Array#includes` and `String#includes`.

## When not to use it

If you prefer the explicit boolean form, for example because you want to combine it with other conditions in the same assertion.
