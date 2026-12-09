# testy/prefer-is-empty

Prefer `isEmpty()` and `isNotEmpty()` over comparing against an empty value (array, string, `Set` or `Map`) with `isEqualTo` / `isNotEqualTo`.

🔧 This rule is automatically fixable with `eslint --fix`.

## Rationale

`isEmpty()` states the intent directly, and Testy's failure message is clearer than the one produced by an equality comparison against an empty value.

## Recognized values

| Empty value                         | Example                                 |
| ----------------------------------- | --------------------------------------- |
| Array                               | `[]`                                    |
| String                              | `''`, `""` and ``` `` ``` (no interpolations) |
| `Set`                               | `new Set()`                             |
| `Map`                               | `new Map()`                             |

## Examples

**Incorrect** code:

```js
assert.that(results).isEqualTo([]);
assert.that(results).isNotEqualTo([]);
assert.that(name).isEqualTo('');
assert.that(ids).isEqualTo(new Set());
assert.that(index).isNotEqualTo(new Map());
```

**Correct** code:

```js
assert.that(results).isEmpty();
assert.that(results).isNotEmpty();
assert.that(name).isEmpty();
assert.that(ids).isEmpty();
assert.that(index).isNotEmpty();

// Not reported: the collection has content
assert.that(ids).isEqualTo(new Set([1, 2]));

// Not reported: there is a custom equality criteria, so it is not equivalent to isEmpty()
assert.that(results).isEqualTo([], myCriteria);
```

## Notes

- Only the `assert.that(...)` form is recognized.
- If there are comments between the method name and the end of the call, the rule reports but does not apply the autofix, so the comment is not lost.
- `isEmpty()` accepts arrays, strings, `Set` and `Map` interchangeably, while `isEqualTo([])` only passes for empty arrays (and likewise for the others). If the evaluated value is not of the same type as the empty value it is compared against, the test was already failing before; review the change before applying it.
- Only `new Set()` and `new Map()` without arguments are recognized (with or without parentheses). `new Set([])` and `new Map(entries)` are not reported.

## When not to use it

If you prefer the explicit form `isEqualTo([])` (or `isEqualTo('')`, etc.) for consistency with other comparisons in your suite.
