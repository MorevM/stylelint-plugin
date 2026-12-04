import { tsObject } from '@morev/utils';
import { toAsciiLowerCase } from '#modules/shared';
import type { SecondaryOption } from '../../no-block-properties.types';

type PresetsMap = Record<string, Set<string>>;
type RequiredPerEntity = NonNullable<SecondaryOption['perEntity']>;
type PerEntityItem = RequiredPerEntity[keyof RequiredPerEntity];

const BUILTIN_PRESETS = {
	EXTERNAL_GEOMETRY: new Set([
		'margin',
		'margin-block', 'margin-block-start', 'margin-block-end',
		'margin-inline', 'margin-inline-start', 'margin-inline-end',
		'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
	]),
	CONTEXT_DEPENDENT: new Set([
		'float', 'clear',
		'vertical-align',
		'flex', 'flex-grow', 'flex-shrink', 'flex-basis',
		'grid-area',
		'grid-row', 'grid-row-start', 'grid-row-end',
		'grid-column', 'grid-column-start', 'grid-column-end',
		'place-self', 'align-self', 'justify-self',
		'order',
		'counter-increment', 'counter-set',
		'z-index',
	]),
	POSITIONING: new Set([
		'position',
		'inset',
		'inset-block', 'inset-block-start', 'inset-block-end',
		'inset-inline', 'inset-inline-start', 'inset-inline-end',
		'top', 'right', 'bottom', 'left',
	]),
};

export const getPropertyKey = (property: string): string => {
	if (property.startsWith('--') || property.startsWith('$') || property.includes('#{')) return property;
	return toAsciiLowerCase(property);
};

export const createPropertiesRegistry = (
	secondary: SecondaryOption,
) => {
	const allPresets: PresetsMap = { ...BUILTIN_PRESETS };

	// Merge custom user presets into `allPresets`
	if (secondary.customPresets) {
		for (const [presetName, properties] of tsObject.entries(secondary.customPresets)) {
			allPresets[presetName] = new Set(properties.map((property) => getPropertyKey(property)));
		}
	}

	// Build property-to-preset map for O(1) access
	const propertyToPresetMap = new Map<string, string>();
	for (const [presetName, properties] of tsObject.entries(allPresets)) {
		for (const property of properties) {
			propertyToPresetMap.set(property, presetName);
		}
	}

	const buildDisallowedSet = (options?: PerEntityItem, inherited: Iterable<string> = []) => {
		// TODO[engine:node@>=22]: Use `Set.union` and `Set.difference`
		const disallowedSet = new Set<string>([
			...(options?.disallowProperties ?? []).map((property) => getPropertyKey(property)),
			...(options?.presets ?? []).flatMap(
				(presetName) => [...(allPresets[presetName] ?? [])],
			),
			...inherited,
		]);

		for (const allowed of options?.allowProperties ?? []) {
			disallowedSet.delete(getPropertyKey(allowed));
		}

		return disallowedSet;
	};

	const globalDisallowed = buildDisallowedSet(secondary);
	return {
		disallowedProperties: {
			block: buildDisallowedSet(secondary.perEntity?.block, globalDisallowed),
			modifier: buildDisallowedSet(secondary.perEntity?.modifier, globalDisallowed),
		},
		propertyToPresetMap,
	};
};
