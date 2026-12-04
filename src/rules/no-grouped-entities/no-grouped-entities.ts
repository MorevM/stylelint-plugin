import selectorParser from 'postcss-selector-parser';
import { resolveBemSelectorTarget } from '#modules/bem';
import { getRuleContentMeta, isNodeWithin, isSelectorOwnerNode } from '#modules/postcss';
import { createRule, extractSeparators, mergeMessages } from '#modules/rule-utils';
import { getResolvedNodesSourceRange, resolveSelectorNodes, selectorNodesToString } from '#modules/selectors';
import { schema } from './no-grouped-entities.schema';
import type { AtRule, Node, Rule } from 'postcss';
import type { MappedSelector } from '#modules/selectors/resolve-selector-nodes/resolve-selector-nodes.types';
import type { Separators } from '#modules/shared';

const parser = selectorParser();

type SourceRange = {
	/**
	 * End index in the selector source.
	 */
	endIndex: number;

	/**
	 * Start index in the selector source.
	 */
	index: number;
};

/**
 * Declaration owners and their locations within one selector list.
 */
type SelectorListAnalysis = {
	/**
	 * First authored range of every distinct BEM target in source order.
	 */
	targets: Map<string, SourceRange>;

	/**
	 * First authored branch for each fully resolved selector.
	 */
	selectors: Map<string, SourceRange>;

	/**
	 * Whether distinct BEM targets in this list are all local variants of one block or element.
	 */
	isLocalVariantGroup: boolean;

	/**
	 * Selector-owning PostCSS node.
	 */
	node: Rule | AtRule;
};

/**
 * Resolves one unambiguous BEM target from an authored selector-list branch.
 * The most specific entity from the rightmost compound identifies what the branch styles.
 *
 * @param   branch       Authored selector branch and its resolved nodes.
 * @param   selector     Fully resolved selector text.
 * @param   separators   BEM separators used in the current config.
 *
 * @returns              BEM identity, local variant owner and resolved selector, or `null`.
 */
const resolveBranchTarget = (
	branch: Pick<MappedSelector, 'resolved' | 'source'>,
	selector: string,
	separators: Separators,
) => {
	const { resolved, source } = branch;
	const target = resolveBemSelectorTarget(resolved, separators);
	if (target.status !== 'resolved') return null;

	const range = getResolvedNodesSourceRange([target.entityNode]);
	if (!range) return null;

	const { compound, entity } = target;
	const hasState = compound.some((part) => part.type === 'pseudo' || part.type === 'attribute');
	const isLocalVariant = (entity.modifierName || hasState) && !source.some((part) => part.type === 'combinator');
	const variantBase = isLocalVariant ? `${entity.block.selector}${entity.element?.selector ?? ''}` : null;
	const selectorKey = /\s/u.test(selector) ? parser.processSync(selector, { lossless: false }) : selector;

	return { block: entity.block.value, entity: entity.bemSelector, range, selector: selectorKey, variantBase };
};

/**
 * Blocks that own each expanded selector at a given nesting level.
 * A hoisted selector can occur under several lexical owners.
 */
type BlockScopes = Map<Node, Map<string, Set<string>>>;

/**
 * Finds the enclosing branch through conditional at-rules and bare `@at-root` wrappers.
 *
 * @param   scopes     Block scopes collected from the enclosing rules.
 * @param   node       Rule containing the nested selector.
 * @param   selector   Resolved lexical parent of this expansion.
 *
 * @returns            Blocks established by that branch, when known.
 */
const getEnclosingBlocks = (scopes: BlockScopes, node: Rule | AtRule, selector: string) => {
	let parent: Node | undefined = node.parent;
	while (parent) {
		const blocks = scopes.get(parent)?.get(selector);
		if (blocks) return blocks;
		parent = parent.parent;
	}
	return undefined;
};

/**
 * Resolves unambiguous BEM targets from the authored branches of one selector list.
 * Parent selector-list expansions are collapsed back into their authored branches.
 *
 * @param   node         Selector-owning PostCSS node.
 * @param   separators   BEM separators used in the current config.
 * @param   scopes       Lexical block scopes shared with nested rules.
 *
 * @returns              Selector-list analysis, or `null` when no target can be resolved.
 */
