import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fetchTables } from './src/contentful/fetchTables.ts';

const CONTENTFUL_SPACE_ID = '588mdxuy2i5f';
const TABLES_MODULE = 'virtual:contentful-tables';

/**
 * Serves the Contentful tables as a module (`virtual:contentful-tables`).
 * They are fetched once per build or dev-server start, so the access token
 * stays on the build machine and never reaches the browser bundle.
 */
function contentfulTables(accessToken: string | undefined): Plugin {
  const resolvedId = `\0${TABLES_MODULE}`;
  return {
    name: 'contentful-tables',
    resolveId(id) {
      return id === TABLES_MODULE ? resolvedId : undefined;
    },
    async load(id) {
      if (id !== resolvedId) return undefined;
      if (!accessToken) {
        this.error(
          'CONTENTFUL_ACCESS_TOKEN is not set. Copy .env.example to .env and add a Content Delivery API token.',
        );
      }
      const tables = await fetchTables({
        spaceId: CONTENTFUL_SPACE_ID,
        accessToken,
      });
      return `export default ${JSON.stringify(tables)};`;
    },
  };
}

export default defineConfig(({ mode }) => {
  // An empty prefix also reads variables without the VITE_ prefix, from
  // .env files and from the host's environment (Netlify).
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      contentfulTables(env.CONTENTFUL_ACCESS_TOKEN),
    ],
  };
});
