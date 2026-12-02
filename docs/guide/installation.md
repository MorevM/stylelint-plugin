# Installation

Install the plugin alongside Stylelint.

::: code-group

```sh [npm]
npm add -D @morev/bem-stylelint-plugin stylelint
```

```sh [yarn]
yarn add -D @morev/bem-stylelint-plugin stylelint
```

```sh [pnpm]
pnpm add -D @morev/bem-stylelint-plugin stylelint
```

:::

The minimum supported combination is **Stylelint 16.7.0 with Node.js 20.0.0**.
The table combines the Node.js requirements declared by the plugin and each Stylelint major.

| Stylelint           | Node.js requirement               |
| ------------------- | --------------------------------- |
| `stylelint@^16.7.0` | `>=20`                            |
| `stylelint@17`      | `>=20.19.0`                       |
| `stylelint@18`      | `^22.22.2`, `^24.15.0`, or `>=26` |

::: info
Stylelint is a peer dependency, so the plugin uses the version installed in your project. \
[Plugin guide](https://stylelint.io/developer-guide/plugins/#peer-dependencies) ·
[Issue #2812](https://github.com/stylelint/stylelint/issues/2812) · [PR #2850](https://github.com/stylelint/stylelint/pull/2850)
:::
