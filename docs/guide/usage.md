# Usage

Enable structural and naming rules for BEM component stylesheets using [`overrides`].

This keeps global styles such as `reset.css` outside those checks.
You can enable `no-selectors-in-at-rules` across stylesheets and `no-unused-variables` in Sass files.

## Enabling the rules

In your project root, create or edit [`stylelint.config.js` or `stylelint.config.ts`](https://stylelint.io/user-guide/configure/). \
Register the plugin in `plugins` and enable the rules you want in `rules`.

```ts [stylelint.config.ts]
import type { Config } from 'stylelint';

export default {
  plugins: ['@morev/bem-stylelint-plugin'],
  rules: {
    '@morev/bem/no-selectors-in-at-rules': true,
  },
} satisfies Config;
```

- Enable the general rules in the [`overrides`] array or directly in `rules`.

:::: details Show example

::: code-group

```js [Adding via overrides option]
/** @type {import('stylelint').Config} */
export default {
  plugins: [
    '@morev/bem-stylelint-plugin',
  ],
  rules: {},
  overrides: [ // [!code ++]
    { // [!code ++]
      files: ['**/*.{css,scss}'], // [!code ++]
      rules: { // [!code ++]
        '@morev/bem/no-selectors-in-at-rules': true, // [!code ++]
        '@morev/bem/no-unused-variables': true, // [!code ++]
      }, // [!code ++]
    }, // [!code ++]
  ], // [!code ++]
}

```

```js [Adding directly to rules object]
/** @type {import('stylelint').Config} */
export default {
  plugins: [
    '@morev/bem-stylelint-plugin',
  ],
  rules: { // [!code ++]
    '@morev/bem/no-selectors-in-at-rules': true, // [!code ++]
    '@morev/bem/no-unused-variables': true, // [!code ++]
    // ...another rules of your config // [!code ++]
  }, // [!code ++]
}

```

:::

::::

- Enable component rules under `overrides` and set `files` to the paths containing BEM components.

::: details Show example

```js
/** @type {import('stylelint').Config} */
export default {
  plugins: [
    '@morev/bem-stylelint-plugin',
  ],
  rules: {},
  overrides: [ // [!code ++]
    { // [!code ++]
      files: ['./path/to/components/**/*.{css,scss}'], // [!code ++]
      rules: { // [!code ++]
        '@morev/bem/block-variable': true, // [!code ++]
        '@morev/bem/match-file-name': true, // [!code ++]
        '@morev/bem/no-block-properties': [true, { // [!code ++]
          presets: ['EXTERNAL_GEOMETRY', 'CONTEXT_DEPENDENT'], // [!code ++]
        }], // [!code ++]
        '@morev/bem/no-chained-entities': true, // [!code ++]
        '@morev/bem/no-detached-entities': true, // [!code ++]
        '@morev/bem/no-grouped-entities': true, // [!code ++]
        '@morev/bem/no-misplaced-relational-styles': true, // [!code ++]
        '@morev/bem/no-side-effects': true, // [!code ++]
        '@morev/bem/order': true, // [!code ++]
        '@morev/bem/selector-pattern': true, // [!code ++]
        '@morev/bem/selector-variable-pattern': true, // [!code ++]
      }, // [!code ++]
    }, // [!code ++]
  ], // [!code ++]
}

```

:::


## Typed version of the configuration

The helpers below accept the same BEM rule entries you would write directly in Stylelint's `rules` object.
They give your editor type information for each rule, so you can see which arguments a callback receives
and catch misspelled rule names or values of the wrong type before running Stylelint.

### defineRules

Import `defineRules` for rule name and option autocompletion. \
BEM rules that parse class names can use the default separators or specify their own.

```ts
import { defineRules } from '@morev/bem-stylelint-plugin';

export default {
  plugins: ['@morev/bem-stylelint-plugin'],
  rules: defineRules({
    // Uses the default Two Dashes convention, as in .card--size_large.
    '@morev/bem/selector-pattern': true,

    // Uses the explicit modifier separator below, as in .card_size_large.
    '@morev/bem/no-side-effects': [true, {
      separators: { modifier: '_' },
    }],
  }),
};
```

---

![Example of IDE's autocomplete](/images/define-rules-2.jpg)

This makes it faster and clearer to understand which options are available for configuration,
as well as to quickly jump to the documentation if needed.

---

### createDefineRules

If your project uses a convention other than Two Dashes, repeating `separators` for each BEM rule can get tedious. \
Pass `separators` to `createDefineRules` once to share the convention across those rules.

```ts{7-11}
// 1. Import the factory from the plugin.
import { createDefineRules } from '@morev/bem-stylelint-plugin';
import type { Config } from 'stylelint';

// 2. Set the naming convention once for all BEM rules below.
const defineRules = createDefineRules({
  separators: {
    element: '__',
    modifier: '_',
    modifierValue: '_',
  },
});

export default {
  plugins: [
    '@morev/bem-stylelint-plugin',
  ],
  rules: {},
  overrides: [
    // Some plugin rules are applicable to any style files,
    // even those that are not BEM component styles.
    {
      files: ['**/*.{css,scss}'],
      rules: defineRules({
        '@morev/bem/no-selectors-in-at-rules': [true, {}],
        '@morev/bem/no-unused-variables': [true, {
          ignore: ['b'],
        }],
      }),
    },
    // BEM rules should only be applied to BEM components.
    // so we restrict these rules to specific paths.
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
        '@morev/bem/no-side-effects': [true, {
          ignore: [
            '*swiper*',
          ],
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
