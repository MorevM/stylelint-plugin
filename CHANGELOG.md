# Changelog

## Unreleased — 1.0 migration

* Install `@morev/bem-stylelint-plugin` in place of `@morev/stylelint-plugin`. Rename `@morev/base/no-selectors-in-at-rules` and `@morev/sass/no-unused-variables` to `@morev/bem/no-selectors-in-at-rules` and `@morev/bem/no-unused-variables`.
* Use `card--theme_dark` for a modifier with a value. The default now reads `card--theme--dark` as one modifier name. To preserve the previous convention, pass `{ separators: { modifierValue: '--' } }` to `createDefineRules`.

## [0.7.0](https://github.com/MorevM/stylelint-plugin/compare/v0.6.1...v0.7.0) (2026-09-15)


### ⚠ BREAKING CHANGES

* **@morev/bem/no-block-properties:** Rename the `CONTEXT` preset to `CONTEXT_DEPENDENT`; update preset references in your configuration. The preset now also disallows `vertical-align`, `justify-self`, and `counter-set`, and no longer disallows `grid` (#63).

### Features

* Add `@morev/bem/selector-variable-pattern` rule ([#79](https://github.com/MorevM/stylelint-plugin/issues/79)) ([15d630d](https://github.com/MorevM/stylelint-plugin/commit/15d630d203c3267f5398b44f15bda8597d990e8f))
* **bem:** Add `@morev/bem/no-detached-entity-extensions` rule ([#83](https://github.com/MorevM/stylelint-plugin/issues/83)) ([1c79e9e](https://github.com/MorevM/stylelint-plugin/commit/1c79e9e314a3dda9b8c4b2724242e9d140d1f5e6))
* **bem:** Add `@morev/bem/no-grouped-entities` rule ([#74](https://github.com/MorevM/stylelint-plugin/issues/74)) ([959c82b](https://github.com/MorevM/stylelint-plugin/commit/959c82bc3d66812f84dd368175ce71020e428253))
* **bem:** Add `@morev/bem/no-misplaced-side-effects` rule ([#68](https://github.com/MorevM/stylelint-plugin/issues/68)) ([c07c659](https://github.com/MorevM/stylelint-plugin/commit/c07c659359b94e94f88bc140c9a2fbf5193b00aa))
* Resolve Sass variables in nested selectors ([#65](https://github.com/MorevM/stylelint-plugin/issues/65)) ([22a884c](https://github.com/MorevM/stylelint-plugin/commit/22a884c7e84beffdd9fd216e4d741cde34012841))


## [0.6.1](https://github.com/MorevM/stylelint-plugin/compare/v0.6.0...v0.6.1) (2026-07-07)


### Bug fixes

* Get rid of `WritableDeep` within `defineRules` ([#57](https://github.com/MorevM/stylelint-plugin/issues/57)) ([6dd66bc](https://github.com/MorevM/stylelint-plugin/commit/6dd66bc853ddf23264922ccd8d1a7ecfe81c8a23))

## [0.6.0](https://github.com/MorevM/stylelint-plugin/compare/v0.5.0...v0.6.0) (2026-07-07)


### Features

* Exact types for `createDefineRules` ([#55](https://github.com/MorevM/stylelint-plugin/issues/55)) ([981b47f](https://github.com/MorevM/stylelint-plugin/commit/981b47f69ebab81ba680b7b0318178e6a94a24c3))


## [0.5.0](https://github.com/MorevM/stylelint-plugin/compare/v0.4.0...v0.5.0) (2026-02-20)


### Features

* Add Stylelint v17 support ([#40](https://github.com/MorevM/stylelint-plugin/issues/40)) ([4551f4c](https://github.com/MorevM/stylelint-plugin/commit/4551f4cc02fb2fb8538c33041ace224c363965ff))

## [0.4.0](https://github.com/MorevM/stylelint-plugin/compare/v0.3.1...v0.4.0) (2025-10-25)

### Features

* Better BEM block definition in all BEM rules ([#22](https://github.com/MorevM/stylelint-plugin/issues/22)) ([6f87d27](https://github.com/MorevM/stylelint-plugin/commit/6f87d27a4135bd612c8acc5ad008ce85ef26a80a))

### CI improvements

* Pin all external actions ([#20](https://github.com/MorevM/stylelint-plugin/issues/20)) ([069b86e](https://github.com/MorevM/stylelint-plugin/commit/069b86e894a4de5d33d6e637a7974ae9b2132b83))

### Chores

* Add `cooldown` setting for Dependabot ([d19526b](https://github.com/MorevM/stylelint-plugin/commit/d19526b7a0e44f8ebadff2cd24f70c3922a4839b))
* Add SECURITY.md ([def396e](https://github.com/MorevM/stylelint-plugin/commit/def396ef2166671dceb2aa13655c66789290c803))

## [0.3.1](https://github.com/MorevM/stylelint-plugin/compare/v0.3.0...v0.3.1) (2025-09-10)

### Bug fixes

* **no-chained-entities:** Prevent error during live input ([#18](https://github.com/MorevM/stylelint-plugin/issues/18)) ([9db4bed](https://github.com/MorevM/stylelint-plugin/commit/9db4bedeea218561029779aa32f4c758978f4425))

### CI improvements

* Add Codecov to `Build` GH action ([b94380e](https://github.com/MorevM/stylelint-plugin/commit/b94380eae7af2dc9e9aa86aade1e75562066d927))
* Add typecheck to "Build" and "Release" actions ([64c7e04](https://github.com/MorevM/stylelint-plugin/commit/64c7e0456a7899d4c8671d2a9f5e2adc4972b57c))
* Add CSpell to pipelines ([#15](https://github.com/MorevM/stylelint-plugin/issues/15)) ([ebb50cc](https://github.com/MorevM/stylelint-plugin/commit/ebb50cc39a5f6a2f61a3cd66e22afa0638e0bea0))

### Chores

* Update "New rule request" issue template ([80ba7f7](https://github.com/MorevM/stylelint-plugin/commit/80ba7f759b4ccc6a1a0467ba8e8e4471f7dbde77))

## [0.3.0](https://github.com/MorevM/stylelint-plugin/compare/v0.2.0...v0.3.0) (2025-08-29)

### Features

* Check declarations within block at-rules ([#11](https://github.com/MorevM/stylelint-plugin/issues/11)) ([4c8c2e0](https://github.com/MorevM/stylelint-plugin/commit/4c8c2e0c00f5737666536fad3827327c0294f20f))
* Support Stylelint per-rule secondary options in all rules ([#12](https://github.com/MorevM/stylelint-plugin/issues/12)) ([d081137](https://github.com/MorevM/stylelint-plugin/commit/d0811371510a5eedeef37a73235b5dd31982fb65))

### Bug fixes

* **block-variable:** Replace with `&` instead of variable at root level if unambiguous ([#10](https://github.com/MorevM/stylelint-plugin/issues/10)) ([f6d1e9e](https://github.com/MorevM/stylelint-plugin/commit/f6d1e9ed20bb3adc19f1f375a05c9a63e605d1d5))

## [0.2.0](https://github.com/MorevM/stylelint-plugin/compare/v0.1.2...v0.2.0) (2025-08-27)

### Features

* **no-selector-pattern:** Allow element and modifier values to start with a digit ([#7](https://github.com/MorevM/stylelint-plugin/issues/7)) ([8894ede](https://github.com/MorevM/stylelint-plugin/commit/8894edefc836fe7e487f6d353a83912a8673e5d4))

## [0.1.2](https://github.com/MorevM/stylelint-plugin/compare/v0.1.1...v0.1.2) (2025-08-27)

### Bug fixes

* Do not mark root variables as unused when `checkRoot` is `true` ([#6](https://github.com/MorevM/stylelint-plugin/pull/6)) ([b6a37df](https://github.com/MorevM/stylelint-plugin/commit/b6a37dfce309975276575c39034f4a6f94be2029))

## [0.1.1](https://github.com/MorevM/stylelint-plugin/compare/v0.1.0...v0.1.1) (2025-08-25)

No code changes compared to the previous version, environment setup.

## 0.1.0 (2025-08-25)

It's time :)

## 0.0.0 (2025-08-25)
