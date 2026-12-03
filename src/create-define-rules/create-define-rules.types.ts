import type { KeysOfUnion, ReadonlyDeep, Simplify } from 'type-fest';
import type { PluginGlobals, RulesSchema } from '#modules/meta';
import type { RuleWithSeparators } from './create-define-rules';

/**
 * Empty object shape used as a default when globals or rules are omitted.
 */
type EmptyInput = Record<never, never>;

/**
 * Reads separators from each possible configuration, including configurations that omit the option.
 */
type ConfiguredSeparators<Options> = Options extends unknown
	? 'separators' extends keyof Options ? Options['separators'] : undefined
	: never;

/**
 * Rules whose naming convention can be supplied by this factory.
 */
type RulesWithGlobalSeparators<Globals> =
	ConfiguredSeparators<Globals> extends undefined ? never : RuleWithSeparators;

/**
 * Preserves named rule options alongside Stylelint's open string index signature.
 */
type OmitRuleOptions<Options, Hidden extends PropertyKey> = {
	[Key in keyof Options as Exclude<Key, Hidden>]: Options[Key];
};

/**
 * Preserves readonly rule options and hides factory-owned options from editor completions.
 */
type ReadonlyRuleSetting<Rule, HiddenOption extends PropertyKey> =
	Rule extends readonly [infer Primary, infer Secondary] ? readonly [
		Primary, ReadonlyDeep<OmitRuleOptions<Secondary, HiddenOption>>,
	]
		: Rule extends readonly [infer Primary] ? readonly [Primary]
			: Rule;

/**
 * Type accepted by `defineRules`, keyed by all rule names known to the plugin.
 */
type DefineRulesInput<Globals extends PluginGlobals = EmptyInput> = {
	readonly [RuleName in keyof RulesSchema]?: ReadonlyRuleSetting<
		RulesSchema[RuleName],
		RuleName extends RulesWithGlobalSeparators<Globals> ? 'separators' : never
	>;
};

/**
 * Plugin globals with excess-property validation for object literals.
 */
type ExactPluginGlobals<Globals extends PluginGlobals> =
	Globals & PluginGlobals & Record<Exclude<keyof Globals, keyof PluginGlobals>, never>;

/**
 * Includes secondary option keys from every possible tuple in the supplied rule setting.
 */
type SecondaryOptionKeys<Rule> = Rule extends readonly [unknown, infer Secondary] ? KeysOfUnion<Secondary> : never;

/**
 * Rejects unknown rules and local separators supplied alongside a factory convention.
 * Checking inferred keys also catches conflicts in options passed through variables.
 */
type ExactRulesInput<Rules extends object, Globals extends PluginGlobals> =
	DefineRulesInput<Globals> & Rules & {
		readonly [RuleName in keyof Rules]: RuleName extends RulesWithGlobalSeparators<Globals>
			? 'separators' extends SecondaryOptionKeys<Rules[RuleName]> ? readonly [unknown, { separators: never }] : unknown
			: RuleName extends keyof RulesSchema ? unknown : never;
	};

/**
 * Runtime schema consumed by the internal normalizer.
 */
type PluginConfig<Globals extends PluginGlobals, Rules extends DefineRulesInput> = {
	/**
	 * Global options for the plugin that may affect multiple rules.
	 */
	globals?: Globals;

	/**
	 * A set of rules with their options.
	 */
	rules?: Rules;
};

/**
 * Separator-aware rules retain their local convention unless the factory supplies one.
 */
type NormalizedRuleOptions<
	RuleName,
	Secondary,
	Globals extends PluginGlobals,
> = RuleName extends RuleWithSeparators
	? Simplify<OmitRuleOptions<Secondary, 'separators'> & {
		readonly separators: RuleName extends RulesWithGlobalSeparators<Globals>
			? ConfiguredSeparators<Globals>
			: ConfiguredSeparators<Secondary>;
	}>
	: Secondary;

/**
 * Normalized two-item rule tuple returned by `defineRules`.
 */
type NormalizeRuleSettingWithGlobals<
	Rule,
	RuleName,
	Globals extends PluginGlobals,
> =
	Rule extends null ? [null, NormalizedRuleOptions<RuleName, EmptyInput, Globals>]
		: Rule extends readonly [infer Primary] ? [Primary, NormalizedRuleOptions<RuleName, EmptyInput, Globals>]
			: Rule extends readonly [infer Primary, infer Secondary] ? [
				Primary,
				NormalizedRuleOptions<RuleName, Secondary, Globals>,
			]
				: [Rule, NormalizedRuleOptions<RuleName, EmptyInput, Globals>];

/**
 * Exact normalized rule map returned from `defineRules`.
 *
 * The keys match the user-provided rule map, and values reflect the runtime
 * tuple normalization plus global separator injection.
 */
type DefineRulesResult<Rules extends object, Globals extends PluginGlobals> = {
	-readonly [RuleName in keyof Rules]: NormalizeRuleSettingWithGlobals<Rules[RuleName], RuleName, Globals>;
};

/**
 * Function returned from `createDefineRules`.
 */
type DefineRulesFunction<Globals extends PluginGlobals> =
	/**
	 * Defines Stylelint rules with type-safe options and applied globals.
	 *
	 * @param   rules   A partial rules schema where each key is a rule name and value is its config.
	 *
	 * @returns         A normalized rules object ready for Stylelint configuration.
	 */
	<const Rules extends object = EmptyInput>(
		rules?: ExactRulesInput<Rules, Globals>,
	) => DefineRulesResult<Rules, Globals>;

/**
 * Public factory signature for `createDefineRules`.
 */
type CreateDefineRules = {
	/**
	 * Creates a `defineRules` function without custom global plugin options.
	 *
	 * @returns   A function that accepts a `RulesSchema` object and returns a normalized rules config.
	 */
	(globals?: undefined): DefineRulesFunction<EmptyInput>;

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
	<const Globals extends PluginGlobals>(globals: ExactPluginGlobals<Globals>): DefineRulesFunction<Globals>;
};

export type {
	CreateDefineRules,
	DefineRulesFunction,
	DefineRulesInput,
	DefineRulesResult,
	EmptyInput,
	ExactPluginGlobals,
	ExactRulesInput,
	PluginConfig,
};
