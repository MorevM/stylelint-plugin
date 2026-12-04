/**
 * Folds ASCII uppercase letters for case-insensitive CSS name comparisons.
 *
 * @param   value   Authored CSS identifier.
 *
 * @returns         The identifier with only A–Z converted to lowercase.
 */
export const toAsciiLowerCase = (value: string): string => {
	return value.replaceAll(/[A-Z]/gu, (letter) => letter.toLowerCase());
};
