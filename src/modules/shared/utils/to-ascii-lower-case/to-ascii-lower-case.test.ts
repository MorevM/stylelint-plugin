import { toAsciiLowerCase } from './to-ascii-lower-case';

describe(toAsciiLowerCase, () => {
	it('Lowercases ASCII letters in a mixed-case identifier', () => {
		expect(toAsciiLowerCase('Z-Index-2')).toBe('z-index-2');
	});

	it('Preserves non-ASCII uppercase letters', () => {
		expect(toAsciiLowerCase('É-K-Z')).toBe('É-K-z');
	});
});
