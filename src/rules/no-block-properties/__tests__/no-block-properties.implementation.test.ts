import rule from '../no-block-properties';

const { ruleName, messages } = rule;
const testRule = createTestRule({ ruleName, customSyntax: 'postcss-scss' });

testRule({
	description: 'Default options',
	config: [true],
	accept: [
		{
			description: 'No disallowed properties in the component block or its modifiers',
			code: `
				.the-component { color: red; }
				.the-component--modifier { color: red; }
				.the-component--modifier_value { color: red; }
			`,
		},
		{
			description: 'Disallowed property in element or its modifier',
			code: `
				.the-component__element { margin-block-start: 16px; }
				.the-component__element--modifier { margin-block-start: 16px; }
			`,
		},
		{
			description: 'Disallowed property in a side-effect',
			code: `
				.the-component a { margin-block-start: 16px; }
				.the-component .another-component { margin-block-start: 16px; }
				.the-component * { margin-block-start: 16px; }
			`,
		},
		{
			description: 'Side effect applied to its own modifier or element',
			code: `
				.the-component .the-component__element { margin-block-start: 16px; }
				.the-component .the-component--modifier { margin-block-start: 16px; }
			`,
		},
		{
			description: 'Disallowed property in a side-effect using nesting',
			code: `
				.the-component {
					a { margin-block-start: 16px; }
					.another-component { margin-block-start: 16px; }
				}
			`,
		},
		{
			description: 'Disallowed property in pseudo-element',
			code: `
				.the-component::before { margin-block-start: 16px; }
				.the-component--modifier::before { margin-block-start: 16px; }
			`,
		},
		{
			description: 'Multiple blocks without disallowed properties',
			code: `
				.foo-component { color: red; }
				.bar-component--modifier { color: red; }
			`,
		},
		{
			description: 'Non-block element',
			code: `
				.foo-component__item:has(.card) { margin-block-start: 16px; }
			`,
		},
		{
			description: 'Does not report disallowed properties inside SASS control structures and some of CSS at-rules',
			code: `
				.the-component {
				 	@keyframes bounce {
						from { margin-block-start: 0 }
						to { margin-block-start: 24px }
					}

					@page {
						margin: 10mm;
					}

					@mixin foo() {
						margin: 24px;
					}

					@function bar() {
						margin: 24px;
					}
				}
			`,
		},
	],
	reject: [
		{
			description: 'Reports each case variant with its authored spelling and built-in preset',
			code: `
				.card {
					margin: 16px;
					MARGIN: 16px;
					MaRgIn: 16px;
				}
			`,
			warnings: [
				{ message: messages.unexpected('margin', '.card', 'block', 'EXTERNAL_GEOMETRY'), line: 2, column: 2 },
				{ message: messages.unexpected('MARGIN', '.card', 'block', 'EXTERNAL_GEOMETRY'), line: 3, column: 2 },
				{ message: messages.unexpected('MaRgIn', '.card', 'block', 'EXTERNAL_GEOMETRY'), line: 4, column: 2 },
			],
		},
		{
			description: 'Block has a disallowed property',
			code: `
				.the-component { margin-block-start: 16px; }
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 1, column: 18,
					endLine: 1, endColumn: 36,
				},
			],
		},
		{
			description: 'Root-level :pseudo block has a disallowed property',
			code: `
				:is(.the-component) { margin-block-start: 16px; }
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 1, column: 23,
					endLine: 1, endColumn: 41,
				},
			],
		},
		{
			description: 'Multiple blocks have a disallowed property using compound selector',
			code: `
				.foo, .foo--modifier, .bar.bar--modifier {
					margin-block-start: 16px;
				}
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.foo', 'block', 'EXTERNAL_GEOMETRY'),
					line: 2, column: 2,
					endLine: 2, endColumn: 20,
				},
				{
					message: messages.unexpected('margin-block-start', '.foo--modifier', 'modifier', 'EXTERNAL_GEOMETRY'),
					line: 2, column: 2,
					endLine: 2, endColumn: 20,
				},
				{
					message: messages.unexpected('margin-block-start', '.bar', 'block', 'EXTERNAL_GEOMETRY'),
					line: 2, column: 2,
					endLine: 2, endColumn: 20,
				},
				{
					message: messages.unexpected('margin-block-start', '.bar--modifier', 'modifier', 'EXTERNAL_GEOMETRY'),
					line: 2, column: 2,
					endLine: 2, endColumn: 20,
				},
			],
		},
		{
			description: 'Side effect in compound selector is not reported',
			code: `
				.foo, span .bar {
					margin-block-start: 16px;

					&__item {
						margin-block-start: 16px;
					}
				}
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.foo', 'block', 'EXTERNAL_GEOMETRY'),
					line: 2, column: 2,
					endLine: 2, endColumn: 20,
				},
			],
		},
		{
			description: 'Multiple blocks have a disallowed property (plain)',
			code: `
				.foo {
					margin-block-start: 16px;
				}

				.bar {
					margin-block-start: 16px;

					.item {
						margin-block-start: 16px; // this is side-effect
					}
				}
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.foo', 'block', 'EXTERNAL_GEOMETRY'),
					line: 2, column: 2,
					endLine: 2, endColumn: 20,
				},
				{
					message: messages.unexpected('margin-block-start', '.bar', 'block', 'EXTERNAL_GEOMETRY'),
					line: 6, column: 2,
					endLine: 6, endColumn: 20,
				},
			],
		},
		{
			description: 'One of compound selectors has a disallowed property',
			code: `
				.the-component, .foo__element { margin-block-start: 16px; }
				.the-component__element, .foo { margin-block-start: 16px; }
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 1, column: 33,
					endLine: 1, endColumn: 51,
				},
				{
					message: messages.unexpected('margin-block-start', '.foo', 'block', 'EXTERNAL_GEOMETRY'),
					line: 2, column: 33,
					endLine: 2, endColumn: 51,
				},
			],
		},
		{
			description: 'Block modifier has disallowed property',
			code: `
				.the-component {
					&--modifier {
						margin-block-start: 16px;
					}
				}
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.the-component--modifier', 'modifier', 'EXTERNAL_GEOMETRY'),
					line: 3, column: 3,
					endLine: 3, endColumn: 21,
				},
			],
		},
		{
			description: 'Block modifier has an external geometry property inside pseudo-class O_o',
			code: `
				.the-component {
					&:hover {
						margin-block-start: 16px;
					}
				}
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 3, column: 3,
					endLine: 3, endColumn: 21,
				},
			],
		},
		{
			description: 'Block has an external geometry property in at-rule',
			code: `
				.the-component {
					@media (--tablet-portrait) {
						margin-block-start: 16px;
					}

					@include responsive('xs') {
						margin-block-start: 16px;
					}

					@layer components {
						@media (--tablet-portrait) {
							margin-block-start: 16px;
						}
					}
				}
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 3, column: 3,
					endLine: 3, endColumn: 21,
				},
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 7, column: 3,
					endLine: 7, endColumn: 21,
				},
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 12, column: 4,
					endLine: 12, endColumn: 22,
				},
			],
		},
	],
});

testRule({
	description: '`CONTEXT_DEPENDENT` preset',
	config: [true, { presets: ['CONTEXT_DEPENDENT'] }],
	accept: [
		{
			description: 'Block uses the grid container shorthand',
			code: `
				.the-component { grid: none; }
			`,
		},
	],
	reject: [
		{
			description: 'Block has a context-dependent property',
			code: `
				.the-component { vertical-align: middle; }
			`,
			warnings: [
				{
					message: messages.unexpected('vertical-align', '.the-component', 'block', 'CONTEXT_DEPENDENT'),
					line: 1, column: 18,
					endLine: 1, endColumn: 32,
				},
			],
		},
	],
});

testRule({
	description: '`ignoreBlocks` option',
	config: [true, { ignoreBlocks: ['swiper-*', /.*legacy.*/] }],
	accept: [
		{
			description: 'Does not report ignored blocks',
			code: `
				.swiper-slide { margin-block-start: 16px; }
				.foo-legacy-component { margin-block-start: 16px; }
				.legacy-component { margin-block-start: 16px; }
			`,
		},
	],
	reject: [
		{
			description: 'Still reports non-ignored ones',
			code: `
				.the-component { margin-block-start: 16px; }
			`,
			warnings: [
				{
					message: messages.unexpected('margin-block-start', '.the-component', 'block', 'EXTERNAL_GEOMETRY'),
					line: 1, column: 18,
					endLine: 1, endColumn: 36,
				},
			],
		},
	],
});

testRule({
	description: '`messages` option',
	config: [true, {
		presets: ['FOO', 'EXTERNAL_GEOMETRY'],
		customPresets: {
			FOO: ['COLOR'],
		},
		disallowProperties: ['width'],
		messages: {
			unexpected: (property: string, selector: string, context: string, preset: string | undefined) =>
				[property, selector, context, preset].filter(Boolean).join(':'),
		},
	}],
	reject: [
		{
			description: 'Passes the original property name and the matching custom preset to the callback',
			code: '.card { Color: red; }',
			warnings: [
				{ message: 'Color:.card:block:FOO (@morev/bem/no-block-properties)', line: 1, column: 9 },
			],
		},
		{
			description: 'Reports with user-defined message',
			code: `
				.the-component { margin-block-start: 16px; }
				.the-component--modifier { width: 16px; }
			`,
			warnings: [
				{
					message: 'margin-block-start:.the-component:block:EXTERNAL_GEOMETRY (@morev/bem/no-block-properties)',
					line: 1, column: 18,
					endLine: 1, endColumn: 36,
				},
				{
					message: 'width:.the-component--modifier:modifier (@morev/bem/no-block-properties)',
					line: 2, column: 28,
					endLine: 2, endColumn: 33,
				},
			],
		},
	],
});

testRule({
	description: 'Custom property names',
	config: [true, { disallowProperties: ['--Gap'] }],
	reject: [
		{
			description: 'Restricts only the exact spelling of the custom property',
			code: `
				.card {
					--gap: 0;
					--Gap: 0;
				}
			`,
			warnings: [
				{ message: messages.unexpected('--Gap', '.card', 'block', undefined), line: 3, column: 2 },
			],
		},
	],
});
