import { resolveBemChain } from '#modules/bem';
import { getRuleContentMeta, isAtRule, isRule } from '#modules/postcss';
import { createRule, extractSeparators, isSassSyntax, mergeMessages } from '#modules/rule-utils';
import { schema } from './no-chained-entities.schema';
import type { Root } from 'postcss';
import type { Separators } from '#modules/shared';
import type { RepeatingGroup, RepeatingGroupItem, Violation } from './no-chained-entities.types';

/**
 * Generates a standardized violation message for a chained BEM entity.
 *
 * @param   type       BEM entity type (e.g. "element", "modifier value").
 * @param   actual     The actual (invalid) selector fragment.
 * @param   expected   The expected flat-form selector.
 *
 * @returns            Formatted linting message.
 */
const createMessage = (type: string, actual: string, expected: string) =>
	`Unexpected chained BEM ${type} "${actual}". Move it to the parent level as "${expected}"`;

/**
 * Traverses the CSS AST and collects groups of repeated BEM entities of the same type
 * that are chained using `&` (e.g., `&__element { &-item {} }`,).
 *
 * @param   root         PostCSS root node.
 * @param   separators   BEM separators used in the current config.
 *
 * @returns              List of repeating BEM entity groups.
 */
const collectRepeatingGroups = (
	root: Root,
	separators: Separators,
): RepeatingGroup[] => {
	const repeatingGroups: RepeatingGroup[] = [];

	root.walk((rule) => {
		if (!isAtRule(rule, ['at-root', 'nest']) && !isRule(rule)) return;

		const { source } = getRuleContentMeta(rule);
		if (!source.includes('&')) return;

		const chains = resolveBemChain(rule, separators);

		chains.forEach((chain) => {
			// Known interpolations are already substituted by `resolveBemChain`.
			// Keep ignoring only chains whose values could not be resolved statically.
			if (chain.some((item) => item.selector.includes('#{'))) return;

			for (let index = 0; index < chain.length; index++) {
				const current = chain[index];

				// Skip if not the beginning of a new group
				if (
					index > 0
					&& chain[index - 1].type === current.type
				) {
					continue;
				}

				const currentType = current.type;
				const repeating: RepeatingGroupItem[] = [current];
				let i = index + 1;

				// Collect subsequent items of the same type
				while (
					i < chain.length
					&& chain[i].type === currentType
					&& chain[i].selector !== current.selector
				) {
					repeating.push(chain[i]);
					i++;
				}

				const next = chain[i];

				if (repeating.length > 1) {
					repeatingGroups.push({
						rule: current.rule,
						repeating,
						nextPart: next?.part,
						bemSelector: current.selector,
					});
				}
			}
		});
	});

	return repeatingGroups;
};

/**
 * Converts repeating BEM entity groups into Violation objects
 * that can later be reported by the rule.
 *
 * @param   groups   Repeating groups collected from BEM chains.
 *
 * @returns          Flat list of violation objects.
 */
const getViolationsFromGroups = (groups: RepeatingGroup[]): Violation[] => {
	const seen = new Set<string>();
	const violations: Violation[] = [];

	for (const group of groups) {
		const { repeating: [deepestEntity], nextPart } = group;
		const { type, part } = deepestEntity;

		// Prevent processing of incomplete input
		// https://github.com/MorevM/bem-stylelint-plugin/issues/17
		if (!deepestEntity.part.sourceRange) continue;

		const [index, endIndex] = part.sourceRange ?? [0, 0];
		const key = `${index}-${endIndex}-${part.selector}`;

		// Prevent duplicate warnings for the same range
		// in cases like `&__foo, &__bar { &-item {} }`
		if (seen.has(key)) continue;
		seen.add(key);

		const actual = (() => {
			const { raw: source } = getRuleContentMeta(deepestEntity.rule);
			const actual = source.slice(...deepestEntity.part.sourceRange);

			if (actual.includes('&')) return actual;

			// The only case with fully presented modifier value.
			return `&${nextPart?.separator ?? ''}${actual}`;
		})();

		// `nextPart` will be `undefined` for the block itself, `.foo-block`
		const expected = nextPart ? `&${part.selector}` : part.selector;

		violations.push({ type, expected, node: group.rule, index, endIndex, actual });
	}

	return violations;
};

export default createRule({
	name: 'no-chained-entities',
	meta: {
		category: 'Entity structure',
		categoryOrder: 1,
		isScssOnly: true,
		description: 'Disallows splitting one BEM entity across chained parent selectors in SCSS.',
		deprecated: false,
		fixable: false,
	},
	messages: {
		block: (actual: string, expected: string) => createMessage('block name', actual, expected),
		element: (actual: string, expected: string) => createMessage('element name', actual, expected),
		modifierName: (actual: string, expected: string) => createMessage('modifier name', actual, expected),
		modifierValue: (actual: string, expected: string) => createMessage('modifier value', actual, expected),
	},
	schema,
}, (primary, secondary, { report, messages: ruleMessages, root, result }) => {
	// The rule only applicable to SASS files.
	if (!isSassSyntax(root, result)) return;

	const messages = mergeMessages(ruleMessages, secondary.messages);
	const separators = extractSeparators(secondary.separators);
	const repeatingGroups = collectRepeatingGroups(root, separators);
	const violations = getViolationsFromGroups(repeatingGroups);

	violations.forEach((violation) => {
		report({
			...violation,
			message: messages[violation.type](violation.actual, violation.expected),
			messageArgs: [violation.type, violation.actual, violation.expected],
		});
	});
});
