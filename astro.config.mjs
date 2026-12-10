import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://shivam-sharma-0.github.io',
  base: process.env.SITE_BASE ?? '/Java-Full-Stack-Prep',
  trailingSlash: 'always',
  build: { format: 'directory' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
