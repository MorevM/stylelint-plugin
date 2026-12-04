import { isEmpty, isUndefined } from '@morev/utils';
import { getBemBlock, resolveMostSpecificBemEntities } from '#modules/bem';
import { isSelectorOwnerNode } from '#modules/postcss';
import { createRule, extractSeparators, mergeMessages } from '#modules/rule-utils';
import { getResolvedNodesSourceRange, resolveSelectorNodes, selectorNodesToString, splitSelectorCompounds } from '#modules/selectors';
import { schema } from './no-misplaced-relational-styles.schema';
import type parser from 'postcss-selector-parser';
import type { ResolvedNode } from '#modules/selectors';
import type { Separators } from '#modules/shared';

/**
 * Resolves the deepest direct BEM entities of the requested block in a compound.
 * For `.block__item.block__item--active:hover`, only
 * `.block__item--active` is returned and treated as the owner.
 *
 * Entities nested inside functional pseudos are contextual conditions rather than owners.
 * For example, `.block:is(.block__item)` is owned by `.block`, not `.block__item`.
 *
 * @param   nodes        Nodes of one selector compound.
 * @param   blockName    BEM block whose entities may participate in ownership.
 * @param   separators   Separators used to parse BEM entities.
 *
 * @returns              Unique selectors at the greatest structural depth.
 */
const getMostSpecificEntities = (
	nodes: parser.Node[],
	blockName: string,
	separators: Separators,
) => {
	return resolveMostSpecificBemEntities({ blockName, nodes, separators })
		.map((entity) => entity.bemSelector);
};

/**
 * Recursively checks for an authored nesting selector.
 * Recursion covers cases such as `:is(&:hover, .is-active)`.
 *
 * @param   nodes   Parsed nodes of the authored selector.
 *
 * @returns         Whether the selector contains a raw `&` at any depth.
 */
const hasNesting = (nodes: parser.Node[]): boolean => {
	return nodes.some((node) => {
		if (node.type === 'nesting') return true;
		if (!('nodes' in node) || isEmpty(node.nodes)) return false;

		return node.nodes.some((child) => hasNesting([child]));
	});
};

/**
 * Nested styles apply to every branch of the enclosing selector list.
 * The rule can host styles for one entity only when every branch resolves to the same bare class.
 *
 * @param   branches   Selector branches after parent lists have been expanded.
 *
 * @returns            The mapped class node for the first occurrence, if the rule qualifies.
 */
const getDeclarationClass = (branches: Array<{ resolved: ResolvedNode[] }>) => {
	let declarationClass: ResolvedNode<parser.ClassName> | undefined;
	for (const { resolved } of branches) {
		const parts = resolved.filter((part) => part.type !== 'comment');
		const [part] = parts;
		if (parts.length !== 1 || part.type !== 'class' || part.value.includes('#{')) return;
		if (declarationClass && declarationClass.value !== part.value) return;
		declarationClass ??= part;
	}
	return declarationClass;
};

