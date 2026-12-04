import { stripIndent, tsObject } from '@morev/utils';
import stylelint from 'stylelint';
import { withRootSassScope } from '#modules/postcss/resolve-sass-declarations/resolve-sass-declarations';
import { validateOptions } from '#modules/rule-utils/validate-options/validate-options';
import { DOCUMENTATION_URL, NAMESPACE } from '#modules/shared';
import type { Root } from 'postcss';
import type { PostcssResult, Problem, Rule } from 'stylelint';
import type { GenericSchema, InferOutput } from 'valibot';
import type { RuleMeta } from '#modules/meta';

const { utils: { report, ruleMessages } } = stylelint;

type MessagesTemplate = {
	[key: string]: (...any: any[]) => string;
};

type Options<
	PrimaryOptionSchema extends GenericSchema,
	SecondaryOptionsSchema extends GenericSchema,
	Messages extends MessagesTemplate,
> = {
	name: string;
	messages: Messages;
	meta: Pick<RuleMeta, 'description' | 'category' | 'categoryOrder' | 'isScssOnly' | 'fixable'> & {
		deprecated: boolean;
	};
	schema: {
		primary: PrimaryOptionSchema;
		secondary?: SecondaryOptionsSchema;
	};
};

type Callback<
	PrimaryOptionSchema extends GenericSchema,
	SecondaryOptionsSchema extends GenericSchema,
	Messages extends MessagesTemplate,
> = (
	primaryOption: Exclude<InferOutput<PrimaryOptionSchema>, undefined>,
	secondaryOptions: Exclude<InferOutput<SecondaryOptionsSchema>, undefined>,
	context: {
		root: Root;
		result: PostcssResult;
		messages: Messages;
		report: (problem: BetterProblem) => ReturnType<typeof report>;
	},
) => void;

type BetterProblem = Omit<Problem, 'node' | 'ruleName' | 'result' | 'line' | 'start' | 'messageArgs'>
	& ({
		messageArgs: [string, ...any[]];
		node: Problem['node'];
		index?: number;
		endIndex?: number;
		word?: string;
	});

export const createRule = <
	Primary extends GenericSchema,
	Secondary extends GenericSchema,
	Messages extends MessagesTemplate,
>(
	options: Options<Primary, Secondary, Messages>,
	callback: Callback<Primary, Secondary, Messages>,
) => {
	const stripIndentMessages = tsObject.fromEntries(
		tsObject.entries(options.messages).map(([key, value]) => {
			const clean = (...args: any[]) => stripIndent(value(...args));
			return [key, clean];
		}),
	);
	const ruleName = `${NAMESPACE}/${options.name}`;
	const messages = ruleMessages(ruleName, stripIndentMessages) as unknown as Messages;

	const rule: Rule = (primary_, secondary_, context) => {
		return (root, result) => {
			const {
				success,
				primary,
				secondary,
			} = validateOptions(result, options.name, primary_, secondary_, options.schema);
			if (!success) return;
			if (primary === null) return;

			withRootSassScope(root, 'read', () => {
				callback(primary, secondary, {
					root,
					result,
					messages,
					report: (problem: BetterProblem) => {
						const args = { ruleName, result, ...problem };
						if (problem.fix) return withRootSassScope(root, 'edit', () => report(args));
						return report(args);
					},
				});
			});
		};
	};

	rule.ruleName = ruleName;
	rule.messages = messages;
	rule.meta = {
		...options.meta,
		url: `${DOCUMENTATION_URL}/rules/${options.name}.html`,
	};

	return rule as Rule & { messages: Messages };
};
