import { createPropertiesRegistry } from './create-properties-registry';

describe(createPropertiesRegistry, () => {
	it('Merges built-in presets and property-to-preset map correctly', () => {
		const registry = createPropertiesRegistry({
			presets: ['EXTERNAL_GEOMETRY', 'CONTEXT_DEPENDENT'],
		});

		expect(registry.propertyToPresetMap.get('margin')).toBe('EXTERNAL_GEOMETRY');
		expect(registry.propertyToPresetMap.get('counter-set')).toBe('CONTEXT_DEPENDENT');
		expect(registry.propertyToPresetMap.get('justify-self')).toBe('CONTEXT_DEPENDENT');
		expect(registry.propertyToPresetMap.get('vertical-align')).toBe('CONTEXT_DEPENDENT');
		expect(registry.propertyToPresetMap.get('z-index')).toBe('CONTEXT_DEPENDENT');
		expect(registry.propertyToPresetMap.has('grid')).toBe(false);

		expect(registry.disallowedProperties.block.has('margin')).toBe(true);
		expect(registry.disallowedProperties.modifier.has('margin')).toBe(true);

		expect(registry.disallowedProperties.block.has('z-index')).toBe(true);
		expect(registry.disallowedProperties.modifier.has('z-index')).toBe(true);
		expect(registry.disallowedProperties.block.has('counter-set')).toBe(true);
		expect(registry.disallowedProperties.block.has('justify-self')).toBe(true);
		expect(registry.disallowedProperties.block.has('vertical-align')).toBe(true);
		expect(registry.disallowedProperties.block.has('grid')).toBe(false);
	});

	it('Merges custom presets into property-to-preset map', () => {
		const registry = createPropertiesRegistry({
			customPresets: {
				CUSTOM: ['foo', 'bar'],
			},
			presets: ['EXTERNAL_GEOMETRY'],
		});

		expect(registry.propertyToPresetMap.get('foo')).toBe('CUSTOM');
		expect(registry.propertyToPresetMap.get('bar')).toBe('CUSTOM');
		expect(registry.propertyToPresetMap.get('margin')).toBe('EXTERNAL_GEOMETRY');
	});

	it('Does not throw in case of unknown preset', () => {
		expect(() => {
			createPropertiesRegistry({
				presets: ['EXTERNAL_GEOMETRY', 'FOO', 'BAR'],
			});
		}).to.not.throw();
	});

	it('Removes globally allowed properties from disallowed set', () => {
		const registry = createPropertiesRegistry({
			presets: ['EXTERNAL_GEOMETRY'],
			allowProperties: ['MARGIN'],
		});

		expect(registry.disallowedProperties.block.has('margin')).toBe(false);
	});

	it('Matches globally disallowed properties using ASCII case folding', () => {
		const registry = createPropertiesRegistry({
			presets: ['EXTERNAL_GEOMETRY'],
			disallowProperties: ['COLOR', 'bloc\u{212A}-size'],
		});

		expect(registry.disallowedProperties.block.has('color')).toBe(true);
		expect(registry.disallowedProperties.block.has('block-size')).toBe(false);
	});

	it('Applies `perEntity` disallow and allow properties correctly', () => {
		const registry = createPropertiesRegistry({
			presets: ['EXTERNAL_GEOMETRY'],
			perEntity: {
				block: {
					disallowProperties: ['foo', 'BAR'],
					allowProperties: ['FOO'],
				},
			},
		});

		expect(registry.disallowedProperties.block.has('foo')).toBe(false);
		expect(registry.disallowedProperties.block.has('bar')).toBe(true);
		expect(registry.disallowedProperties.block.has('margin')).toBe(true);
	});

	it('Handles `undefined` secondary option gracefully', () => {
		const registry = createPropertiesRegistry({});

		expect(registry.disallowedProperties.block.size).toBe(0);
		expect(registry.propertyToPresetMap).toBeInstanceOf(Map);
	});
});
