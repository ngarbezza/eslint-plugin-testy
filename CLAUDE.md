# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## Language

**Everything in this repository is written in English**, regardless of the language used in the conversation with the maintainer. This applies to:

- Source code: identifiers, comments, JSDoc, rule messages and `meta.docs` text.
- Tests: test names, fixture code (variable names and string literals inside the code under test) and comments.
- Documentation: `README.md`, `CHANGELOG.md`, `docs/rules/*.md` and this file.
- Git: commit messages, branch names, and pull request titles and descriptions.
- GitHub: issue and review comments, and CI workflow comments.

Conversational replies to the maintainer may use their language, but anything that lands in a file, a commit or a PR must be in English. When touching a file that still contains another language, translate it in the same change.

## Commands

```bash
npm test         # run the test suite with Testy (rule tests use ESLint's Linter)
npm run lint     # ESLint check
```

Node `^22.13.0 || >=24` and ESLint 9+ (flat config) are required.

## Architecture

- `lib/index.js` — plugin entry point: registers the rules and the flat `configs.recommended`.
- `lib/rules/<rule-name>.js` — one file per rule, named after the rule (kebab-case).
- `lib/support/testy_ast.js` — AST helpers shared by the rules (`isNamedMember`, `isAssertThatCall`).
- `tests/rules/<rule_name>_test.js` — one test file per rule; `tests/support/rule_harness.js` wraps a rule in an ESLint `Linter` and exposes `lint(code)` and `fix(code)`.
- `docs/rules/<rule-name>.md` — documentation for each rule.

## Adding a rule

1. Create `lib/rules/<rule-name>.js` and its test in `tests/rules/<rule_name>_test.js`.
2. Register it in `lib/index.js` (and in `configs.recommended` if it applies).
3. Document it in `docs/rules/<rule-name>.md` and add it to the table in `README.md`.
4. Add an entry to `CHANGELOG.md`.

## Conventions

- Pure ES modules (`"type": "module"`).
- Fixers must never drop comments: when a fix would lose one, report without fixing.
- Keep a rule's behaviour equivalent after autofix; if a call is not strictly equivalent (extra arguments, optional chaining, etc.), leave it alone.
- Tests are written with Testy (`assert.that(...)`) and are named `*_test.js`.
- Run `npm test` and `npm run lint` before opening a PR.
