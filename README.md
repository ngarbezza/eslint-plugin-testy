# @ngarbezza/eslint-plugin-testy

ESLint rules for tests written with [Testy](https://github.com/ngarbezza/testy) (`@pmoo/testy`).

## Installation

```bash
npm install --save-dev eslint @ngarbezza/eslint-plugin-testy
```

Requires ESLint 9 or later (flat config) and Node.js `^22.13.0 || >=24`.

## Usage

In your `eslint.config.js`:

```js
import testy from '@ngarbezza/eslint-plugin-testy';

export default [
  // Recommended configuration, to apply to your test files
  {
    files: ['tests/**/*.js'],
    ...testy.configs.recommended,
  },
];
```

Or enabling the rules one by one:

```js
import testy from '@ngarbezza/eslint-plugin-testy';

export default [
  {
    files: ['tests/**/*.js'],
    plugins: { testy },
    rules: {
      'testy/prefer-is-empty': 'error',
      'testy/prefer-includes-assertion': 'error',
    },
  },
];
```

## Rules

🔧 = automatically fixable with `eslint --fix`.
✅ = included in `configs.recommended`.

| Rule                                               | Description                                                          | ✅ | 🔧 |
| -------------------------------------------------- | -------------------------------------------------------------------- | -- | -- |
| [prefer-is-empty](docs/rules/prefer-is-empty.md)   | Prefer `isEmpty()` / `isNotEmpty()` over `isEqualTo([])`, `''`, `new Set()` or `new Map()` | ✅ | 🔧 |
| [prefer-includes-assertion](docs/rules/prefer-includes-assertion.md) | Prefer `includes(x)` / `doesNotInclude(x)` over `assert.that(list.includes(x)).isTrue()` / `.isFalse()` | ✅ | 🔧 |

## Development

```bash
npm install
npm test        # tests with Testy (uses ESLint's Linter to exercise each rule)
npm run lint
```

### Adding a rule

1. Create `lib/rules/<name>.js` and its test in `tests/rules/<name>_test.js` (see `tests/support/rule_harness.js`).
2. Register it in `lib/index.js` (and in `configs.recommended` if it applies).
3. Document it in `docs/rules/<name>.md` and add it to the table above.
4. Add an entry to `CHANGELOG.md`.

### Publishing

```bash
npm version <patch|minor|major>   # updates package.json and creates the tag
git push --follow-tags
```

When a release is created on GitHub, the `publish.yml` workflow leaves the package *staged* on npm
with provenance (`npm stage publish`, requires the `NPM_TOKEN` secret). The version does not become
public until a maintainer approves it with 2FA:

```bash
npm stage list @ngarbezza/eslint-plugin-testy
npm stage approve <stage-id>
```

You can also publish manually with `npm publish`; `prepublishOnly` runs lint and tests first.

## License

MIT
