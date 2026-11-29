import rule from '../no-grouped-entities';

const { ruleName, messages } = rule;
const testRule = createTestRule({ ruleName, customSyntax: 'postcss-scss' });
const testCssRule = createTestRule({ ruleName });

const swiperSideEffects = `
	.configurator-media {
		&__swiper-root {
			.swiper-slide .configurator-media-item,
			.swiper-slide .configurator-media-item-multiple { opacity: .5; }

			.swiper-slide-active .configurator-media-item,
			.swiper-slide-active .configurator-media-item-multiple { opacity: 1; }
		}
	}
`;

testRule({
	description: 'Default ownership behavior',
	config: [true],
	accept: [
		{
			description: 'Ignores groups styling other blocks inside a component',
			code: swiperSideEffects,
		},
		{
			description: 'Ignores nested side effects as evidence against a top-level group',
			code: `
				.alpha, .beta {}
				.widget {
					.alpha {
						&:hover {}
					}
				}
			`,
		},
		{
			description: 'Ignores a hoisted declaration that is local to only one parent branch',
			code: `
				.alpha__item, .beta__item {}
				.alpha, .other {
					@at-root .alpha__item {
						&:hover {}
					}
				}
			`,
		},
		{
			description: 'Allows a group while it is the only declaration owner',
			code: `
				.block {
					&__title,
					&__label {}
				}
			`,
		},
		{
			description: 'Allows selector owners nested inside the original group',
			code: `
				.block {
					&__title,
					&__label {
						&:hover {}

						@media (width > 640px) {
							&:focus-visible {}
						}

						@at-root .theme-dark & {}
					}
				}
			`,
		},
		{
			description: 'Treats complete BEM identities as separate entities',
			code: `
				.block {
					&__item,
					&__item--active {}

					&__item--disabled {}
				}
			`,
		},
		{
			description: 'Ignores unresolved and ambiguous external selectors',
			code: `
				.block {
					&__title,
					&__label {}

					#{$unknown}__title {}
					&__title.foo__title {}
				}
			`,
		},
	],
	reject: [
		{
			description: 'References the independent declaration of a grouped block',
			code: `
				.alpha, .beta {}
				.widget { .alpha {} }
				.alpha {}
			`,
			warnings: [
				{ message: messages.redeclared('.alpha', 3), line: 1, column: 1, endColumn: 7 },
			],
		},
		{
			description: 'Reports a grouped entity and references its later sibling with functional conditions',
			code: `
				.block {
					&__title,
					&__label {}

					&__title:is(:hover, :focus) {}
				}
			`,
			warnings: [
				{
					message: messages.redeclared('.block__title', 5),
					line: 2, column: 2,
					endLine: 2, endColumn: 10,
				},
			],
		},
		{
			description: 'Reports a grouped entity owned in a sibling conditional rule',
			code: `
				.block {
					&__title,
					&__label {}

					@media (width > 640px) {
						&__label {}
					}
				}
			`,
			warnings: [
				{
					message: messages.redeclared('.block__label', 6),
					line: 3, column: 2,
					endLine: 3, endColumn: 10,
				},
			],
		},
		{
			description: 'Reports the grouped branch and references its earlier separate owner',
			code: `
				.block {
					&__title {}

					&__title,
					&__label {}
				}
			`,
			warnings: [
				{
					message: messages.redeclared('.block__title', 2),
					line: 4, column: 2,
					endLine: 4, endColumn: 10,
				},
			],
		},
		{
			description: 'Reports an entity shared by overlapping groups in both groups',
			code: `
				.block {
					&__title,
					&__label {}

					&__label,
					&__icon {}
				}
			`,
			warnings: [
				{
					message: messages.redeclared('.block__label', 5),
					line: 3, column: 2,
					endLine: 3, endColumn: 10,
				},
				{
					message: messages.redeclared('.block__label', 3),
					line: 5, column: 2,
					endLine: 5, endColumn: 10,
				},
			],
		},
		{
			description: 'Reports the repeated complete modifier identity',
			code: `
				.block {
					&__item,
					&__item--active {}

					&__item--active:hover {}
				}
			`,
			warnings: [
				{
					message: messages.redeclared('.block__item--active', 5),
					line: 3, column: 2,
					endLine: 3, endColumn: 17,
				},
			],
		},
	],
});