export default createRule({
	name: 'no-misplaced-relational-styles',
	meta: {
		category: 'Entity structure',
		categoryOrder: 4,
		isScssOnly: false,
		description: 'Requires relational styles for a BEM entity to be declared within that entity.',
		deprecated: false,
		fixable: false,
	},
	messages: {
		misplaced: (target: string, _owner: string | undefined, targetLine?: number) => {
			const location = isUndefined(targetLine) ? '' : ` (line ${targetLine})`;
			return `Expected relational styles to be nested inside "${target}"${location}.`;
		},
	},
	schema,
}, (primary, secondary, { report, messages: ruleMessages, root }) => {
	const messages = mergeMessages(ruleMessages, secondary.messages);
	const separators = extractSeparators(secondary.separators);
	const bemBlock = getBemBlock(root, separators);
	if (!bemBlock) return;

	const declarationLines = new Map<string, number>();
	const pendingReports: Array<() => void> = [];

	root.walk((node) => {
		// Only constructs that can own selectors participate in the rule.
		// Keyframe steps such as `from` and `50%` must never be interpreted as selector ownership.
		if (!isSelectorOwnerNode(node)) return;

		const branches = resolveSelectorNodes({ node }, ['source', 'lexicalParent']);
		const declarationClass = getDeclarationClass(branches);
		if (declarationClass) {
			const target = `.${declarationClass.value}`;
			const range = getResolvedNodesSourceRange([declarationClass]);
			if (range && !declarationLines.has(target)) {
				declarationLines.set(target, node.positionBy({ index: range.index }).line);
			}
			return;
		}

		// A selector list can contain several independently misplaced targets.
		const reportedViolations = new Set<string>();
		branches.forEach(({ lexicalParent, replacements, resolved, source }) => {
			const resolvedSelector = selectorNodesToString(resolved);
			// Unknown interpolation such as `#{$unknown}` cannot provide a reliable BEM target.
			if (resolvedSelector.includes('#{')) return;

			// A relation needs at least a source and a target compound.
			// `.block__label:hover` is local state; `.block:hover .block__label` is a relation.
			const compounds = splitSelectorCompounds(resolved);
			if (compounds.length < 2) return;

			// A nested state may inherit an already-authored relation:
			// `.block__label { .block:hover & { &:focus {} } }`.
			// The inner `&:focus` resolves to the same relation but does not author it again.
			// Keep selectors with their own combinator and implicit descendants such as
			// `.block__link { .block__label {} }`, represented by a parent injection.
			const hasSourceCombinator = source.some((sourceNode) => sourceNode.type === 'combinator');
			const hasParentInjection = replacements.some(({ type }) => type === 'parent-injection');
			if (!hasSourceCombinator && !hasParentInjection && hasNesting(source)) return;

			// Declarations apply to the rightmost compound.
			// In `.block__link:hover .block__label`, the target is `.block__label`.
			const targetCompound = compounds.at(-1)!;
			const targetEntities = getMostSpecificEntities(
				targetCompound,
				bemBlock.blockName,
				separators,
			);
			// Selectors such as `:is(.block__label, .block__icon)` do not have one unambiguous target.
			if (targetEntities.length !== 1) return;

			const target = targetEntities[0];
			// Map the resolved target back to its authored fragment, including selector-list offsets.
			const sourceRange = getResolvedNodesSourceRange(targetCompound);
			if (!sourceRange) return;

			// Source entities describe the BEM context that affects the target.
			// For `.block__link:hover .block__label`, this resolves to `.block__link`.
			const sourceEntities = compounds.slice(0, -1)
				.flatMap((compound) => getMostSpecificEntities(
					compound,
					bemBlock.blockName,
					separators,
				));
			// `html .block` may define the root block without targeting another BEM entity.
			// `.theme:hover .block__label` is different: the element is still a detached target.
			if (
				node === bemBlock.rule
				&& target === bemBlock.selector
				&& isEmpty(sourceEntities)
			) return;

			// The lexical parent represents the selector that owns this declaration:
			// `.block__label { .block:hover & {} }` is owned by `.block__label`,
			// while `.block__link { &:hover .block__label {} }` is owned by `.block__link`.
			// It remains `.block__label` through `@at-root`, even when no parent context
			// participates in the emitted selector. A flat relation still has no owner.
			const ownerEntities = lexicalParent
				? getMostSpecificEntities(
					splitSelectorCompounds(lexicalParent).at(-1)!,
					bemBlock.blockName,
					separators,
				)
				: [];

			// A parent such as `:is(.block__label, .block__icon)` has no unambiguous owner
			// and is outside this rule's ownership model.
			if (lexicalParent && ownerEntities.length !== 1) return;

			const owner = ownerEntities[0];
			if (owner === target) return;

			// Different resolution paths can converge on the same authored target.
			// Report every source range and ownership pair only once.
			const violationKey = ['misplaced', sourceRange.index, sourceRange.endIndex, target, owner].join(':');
			if (reportedViolations.has(violationKey)) return;
			reportedViolations.add(violationKey);

			// The target's declaration may appear after the misplaced styles.
			pendingReports.push(() => {
				const targetLine = declarationLines.get(target);
				report({
					...sourceRange,
					node,
					message: messages.misplaced(target, owner, targetLine),
					messageArgs: ['misplaced', target, owner, targetLine],
				});
			});
		});
	});

	pendingReports.forEach((reportViolation) => reportViolation());
});
