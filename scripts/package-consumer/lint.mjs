import assert from 'node:assert/strict';
import stylelint from 'stylelint';

const ruleName = '@morev/bem/order';
const options = {
	code: '.card { color: red; --accent: blue; }',
	codeFilename: 'card.css',
	config: {
		plugins: ['@morev/bem-stylelint-plugin'],
		rules: { [ruleName]: true },
	},
};

const linted = await stylelint.lint({ ...options, fix: false });
const { warnings } = linted.results[0];
assert.equal(warnings.length, 1);
assert.equal(warnings[0].rule, ruleName);
assert.equal(warnings[0].text, 'Expected "--accent" to come before "color". (@morev/bem/order)');

const fixed = await stylelint.lint({ ...options, fix: true });
assert.deepEqual(fixed.results[0].warnings, []);
assert.equal(fixed.code, '.card { --accent: blue; color: red; }');
