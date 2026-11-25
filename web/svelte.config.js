import adapter from '@sveltejs/adapter-static';

process.env.PUBLIC_API_URL = process.env.PUBLIC_API_URL || 'http://localhost:3000';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	compilerOptions: {
		// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
		runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
	},
        kit: {
                adapter: adapter({ fallback: 'index.html' }),
                paths: { base: process.env.BASE_PATH || '' },
                version: { pollInterval: 60000 }
        }
};

export default config;
