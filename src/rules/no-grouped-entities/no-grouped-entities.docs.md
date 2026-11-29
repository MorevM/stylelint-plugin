# @morev/bem/no-grouped-entities

Prevents BEM entities from having both grouped and separate declarations.

::: code-group

```scss [❌ Grouped and separate declarations]
.block {
  &__title, // [!code error]
  &__table-heading {
    font-weight: 700;
  }

  &__title { // [!code highlight]
    font-size: 16px;
  }
}
```

```scss [✅ Independent entity declarations]
.block {
  &__title {
    font-size: 16px;
    font-weight: 700;
  }

  &__table-heading {
    font-weight: 700;
  }
}
```

:::

:::: info Default behavior vs `strict`
By default, different BEM entities may share a selector list **while that group remains their only declaration owner.**
Enable [`strict`](#strict) to always disallow such groups.

::: code-group

```scss [✅ Default behavior]
.block {
  &__title,
  &__table-heading {
    font-weight: 700;
  }
}
```

```scss [❌ Strict behavior]
.block {
  &__title,
  &__table-heading { // [!code error]
    font-weight: 700;
  }
}
```

:::
::::

## Motivation

Grouping entities is convenient while their declarations are identical.
It becomes risky when one of them also receives declarations from another rule:
the entity now has both an individual owner and a shared owner which is easy to miss during changes or removal.

The default behavior reports that transition and points to the affected branch in the original group:

```scss
.block {
  // ❌ `title` is reported because it also has a separate owner below.
  &__title, // [!code error]
  &__table-heading {
    font-weight: 700;
  }

  // This separate declaration turns the valid group into a violation.
  &__title:hover { // [!code highlight]
    color: rebeccapurple;
  }
}
```

Nested declarations that apply to the entire group remain **valid**:

```scss
.block {
  &__title,
  &__table-heading {
    // ✅ Base declarations apply to the entire group.
    color: rebeccapurple;
    font-size: 16px;
    font-weight: 700;

    // ✅ The nested state also applies to the entire group.
    &:hover { // [!code highlight]
      color: crimson; // [!code highlight]
    }

    // ✅ Conditional declarations also apply to the entire group.
    @media (width > 768px) { // [!code highlight]
      font-size: 20px; // [!code highlight]
    }
  }
}
```

## Entity identity

Each BEM entity is identified by its block, element, modifier name, and modifier value.
Default and strict behavior use this identity differently.

**Default behavior** checks declarations outside the group's lexical subtree.
When a group declares different elements, each element is a declaration owner.
For example, `.block__title:hover` also declares styles for a grouped `.block__title`.

```scss
.block {
  // ❌ `title` also has a separate declaration below.
  &__title, // [!code error]
  &__label {
    color: rebeccapurple;
  }

  &__title:hover { // [!code highlight]
    color: crimson;
  }
}
```

When a group contains only local states and modifiers of one block or element,
the rule compares their **fully resolved selectors**.
Here, the group resolves to `.icon:hover` and `.icon--active`. Only `.icon:hover` appears again,
so the warning underlines the grouped `&:hover` and points to the separate `&:hover` rule below.

```scss
.icon {
  // This `&:hover` is flagged because of later separate declaration
  &:hover, &--active { color: red; } // [!code error]

  &:hover { opacity: .8; } // [!code highlight]
}
```

**Strict behavior** compares identities within the selector list itself.
Different elements, modifiers, and modifier values are separate entities,
so they cannot share a rule in this mode:

```scss
.block {
  // ❌ The navigation buttons are distinct declaration owners.
  &__previous-button,
  &__next-button { // [!code error]
    block-size: 32px;
    inline-size: 32px;
  }
}
```

Different conditions and pseudo-elements of the same entity are not distinct BEM targets,
so these selector lists remain valid in both modes:

```scss
.block {
  // ✅ Different states of `title` target the same entity.
  &__title:hover,
  &__title:focus-visible {
    color: rebeccapurple;
  }

  // ✅ Pseudo-elements of `box` target the same entity.
  &__box::before,
  &__box::after {
    background-color: currentcolor;
  }

  // ✅ Different contexts still target the same `link` entity.
  &__link {
    &:hover,
    .toolbar:hover & {
      text-decoration: underline;
    }
  }
}
```

The rule resolves SCSS and native CSS nesting and checks the rightmost direct BEM target of each selector-list branch.
Selectors without an unambiguous direct target are skipped.

At the stylesheet root or inside a top-level `@media`, each branch can declare its own block.
Inside a BEM block, both modes count only targets belonging to that block.
When a parent selector list expands a nested branch several ways, all expansions must declare the same local entity.
For example, `.widget { .alpha {} }` styles a descendant, so a top-level `.alpha, .beta {}` can remain their only declaration.
Conversely, `.widget__body { .theme &, .theme &--active {} }` targets two entities of `widget` and is reported in strict mode.
Use [`no-side-effects`](./no-side-effects) to report styles applied to other blocks.

## Rule options

All options are optional and come with recommended default values.

::: code-group

```js [Enabling a rule without options]
export default {
  plugins: ['@morev/bem-stylelint-plugin'],
  rules: {
    '@morev/bem/no-grouped-entities': true,
  },
}
```

```js [Enabling a rule with custom options]
export default {
  plugins: ['@morev/bem-stylelint-plugin'],
  rules: {
    '@morev/bem/no-grouped-entities': [true, {
      separators: {
        element: '__',
        modifier: '--',
        modifierValue: '_',
      },
      strict: true,
      messages: {
        redeclared: (target, line) =>
          `Declare ${target} separately (also declared on line ${line}).`,
        grouped: (entity, owner) =>
          `Declare ${entity} separately from ${owner}.`,
      },
    }],
  },
}
```

:::

::: details Show full type of the options

```ts
export type NoGroupedEntitiesOptions = {
  /**
   * Whether to reject every selector list that targets different BEM entities.
   * Default mode checks local states and modifiers of one block or element by their full selectors.
   *
   * @default false
   */
  strict?: boolean;

  /**
   * Object that defines BEM separators used to distinguish blocks, elements, modifiers, and modifier values. \
   * This allows the rule to work correctly with non-standard BEM naming conventions.
   */
  separators?: {
    /**
     * String used as the BEM element separator.
     *
     * @default '__'
     */
    element?: string;

    /**
     * String used as the BEM modifier separator.
     *
     * @default '--'
     */
    modifier?: string;

    /**
     * String used as the BEM modifier value separator.
     *
     * @default '_'
     */
    modifierValue?: string;
  };

  /**
   * Custom message functions for rule violations.
   * If provided, overrides the default error messages.
   */
  messages?: {
    /**
     * Custom message for a declaration that occurs both inside and outside a selector group.
     *
     * @param   target   Authored local variant selector or canonical BEM entity.
     * @param   line     Line of the matching external declaration.
     *
     * @returns          The error message to report.
     */
    redeclared?: (target: string, line: number) => string;

    /**
     * Custom message for a BEM entity grouped with another declaration owner.
     *
     * @param   entity   Grouped BEM entity.
     * @param   owner    First BEM entity in the selector list.
     *
     * @returns          The error message to report.
     */
    grouped?: (entity: string, owner: string) => string;
  };
}
```

:::

<!-- @include: @/docs/_parts/stylelint-wide-options.md -->

---

### `strict`

Controls whether every selector list declaring different BEM entities is reported.

#### `false`

Default.
Allows a group until another rule outside its lexical subtree repeats a declaration owner.
For local states and modifiers of one block or element, that owner is the full selector.

```scss
.block {
  &__title,
  &__label {}
}
```

```scss
.block {
  // ❌ `label` also has a separate declaration owner below.
  &__title,
  &__label { // [!code error]
    color: rebeccapurple;
  }

  @media (width > 640px) {
    // This separate declaration turns the group into a violation.
    &__label { // [!code highlight]
      color: crimson;
    }
  }
}
```

#### `true`

Always reports a selector list when its branches declare different BEM entities.
It does not require another declaration of either entity.

```scss
.block {
  // ❌ Distinct entities cannot share a declaration owner in strict mode.
  &__title, // [!code highlight]
  &__label { // [!code error]
    color: rebeccapurple;
  }
}
```

Use this option when each BEM entity must have an independent rule even if declarations have to be duplicated or extracted into a mixin.

---

### `separators`

<!-- @include: @/docs/_parts/separators.md#header -->

---

### `messages`

<!-- @include: @/docs/_parts/custom-messages.md#header -->

The rule exposes a separate message function for each `strict` value:

- `redeclared(target, line)` is used when `strict` is disabled.
  It receives the authored branch (such as `&:hover`) for a group of local variants,
  or the canonical BEM entity for other groups, along with the line of the matching declaration.
- `grouped(entity, owner)` is used when `strict` is enabled
  and receives the later distinct entity and the first entity in the selector list.

#### Example

```js
export default {
  plugins: ['@morev/bem-stylelint-plugin'],
  rules: {
    '@morev/bem/no-grouped-entities': [true, {
      messages: {
        redeclared: (target, line) =>
          `⛔ Declare "${target}" separately (also declared on line ${line}).`,
        grouped: (entity, owner) =>
          `⛔ Declare "${entity}" separately from "${owner}".`,
      },
    }],
  },
}
```

::: details Show function signature

```ts
export type MessagesOption = {
  /**
   * Custom message for a declaration that occurs both inside and outside a selector group.
   *
   * @param   target   Authored local variant selector or canonical BEM entity.
   * @param   line     Line of the matching external declaration.
   *
   * @returns          The error message to report.
   */
  redeclared?: (target: string, line: number) => string;

  /**
   * Custom message for a BEM entity grouped with another declaration owner.
   *
   * @param   entity   Grouped BEM entity.
   * @param   owner    First BEM entity in the selector list.
   *
   * @returns          The error message to report.
   */
  grouped?: (entity: string, owner: string) => string;
};
```

:::

<!-- @include: @/docs/_parts/custom-messages.md#formatting -->
