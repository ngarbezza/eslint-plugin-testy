import pkg from '../package.json' with { type: 'json' };
import preferIncludesAssertion from './rules/prefer-includes-assertion.js';
import preferIsEmpty from './rules/prefer-is-empty.js';

const plugin = {
  meta: {
    name: pkg.name,
    version: pkg.version,
    namespace: 'testy',
  },
  rules: {
    'prefer-is-empty': preferIsEmpty,
    'prefer-includes-assertion': preferIncludesAssertion,
  },
  configs: {},
};

// Flat config. Usage: `plugins: { testy }` or `testy.configs.recommended`
plugin.configs.recommended = {
  name: 'testy/recommended',
  plugins: { testy: plugin },
  rules: {
    'testy/prefer-is-empty': 'warn',
    'testy/prefer-includes-assertion': 'warn',
  },
};

export default plugin;