const analyzeSelectorList = (
	node: Rule | AtRule,
	separators: Separators,
	scopes: BlockScopes,
): SelectorListAnalysis | null => {
	const branches = new Map<number, {
		/**
		 * Range of the complete authored selector-list branch.
		 */
		range: SourceRange;

		/**
		 * All target resolutions produced by expanding this branch under its parents.
		 */
		paths: Array<ReturnType<typeof resolveBranchTarget>>;
	}>();

	const blockScopes = new Map<string, Set<string>>();
	scopes.set(node, blockScopes);
	for (const branch of resolveSelectorNodes({ node }, ['source', 'lexicalParent'])) {
		const selector = selectorNodesToString(branch.resolved);
		const path = resolveBranchTarget(branch, selector, separators);
		const enclosingBlocks = branch.lexicalParent
			&& getEnclosingBlocks(scopes, node, selectorNodesToString(branch.lexicalParent));

		// Keep the original block in scope even when a nested rule styles a foreign target.
		const blocks = blockScopes.get(selector) ?? new Set<string>();
		if (enclosingBlocks?.size) {
			enclosingBlocks.forEach((block) => blocks.add(block));
		} else if (path) {
			blocks.add(path.block);
		}
		blockScopes.set(selector, blocks);

		const range = getResolvedNodesSourceRange(branch.resolved);
		if (!range) continue;

		const authored = branches.get(range.index) ?? { range, paths: [] };
		// An authored branch must declare the same local target under every parent expansion.
		const isOwned = !enclosingBlocks || [...enclosingBlocks].every((block) => block === path?.block);
		authored.paths.push(isOwned ? path : null);
		branches.set(range.index, authored);
	}

	const targets = new Map<string, SourceRange>();
	const selectors = new Map<string, SourceRange>();
	const variantBases = new Set<string | null>();

	const orderedBranches = [...branches.values()].toSorted((a, b) => a.range.index - b.range.index);
	for (const { range, paths } of orderedBranches) {
		if (!paths.every((path) => path !== null)) continue;

		const [first] = paths;
		if (!paths.every((path) => path.entity === first.entity)) continue;
		if (!targets.has(first.entity)) targets.set(first.entity, first.range);

		for (const path of paths) {
			if (!selectors.has(path.selector)) selectors.set(path.selector, range);
			variantBases.add(path.variantBase);
		}
	}
	if (targets.size === 0) return null;

	const isLocalVariantGroup = targets.size > 1 && variantBases.size === 1 && !variantBases.has(null);
	return { node, targets, selectors, isLocalVariantGroup };
};

export default createRule({
	name: 'no-grouped-entities',
	meta: {
		category: 'Entity structure',
		categoryOrder: 3,
		isScssOnly: false,
		description: 'Prevents BEM entities from having both grouped and separate declarations.',
		deprecated: false,
		fixable: false,
	},
	messages: {
		grouped: (entity: string, owner: string) =>
			`Unexpected BEM entity "${entity}" grouped with "${owner}". Declare each entity in a separate rule.`,
		redeclared: (target: string, line: number) =>
			`Unexpected grouped declaration of "${target}" (also declared on line ${line}). Declare it separately.`,
	},
	schema,
}, (primary, secondary, { report, messages: ruleMessages, root }) => {
	const messages = mergeMessages(ruleMessages, secondary.messages);
	const separators = extractSeparators(secondary.separators);
	const analyses: SelectorListAnalysis[] = [];
	const scopes: BlockScopes = new Map();

	// Collect all selector-list analyses before reporting.
	// Default behavior needs the complete registry
	// to find declarations outside each group.
	root.walk((node) => {
		if (!isSelectorOwnerNode(node)) return;

		const analysis = analyzeSelectorList(node, separators, scopes);
		if (analysis) analyses.push(analysis);
	});

	if (secondary.strict) {
		// Use the first distinct target as a reference
		// and report every later target against it.
		for (const analysis of analyses) {
			const targets = [...analysis.targets];
			const [firstTarget] = targets;
			if (!firstTarget) continue;

			const [owner] = firstTarget;

			for (const [entity, range] of targets.slice(1)) {
				report({
					...range,
					node: analysis.node,
					message: messages.grouped(entity, owner),
					messageArgs: ['grouped', entity, owner],
				});
			}
		}
		return;
	}

	// States and pseudo-elements of one entity collapse
	// to a single target and do not form a group.
	for (const [groupIndex, analysis] of analyses.entries()) {
		if (analysis.targets.size < 2) continue;

		const matchBy = analysis.isLocalVariantGroup ? 'selectors' : 'targets';
		// Multiple parent selectors can expand the same authored branch.
		const reported = new Set<number>();
		analysis[matchBy].forEach((range, key) => {
			if (reported.has(range.index)) return;

			const redeclaration = analyses.find((candidate, candidateIndex) => {
				// Between local variant groups, the later group reports the repeated selector.
				if (analysis.isLocalVariantGroup && candidate.isLocalVariantGroup && candidateIndex > groupIndex) return false;

				// Descendants share the declaration owner of the group.
				return candidate[matchBy].has(key)
					&& !isNodeWithin(candidate.node, analysis.node, { inclusive: true });
			});
			if (!redeclaration) return;

			const redeclarationRange = redeclaration[matchBy].get(key)!;
			const redeclarationLine = redeclaration.node.positionBy({ index: redeclarationRange.index }).line;
			const target = analysis.isLocalVariantGroup
				? getRuleContentMeta(analysis.node).raw.slice(range.index, range.endIndex)
				: key;

			report({
				...range,
				node: analysis.node,
				message: messages.redeclared(target, redeclarationLine),
				messageArgs: ['redeclared', target, redeclarationLine],
			});
			reported.add(range.index);
		});
	}
});
