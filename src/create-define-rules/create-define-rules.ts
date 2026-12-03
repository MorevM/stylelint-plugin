import { isUndefined, toArray, tsObject } from '@morev/utils';
import type { PluginGlobals, RulesSchema } from '#modules/meta';
import type {
	CreateDefineRules,
	DefineRulesFunction,
	DefineRulesInput,
	DefineRulesResult,
	EmptyInput,
	ExactRulesInput,
	PluginConfig,
} from './create-define-rules.types';

const rulesWithSeparators = [
	'@morev/bem/block-variable',
	'@morev/bem/match-file-name',
	'@morev/bem/no-block-properties',
	'@morev/bem/no-chained-entities',
	'@morev/bem/no-detached-entities',
	'@morev/bem/no-grouped-entities',
	'@morev/bem/no-misplaced-relational-styles',
	'@morev/bem/no-side-effects',
	'@morev/bem/order',
	'@morev/bem/selector-pattern',
	'@morev/bem/selector-variable-pattern',
] as const satisfies ReadonlyArray<keyof RulesSchema>;

type RuleWithSeparators = (typeof rulesWithSeparators)[number];

const normalizeRules = <
	const Globals extends PluginGlobals = EmptyInput,
	const Rules extends DefineRulesInput = EmptyInput,
>(schema: PluginConfig<Globals, Rules>): DefineRulesResult<Rules, Globals> => {
	const rules: DefineRulesInput = schema.rules ?? {};

	return tsObject.fromEntries(
		tsObject.entries(rules).map(([ruleName, setting]) => {
			const [primary, secondary] = toArray(setting) as [unknown, Record<string, unknown>?];
			const options = { ...secondary };

			if (rulesWithSeparators.includes(ruleName)) {
				const globalSeparators = schema.globals?.separators;
				if (!isUndefined(globalSeparators) && 'separators' in options) {
					throw new TypeError(`Remove "separators" from "${ruleName}". It is already set in createDefineRules().`);
				}

				options.separators = globalSeparators ?? options.separators;
			}

			return [ruleName, [primary, options]];
		}),
	) as DefineRulesResult<Rules, Globals>;
};

/**
 * Creates a `defineRules` function bound to a specific set of global plugin options. \
 * This factory allows to define rules without repeating global settings each time.
 *
 * @example
 * ```ts
 * const defineRules = createDefineRules({
 *   separators: {
 *     element: '__',
 *     modifier: '--',
 *     modifierValue: '_',
 *   },
 * });
 *
 * export default {
 *   rules: defineRules({
 *     '@morev/bem/selector-pattern': true,
 *   }),
 * };
 * ```
 *
 * @param   globals   Global plugin options shared across rules.
 *
 * @returns           A function that accepts a `RulesSchema` object and returns a normalized rules config.
 */
const createDefineRules = (<const Globals extends PluginGlobals = EmptyInput>(globals?: Globals) => {
	/**
	 * Defines Stylelint rules with type-safe options and applied globals.
	 *
	 * @param   rules   A partial rules schema where each key is a rule name and value is its config.
	 *
	 * @returns         A normalized rules object ready for Stylelint configuration.
	 */
	return (<const Rules extends DefineRulesInput = EmptyInput>(
		rules?: ExactRulesInput<Rules, Globals>,
	): DefineRulesResult<Rules, Globals> => {
		return normalizeRules<Globals, Rules>({ globals, rules });
	}) as DefineRulesFunction<Globals>;
}) as CreateDefineRules;

/**
 * Defines type-safe Stylelint rules with optional per-rule BEM separators.
 */
const defineRules = createDefineRules();

export { createDefineRules, defineRules };

export type { RuleWithSeparators };
