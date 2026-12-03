[<img src="./.github/images/banner.svg" alt="@morev/bem-stylelint-plugin documentation" width="830" height="465" />][documentation]

[![License: MIT](https://img.shields.io/github/license/morevm/bem-stylelint-plugin?color=%2340bb12)](https://opensource.org/licenses/MIT)
![Stability](https://img.shields.io/github/actions/workflow/status/morevm/bem-stylelint-plugin/build.yaml?branch=master&color=%2340bb12)
[![Coverage](https://codecov.io/github/morevm/bem-stylelint-plugin/branch/master/graph/badge.svg?token=YKSWCZUB83)](https://codecov.io/github/morevm/bem-stylelint-plugin)
![Last commit](https://img.shields.io/github/last-commit/morevm/bem-stylelint-plugin?color=%2340bb12)
![Release version](https://img.shields.io/github/v/release/morevm/bem-stylelint-plugin?color=%2340bb12)
![Release Date](https://img.shields.io/github/release-date/morevm/bem-stylelint-plugin?color=%2340bb12)

# @morev/bem-stylelint-plugin

Stylelint rules for BEM component styles in CSS and SCSS.

- Catch selectors that leak styles into another block.
- Keep external geometry, such as margins, in the parent layout.
- Check BEM class names and require filenames to start with the block name.
- Nest elements and modifiers under their owners, and states and media queries under the selectors they affect.
- Group selectors by BEM entity and customize the order of declarations, states and queries.
- Check Sass selector variables and flag unused variables.

For more details on installation, API and more, go to the **[documentation website][documentation]**.

---

## Common BEM mistakes in a single stylesheet

This example shows what [all 13 rules](#configuration) catch in a single component.

```scss
// 📄 components/tile/tile.scss

// ❌ Start each stylesheet's filename with the name of its BEM block.
// This file defines `.card`, so rename `tile.scss` to `card.scss`.
.card {
  // ❌ Block references should have a consistent name across components.
  // The default is `$b`, short for "block" in BEM.
  $card: #{&};

  // ❌ BEM element references should have predictable names.
  // By default, the `title` element needs a variable named `$title`.
  $heading: #{$card}__title;

  // ❌ This component declares `$gap` but never uses it.
  // Remove the declaration if the card no longer needs it.
  $gap: 16px;

  // ❌ A block must not declare external geometry properties.
  // Set this margin on the parent layout's element.
  margin: 16px;

  @media (width >= 768px) {
    // ❌ Each BEM entity should have a single source of truth for its styles across contexts.
    // Declare `&__image` once and nest the media query inside it.
    &__image {
      width: 50%;
    }
  }

  // ❌ Keep the styles for each BEM entity in one place.
  // This group styles `title`, which also has its own rule below.
  &__title, &__price {
    font-weight: bold;
  }

  &__title {
    // ❌ Do not split a BEM entity's name across Sass nesting levels.
    // Declare `&__title-icon` directly inside `.card`.
    &-icon {
      width: 16px;
    }
  }

  // ❌ State-dependent styles belong to the element they change.
  // Move this color change into `&__title` and keep the link's hover state as its condition.
  &__link:hover &__title {
    color: blue;
  }

  // ❌ Use a consistent order for BEM entities across components.
  // By default, block modifiers come before elements.
  &--compact {
    padding: 8px;
  }

  // ❌ A block's styles should have no side effects on other blocks.
  // Here, `.card` changes the color of `.badge` whenever the badge appears inside the card.
  .badge {
    color: red;
  }
}

// ❌ Use kebab-case for the element name: `sale-price`.
// Declare `&__sale-price` inside its block, `.card`.
.card__salePrice {
  color: red;
}
```

<details>
<summary>✅ See the corrected card styles</summary>

<br />

```scss
// 📄 components/card/card.scss

// ✅ The filename matches the block.
.card {
  // ✅ Use the shared block reference and name the link reference after its element.
  $b: #{&};
  $link: #{$b}__link;

  // ✅ Block modifiers come before elements.
  &--compact {
    padding: 8px;
  }

  // ✅ The image owns its styles at every breakpoint.
  &__image {
    @media (width >= 768px) {
      width: 50%;
    }
  }

  // ✅ The title's base styles and hover override share one declaration.
  &__title {
    font-weight: bold;

    // ✅ Hovering over the link changes the title's color.
    #{$link}:hover & {
      color: blue;
    }
  }

  // ✅ Declare the full element name at one nesting level.
  &__title-icon {
    width: 16px;
  }

  &__price {
    font-weight: bold;
  }

  // ✅ Give the badge the class `card__badge` in the markup so the card styles its own element.
  &__badge {
    color: red;
  }

  // ✅ The element name uses kebab-case and its declaration sits inside the card.
  &__sale-price {
    color: red;
  }
}
```

</details>

## Configuration

Use Stylelint's `overrides` to apply BEM rules to files that each define one block.

**`stylelint.config.mjs`**

```js
export default {
  plugins: ['@morev/bem-stylelint-plugin'],
  rules: {},
  overrides: [
    {
      files: ['components/**/*.{css,scss}'],
      rules: {
        '@morev/bem/match-file-name': true,
        '@morev/bem/no-block-properties': true,
        '@morev/bem/no-detached-entities': true,
        '@morev/bem/no-grouped-entities': true,
        '@morev/bem/no-misplaced-relational-styles': true,
        '@morev/bem/no-selectors-in-at-rules': true,
        '@morev/bem/no-side-effects': true,
        '@morev/bem/order': true,
        '@morev/bem/selector-pattern': true,
      },
    },
    {
      files: ['components/**/*.scss'],
      customSyntax: 'postcss-scss',
      rules: {
        '@morev/bem/block-variable': true,
        '@morev/bem/no-chained-entities': true,
        '@morev/bem/no-unused-variables': true,
        '@morev/bem/selector-variable-pattern': true,
      },
    },
  ],
};
```

[Usage](https://morevm.github.io/bem-stylelint-plugin/guide/usage) ·
[Rule options](https://morevm.github.io/bem-stylelint-plugin/rules/)

## Contributing

If a rule flags valid code or misses a mistake, I'd love to hear about it. I'd also like to know
when you have a BEM convention you can't express with the plugin. A small CSS or SCSS example
and a note about what you expected are especially helpful.

[Open an issue](https://github.com/MorevM/bem-stylelint-plugin/issues/new/choose) ·
[Contribution guidelines](https://github.com/MorevM/bem-stylelint-plugin/blob/master/.github/CONTRIBUTING.md)

**[Documentation website][documentation]**

[documentation]: https://morevm.github.io/bem-stylelint-plugin/
