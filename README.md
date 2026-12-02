<img src="./.github/images/banner.svg" alt="Promotional image of @morev/bem-stylelint-plugin package" width="830" height="465" />

[![License: MIT](https://img.shields.io/github/license/morevm/bem-stylelint-plugin?color=%2340bb12)](https://opensource.org/licenses/MIT)
![Stability](https://img.shields.io/github/actions/workflow/status/morevm/bem-stylelint-plugin/build.yaml?branch=master&color=%2340bb12)
[![Coverage](https://codecov.io/github/morevm/bem-stylelint-plugin/branch/master/graph/badge.svg?token=YKSWCZUB83)](https://codecov.io/github/morevm/bem-stylelint-plugin)
![Last commit](https://img.shields.io/github/last-commit/morevm/bem-stylelint-plugin?color=%2340bb12)
![Release version](https://img.shields.io/github/v/release/morevm/bem-stylelint-plugin?color=%2340bb12)
![Release Date](https://img.shields.io/github/release-date/morevm/bem-stylelint-plugin?color=%2340bb12)

# @morev/bem-stylelint-plugin

Stylelint rules for BEM component styles in CSS and SCSS.
Check class names, catch styles that affect another block, and keep elements and modifiers nested under their owners.

For example, `@morev/bem/no-side-effects` reports `.card { .badge { color: red; } }`
because the card styles another block.
The default naming convention recognizes `card__title--theme_dark` as the `title` element with theme `dark`.
Enable these checks for your component files with Stylelint overrides.

Requires Stylelint 16.7.0+ on a compatible Node.js version (minimum 20.0.0). [Installation](https://morevm.github.io/bem-stylelint-plugin/guide/installation) · [Rules](https://morevm.github.io/bem-stylelint-plugin/rules/)
