import assert from 'node:assert/strict';
import plugins, { createDefineRules, defineRules } from '@morev/bem-stylelint-plugin';
import { KEBAB_CASE_REGEXP } from '@morev/bem-stylelint-plugin/constants';

const ruleName = '@morev/bem/block-variable';
assert.ok(plugins.some((plugin) => 'ruleName' in plugin && plugin.ruleName === ruleName));
assert.match('card-title', KEBAB_CASE_REGEXP);

const localRules = defineRules({ [ruleName]: [true, { separators: { modifier: '_' } }] });
assert.equal(localRules[ruleName][1].separators.modifier satisfies '_', '_');

const defineSharedRules = createDefineRules({ separators: { element: '__' } });
const rules = defineSharedRules({ [ruleName]: true });
assert.equal(rules[ruleName][1].separators.element satisfies '__', '__');
// @ts-expect-error -- The inferred result contains only the configured rule.
assert.equal(rules['@morev/bem/order'], undefined);
