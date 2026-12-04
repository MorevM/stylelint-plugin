<template>
	<div class="rules-list">
		<p class="rules-list__legend">
			<span class="rules-list__wrench" aria-hidden="true"></span>
			Stylelint can fix some violations of this rule with <code>--fix</code>.
		</p>
		<table aria-label="Rules by category">
			<thead>
				<tr>
					<th scope="col">Rule</th>
					<th scope="col" class="rules-list__syntax-heading">Syntax</th>
					<th scope="col" class="rules-list__autofix">Autofix</th>
				</tr>
			</thead>
			<tbody v-for="group in groups" :key="group.category">
				<tr>
					<th scope="rowgroup" colspan="3">{{ group.category }}</th>
				</tr>
				<tr v-for="rule in group.rules" :key="rule.name">
					<th scope="row">
						<a class="rules-list__link" :href="withBase(rule.vitepressLink)">
							{{ rule.name }}
						</a>
						<span class="rules-list__description">{{ rule.description }}</span>
					</th>
					<td>
						<strong v-if="rule.isScssOnly" class="rules-list__syntax-badge">SCSS only</strong>
						<template v-else>CSS, SCSS</template>
					</td>
					<td class="rules-list__autofix">
						<span v-if="rule.fixable" class="rules-list__wrench" aria-hidden="true"></span>
						<span v-else aria-hidden="true">—</span>
						<span class="visually-hidden">{{ rule.fixable ? 'Available' : 'Unavailable' }}</span>
					</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<script setup lang="ts">
	import { withBase } from 'vitepress';
	import { RULE_CATEGORIES, rulesMeta } from '#modules/meta';

	defineOptions({ name: 'rules-list' });

	const groups = RULE_CATEGORIES.map((category) => ({
		category,
		rules: rulesMeta
			.filter((rule) => rule.category === category)
			.sort((a, b) => a.categoryOrder - b.categoryOrder),
	}));
</script>

<style lang="scss" src="./rules-list.scss"></style>