testRule({
	description: 'Grouped states and modifiers of one block or element',
	config: [true],
	accept: [
		{
			description: 'Allows the base block and a separate state',
			code: `
				.icon {
					color: blue;
					&:hover, &--active { color: red; }
					&:focus-visible { outline: auto; }
				}
			`,
		},
		{
			description: 'Allows several states and a modifier in one group',
			code: `
				.icon {
					&__label {
						&:focus-visible, &:hover, &--active {}
					}
				}
			`,
		},
	],
	reject: [
		{
			description: 'Underlines only the repeated state and references its separate declaration',
			code: `
				.icon {
					&:hover, &--active { color: red; }
					&:focus-visible { outline: auto; }
					&:hover { opacity: .8; }
				}
			`,
			warnings: [
				{ message: messages.redeclared('&:hover', 4), line: 2, column: 2, endColumn: 9 },
			],
		},
		{
			description: 'Matches a later state in the group against its fully resolved selector',
			code: `
				.icon__label {
					&:focus-visible,
					&:hover,
					&--active {}
				}
				.icon__label:hover {}
			`,
			warnings: [
				{ message: messages.redeclared('&:hover', 6), line: 3, column: 2, endColumn: 9 },
			],
		},
		{
			description: 'Reports only the modifier when it also occurs on its own',
			code: `
				.icon {
					&:hover, &--active {}
					&--active {}
				}
			`,
			warnings: [
				{ message: messages.redeclared('&--active', 3), line: 2, column: 11, endColumn: 20 },
			],
		},
		{
			description: 'References a repeated state on the second line of another selector list',
			code: `
				.icon {
					&:hover, &--active {}
					&:focus-visible,
					&:hover {}
				}
			`,
			warnings: [
				{ message: messages.redeclared('&:hover', 4), line: 2, column: 2, endColumn: 9 },
			],
		},
		{
			description: 'Reports each repeated variant in the later list when their order is reversed',
			code: `
				.icon {
					&:hover, &--active {}
					&--active, &:hover {}
				}
			`,
			warnings: [
				{ message: messages.redeclared('&--active', 2), line: 3, column: 2, endColumn: 11 },
				{ message: messages.redeclared('&:hover', 2), line: 3, column: 13, endColumn: 20 },
			],
		},
		{
			description: 'Matches a functional state across differences in selector-list spacing',
			code: `
				.icon {
					&:is(:hover, :focus), &--active {}
					&:is(:hover,:focus) {}
				}
			`,
			warnings: [
				{ message: messages.redeclared('&:is(:hover, :focus)', 3), line: 2, column: 2, endColumn: 22 },
			],
		},
	],
});

