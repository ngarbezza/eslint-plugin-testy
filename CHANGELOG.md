# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.0]

### Added

- Rule `testy/prefer-includes-assertion`: turns `assert.that(x.includes(y)).isTrue()` into `assert.that(x).includes(y)` and `assert.that(x.includes(y)).isFalse()` into `assert.that(x).doesNotInclude(y)`, with autofix. Included in `configs.recommended`.

## [0.1.0]

### Added

- Rule `testy/prefer-is-empty`: turns `assert.that(x).isEqualTo([])` into `assert.that(x).isEmpty()` (and `isNotEqualTo([])` into `isNotEmpty()`), with autofix. It also detects empty strings (`''`, `""`, ``` `` ```), `new Set()` and `new Map()`.
- `recommended` configuration (flat config).
