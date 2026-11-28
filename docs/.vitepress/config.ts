import { fileURLToPath } from 'node:url';
import Components from 'unplugin-vue-components/vite';
import { defineConfig } from 'vitepress';
import { rulesMeta, scopedRulesMeta } from '../../src/modules/meta/index';
import { annotatedScss } from './annotated-scss';
import { lineHints } from './line-hints';

export default defineConfig({
	srcDir: fileURLToPath(new URL('../..', import.meta.url)),
	title: '@morev/bem-stylelint-plugin',
	description: 'Stylelint rules for BEM and SCSS best practices',
	base: '/bem-stylelint-plugin/',
	markdown: {
		config(md) {
			md.use(annotatedScss);
			md.use(lineHints);
		},
	},
	vite: {
		publicDir: fileURLToPath(new URL('../public', import.meta.url)),
		server: {
			port: 5183,
			strictPort: true,
		},
		plugins: [
			Components({
				dirs: [
					fileURLToPath(new URL('./components', import.meta.url)),
				],
				dts: fileURLToPath(new URL('../components.d.ts', import.meta.url)),
				include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
				extensions: ['vue', 'md'],
			}) as any,
		],
		resolve: {
			alias: {
				'#modules/meta': fileURLToPath(new URL('../../src/modules/meta/index.ts', import.meta.url)),
			},
		},
		css: {
			preprocessorOptions: {
				scss: { api: 'modern-compiler' },
			},
		},
	},

	rewrites: {
		...rulesMeta.reduce<Record<string, string>>((acc, ruleEntry) => {
			acc[ruleEntry.docsPath] = ruleEntry.vitepressPath.slice(1);
			return acc;
		}, {}),
		'docs/:name(.+).md': ':name.md',
	},

	themeConfig: {
		logo: {
			dark: '/logo.svg',
			light: '/logo-light.svg',
		},
		socialLinks: [
			{
				icon: 'github',
				link: 'https://github.com/morevm/bem-stylelint-plugin',
			},
		],
		outline: [2, 3],
		footer: {
			message: 'Released under the MIT License.',
		},
		nav: [
			{ text: 'Rules list', link: '/rules' },
		],
		sidebar: [
			{
				text: 'Guide',
				items: [
					{
						text: 'Installation',
						link: '/guide/installation.md',
					},
					{
						text: 'Usage',
						link: '/guide/usage.md',
					},
				],
			},
			{
				text: 'Rules',
				link: 'rules.md',
				items: scopedRulesMeta.map((scopeEntry) => ({
					text: scopeEntry.label,
					items: scopeEntry.items.map((ruleEntry) => ({
						text: ruleEntry.name,
						link: ruleEntry.vitepressPath,
					})),
				})),
			},
		],
	},
});