testRule({
	description: 'Strict behavior',
	config: [true, { strict: true }],
	accept: [
		{
			description: 'Ignores groups styling other blocks inside a component',
			code: swiperSideEffects,
		},
		{
			description: 'Accepts different states and pseudo-elements of one entity',
			code: `
				.block {
					&__title:hover,
					&__title:is(:hover, :focus),
					&__title:has(.icon, .badge),
					&__title:not(.disabled, .loading) {}

					&__box::before,
					&__box::after {}
				}
			`,
		},
		{
			description: 'Accepts different contexts targeting one entity',
			code: `
				.block__link {
					&:hover,
					.toolbar:hover & {}
				}

				button.block__link[aria-current='true'],
				a.block__link[href] {}
			`,
		},
		{
			description: 'Uses the rightmost compound as the declaration target',
			code: `
				:is(.dark, .light) .block__target,
				.block__other .block__target {}
			`,
		},
		{
			description: 'Uses the most specific entity in a compound',
			code: `
				.block__item.block__item--active,
				.block__item--active:hover {}
			`,
		},
		{
			description: 'Ignores lists without multiple distinct BEM targets',
			code: `
				h1, h2 {}
				.block__title, h2, .block__title:hover {}
			`,
		},
		{
			description: 'Skips functional-only aliases whose BEM target is unknown',
			code: `
				:is(.block__title, .block__label),
				.block__item {}

				:where(.block),
				.block__item {}
			`,
		},
		{
			description: 'Ignores unresolved interpolation and ambiguous targets',
			code: `
				.block {
					#{$unknown}, &__title {}
					&__item.foo__item, &__label {}
				}
			`,
		},
		{
			description: 'Ignores keyframe steps',
			code: `
				.block {
					@keyframes pulse {
						from, to {}
					}
				}
			`,
		},
	],
	reject: [
		{
			description: 'Reports only local targets in a group with an external ancestor and a foreign target',
			code: `
				.widget__body {
					.theme &, .theme &--active, .foreign {}
				}
			`,
			warnings: [
				{ message: messages.grouped('.widget__body--active', '.widget__body'), line: 2, column: 19, endColumn: 28 },
			],
		},
		{
			description: 'Checks independent blocks inside a top-level media query',
			code: `
				@media (hover: hover) {
					.alpha__item, .beta__item, .gamma__item {}
				}
			`,
			warnings: [
				{ message: messages.grouped('.beta__item', '.alpha__item'), line: 2, column: 16, endColumn: 27 },
				{ message: messages.grouped('.gamma__item', '.alpha__item'), line: 2, column: 29, endColumn: 41 },
			],
		},
		{
			description: 'Reports a local modifier grouped with a state of its base block',
			code: `
				.icon {
					&:hover, &--active {}
				}
			`,
			warnings: [
				{ message: messages.grouped('.icon--active', '.icon'), line: 2, column: 11, endColumn: 20 },
			],
		},
		{
			description: 'Reports different BEM elements grouped in one rule',
			code: `
				.block {
					&__title,
					&__table-heading {}
				}
			`,
			warnings: [
				{
					message: messages.grouped('.block__table-heading', '.block__title'),
					line: 3, column: 2,
					endLine: 3, endColumn: 18,
				},
			],
		},
		{
			description: 'Checks direct targets qualified by functional selector lists',
			code: `
				.block:is(.block__title, .block__label),
				.block__item {}

				.block:nth-child(2n of :is(.block__title, .block__label)),
				.block__item {}

				:is(.dark, .light) .block__title,
				.block__label {}
			`,
			warnings: [
				{ message: messages.grouped('.block__item', '.block'), line: 2, column: 1, endColumn: 13 },
				{ message: messages.grouped('.block__item', '.block'), line: 5, column: 1, endColumn: 13 },
				{ message: messages.grouped('.block__label', '.block__title'), line: 8, column: 1, endColumn: 14 },
			],
		},
		{
			description: 'Does not treat parent selector-list expansion as another authored grouping',
			code: `
				.block__item,
				.block__label {
					&--active {}
				}
			`,
			warnings: [
				{
					message: messages.grouped('.block__label', '.block__item'),
					line: 2, column: 1,
					endLine: 2, endColumn: 14,
				},
			],
		},
		{
			description: 'Treats modifiers and modifier values as separate owners',
			code: `
				.block {
					&__item,
					&__item--active,
					&__item--theme_dark,
					&__item--theme_light {}
				}
			`,
			warnings: [
				{
					message: messages.grouped('.block__item--active', '.block__item'),
					line: 3, column: 2,
					endLine: 3, endColumn: 17,
				},
				{
					message: messages.grouped('.block__item--theme_dark', '.block__item'),
					line: 4, column: 2,
					endLine: 4, endColumn: 21,
				},
				{
					message: messages.grouped('.block__item--theme_light', '.block__item'),
					line: 5, column: 2,
					endLine: 5, endColumn: 22,
				},
			],
		},
		{
			description: 'Compares complete identities and reports each later distinct entity once',
			code: `
				.alpha__item,
				.beta__item,
				.alpha__item:hover,
				.gamma__item {}
			`,
			warnings: [
				{
					message: messages.grouped('.beta__item', '.alpha__item'),
					line: 2, column: 1,
					endLine: 2, endColumn: 12,
				},
				{
					message: messages.grouped('.gamma__item', '.alpha__item'),
					line: 4, column: 1,
					endLine: 4, endColumn: 13,
				},
			],
		},
		{
			description: 'Maps escaped class names back to their authored ranges',
			code: `.block__title\\:large, .block__label {}`,
			warnings: [
				{
					message: messages.grouped('.block__label', '.block__title:large'),
					line: 1, column: 23,
					endLine: 1, endColumn: 36,
				},
			],
		},
		{
			description: 'Resolves known Sass variables and selector-list offsets',
			code: `
				.block {
					$b: #{&};

					#{$b}__title,
					#{$b}__label {}
				}
			`,
			warnings: [
				{
					message: messages.grouped('.block__label', '.block__title'),
					line: 5, column: 2,
					endLine: 5, endColumn: 14,
				},
			],
		},
		{
			description: 'Checks selector lists authored in at-root and nest rules',
			code: `
				.block {
					@at-root &__title, &__label {}
					@nest &__icon, &__button {}
				}
			`,
			warnings: [
				{
					message: messages.grouped('.block__label', '.block__title'),
					line: 2, column: 21,
					endLine: 2, endColumn: 29,
				},
				{
					message: messages.grouped('.block__button', '.block__icon'),
					line: 3, column: 17,
					endLine: 3, endColumn: 26,
				},
			],
		},
	],
});

