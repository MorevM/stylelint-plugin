import { toArray, tsObject } from '@morev/utils';
import { isRule } from '#modules/postcss';
import { createRule, mergeMessages } from '#modules/rule-utils';
import { isSassControlRule, isSassDefinition } from '#modules/sass';
import { toRegExp } from '#modules/shared';
import { schema } from './no-selectors-in-at-rules.schema';

export default createRule({
	name: 'no-selectors-in-at-rules',
	meta: {
		category: 'General CSS / SCSS',
		categoryOrder: 3,
		isScssOnly: false,
		description: 'Disallows placing rules (selectors) inside at-rules.',
		deprecated: false,
		fixable: false,
	},
	messages: {
		unexpected: (ruleName: string, atRuleName: string) =>
			`Unexpected rule "${ruleName}" inside at-rule "${atRuleName}".`,
	},
	schema,
}, (primary, secondary, { report, messages: ruleMessages, root }) => {
	const messages = mergeMessages(ruleMessages, secondary.messages);

	const normalizedIgnore = tsObject.entries(secondary.ignore)
		.map(([key, value]) => ({
			nameRegex: toRegExp(key, { allowWildcard: true }),
			paramRegexes: toArray(value).map((part) => toRegExp(part, { allowWildcard: true })),
		}));

	const shouldIgnore = (name: string, params: string) =>
		normalizedIgnore.some(({ nameRegex, paramRegexes }) =>
			name.search(nameRegex) !== -1 && paramRegexes.some((regExp) => params.search(regExp) !== -1));

	root.walkAtRules((atRule) => {
		if (isSassControlRule(atRule) || isSassDefinition(atRule)) return;
		if (atRule.name === 'keyframes') return;

		(atRule.nodes ?? []).forEach((node) => {
			if (!isRule(node)) return;
			if (shouldIgnore(atRule.name, atRule.params)) return;

			report({
				message: messages.unexpected(node.selector, atRule.name),
				messageArgs: ['unexpected', node.selector, atRule.name],
				node,
				word: node.selector,
			});
		});
	});
});
