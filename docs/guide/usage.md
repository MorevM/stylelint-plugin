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

Use `createDefineRules` in either configuration file for rule name and option autocompletion.

---

![Example of IDE's autocomplete](/images/define-rules-2.jpg)

---

This makes it faster and clearer to understand which options are available for configuration,
as well as to quickly jump to the documentation if needed.

In addition, many BEM rules accept a `separators` object, which, obviously, will be the same across all rules.
With this function, you can avoid duplicating this option in each of those rules.

### Example configuration with comments

```ts
// 1. Import the factory from the plugin.
import { createDefineRules } from '@morev/bem-stylelint-plugin';
import type { Config } from 'stylelint';

// 2. Create a function, optionally providing global options,
//    so you don't need to duplicate them across BEM rules that require them.
const defineRules = createDefineRules({
  separators: {
    element: '__',
    modifier: '--',
    modifierValue: '--',
  },
});

// 3. Use this function to define rules and get
//    IDE autocompletion and property hints built-in.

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
