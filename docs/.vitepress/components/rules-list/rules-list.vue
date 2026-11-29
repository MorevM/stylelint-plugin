<template>
	<div class="rules-list">
		<table>
			<tbody>
				<tr v-for="rule in rulesMeta" :key="rule.name">
					<td class="rules-list__column rules-list__column--name">
						<a :href="withBase(rule.vitepressLink)">
							<code>{{ rule.name }}</code>
						</a>
					</td>
					<td>{{ rule.description }}</td>
					<td>
						<span v-if="rule.fixable" title="This rule has an auto-fix">🔧</span>
					</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<script setup lang="ts">
	import { withBase } from 'vitepress';
	import { rulesMeta } from '#modules/meta';

	defineOptions({ name: 'rules-list' });
</script>

<style lang="scss" src="./rules-list.scss"></style>
