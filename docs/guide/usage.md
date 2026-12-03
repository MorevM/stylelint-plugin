# Usage

Enable structural and naming rules for BEM component stylesheets using [`overrides`]. \
This keeps global styles such as `reset.css` outside those checks.

## Enabling the rules

In your project root, create or edit [`stylelint.config.js` or `stylelint.config.ts`](https://stylelint.io/user-guide/configure/). \
Register the plugin in `plugins` and enable the rules you want in `rules`.

::: code-group

```ts [stylelint.config.ts] stylelint.config.ts
import type { Config } from 'stylelint';

export default {
  plugins: [
    '@morev/bem-stylelint-plugin'  // [!code ++]
  ],
  rules: {},
  overrides: [
    { // [!code ++]
      files: ['components/**/*.css'], // [!code ++]
      rules: { // [!code ++]
        '@morev/bem/match-file-name': true, // [!code ++]
        '@morev/bem/no-block-properties': true, // [!code ++]
        '@morev/bem/no-side-effects': true, // [!code ++]
      }, // [!code ++]
    }, // [!code ++]
  ],
} satisfies Config;
```

:::

```css
/* components/card.css */
.card {
  margin: 16px;              /* ❌ External geometry belongs to the layout. */
  .badge { color: red; }     /* ❌ The badge is a separate block. */
}

.card__badge { color: red; } /* ✅ An element of the card. */
```

::: details Full configuration for CSS and SCSS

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

:::

## Typed version of the configuration

The helpers below accept the same BEM rule entries you would write directly in Stylelint's `rules` object.
They give your editor **type information** for each rule, so you can see which arguments a callback receives
and catch misspelled rule names or values of the wrong type before running Stylelint.

### defineRules

Import `defineRules` for rule name and option autocompletion. \
BEM rules that parse class names can use the default separators or specify their own.

```ts
import { defineRules } from '@morev/bem-stylelint-plugin';

export default {
  plugins: ['@morev/bem-stylelint-plugin'],
  rules: {},
  overrides: [
    {
      files: ['components/**/*.css'],
      rules: defineRules({
        // Uses the default Two Dashes convention, as in .card--size_large.
        '@morev/bem/selector-pattern': true,

        // Uses the explicit modifier separator below, as in .card_size_large.
        '@morev/bem/no-side-effects': [true, {
          separators: { modifier: '_' },
        }],
      }),
    },
  ],
};
```

::: details Preview option completion

![Example of IDE's autocomplete](/images/define-rules-2.jpg)

This makes it faster and clearer to understand which options are available for configuration,
as well as to quickly jump to the documentation if needed.

:::

### createDefineRules

If your project uses a convention other than Two Dashes, repeating `separators` for each BEM rule can get tedious. \
Pass `separators` to `createDefineRules` once to share the convention across those rules.

```ts
// 1. Import the factory from the plugin.
import { createDefineRules } from '@morev/bem-stylelint-plugin';
import type { Config } from 'stylelint';

// 2. Set the naming convention once for all BEM rules below.
const defineRules = createDefineRules({
  separators: {
    element: '__',
    modifier: '--',
    modifierValue: '_',
  },
});

export default {
  plugins: [
    '@morev/bem-stylelint-plugin',
  ],
  rules: {},
  overrides: [
    {
      files: ['./path/to/components/**/*.{css,scss}'],
      rules: defineRules({
        '@morev/bem/block-variable': [true, {}],
        '@morev/bem/match-file-name': [true, {}],
        '@morev/bem/no-block-properties': [true, {
          presets: ['EXTERNAL_GEOMETRY', 'CONTEXT_DEPENDENT'],
          ignoreBlocks: ['*swiper*'],
        }],
        '@morev/bem/no-chained-entities': [true, {}],
        '@morev/bem/no-detached-entities': true,
        '@morev/bem/no-grouped-entities': [true, {}],
        '@morev/bem/no-misplaced-relational-styles': [true, {}],
        '@morev/bem/no-selectors-in-at-rules': [true, {}],
        '@morev/bem/no-side-effects': [true, {
          ignore: [
            '*swiper*',
          ],
        }],
        '@morev/bem/no-unused-variables': [true, {
          ignore: ['b'],
        }],
        '@morev/bem/order': true,
        '@morev/bem/selector-pattern': [true, {}],
        '@morev/bem/selector-variable-pattern': true,
      }),
    },
  ],
} satisfies Config;
```

[`overrides`]: https://stylelint.io/user-guide/configure/#overrides