testRule({
	description: 'Custom separators',
	config: [true, {
		separators: {
			element: '--',
			modifier: '_',
			modifierValue: '_',
		},
	}],
	reject: [
		{
			code: `
				.block--title, .block--label {}
				.block--title:hover {}
			`,
			warnings: [
				{
					message: messages.redeclared('.block--title', 2),
					line: 1, column: 1,
					endLine: 1, endColumn: 14,
				},
			],
		},
	],
});

testRule({
	description: 'Custom default message',
	config: [true, {
		messages: {
			redeclared: (entity: string, line: number) => `Separate ${entity} from its group at line ${line}`,
		},
	}],
	reject: [
		{
			code: `
				.block__title, .block__label {}
				.block__title:hover {}
			`,
			warnings: [
				{
					message: `Separate .block__title from its group at line 2 (@morev/bem/no-grouped-entities)`,
					line: 1, column: 1,
					endLine: 1, endColumn: 14,
				},
			],
		},
	],
});

testRule({
	description: 'Custom strict message',
	config: [true, {
		strict: true,
		messages: {
			grouped: (entity: string, owner: string) => `Separate ${entity} from ${owner}`,
		},
	}],
	reject: [
		{
			code: `.block__title, .block__label {}`,
			warnings: [
				{
					message: `Separate .block__label from .block__title (@morev/bem/no-grouped-entities)`,
					line: 1, column: 16,
					endLine: 1, endColumn: 29,
				},
			],
		},
	],
});

testCssRule({
	description: 'Native CSS nesting',
	config: [true],
	accept: [
		{
			description: 'Accepts conditions of one entity',
			codeFilename: 'block.css',
			code: `
				.block__item {
					&:hover,
					.toolbar:hover & {}
				}
			`,
		},
		{
			description: 'Allows a native CSS group while it is the only owner',
			codeFilename: 'block.css',
			code: `
				.block {
					& .block__title,
					& .block__label {}
				}
			`,
		},
	],
	reject: [
		{
			description: 'Reports an entity with another native CSS owner',
			codeFilename: 'block.css',
			code: `
				.block {
					& .block__title,
					& .block__label {}

					& .block__label:hover {}
				}
			`,
			warnings: [
				{
					message: messages.redeclared('.block__label', 5),
					line: 3, column: 4,
					endLine: 3, endColumn: 17,
				},
			],
		},
	],
});
