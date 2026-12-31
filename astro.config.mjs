// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// `site` is the canonical URL: the sitemap, the canonical tags and the share picture are built from it.
// The site is hosted free on GitHub Pages (abiodunraji.github.io), at the root, so base stays '/'. The domain itself is set in the
// repository's Settings, Pages, Custom domain. A CNAME file does nothing here, because a workflow publishes the site.
export default defineConfig({
  site: 'https://biodunraji.com',
  // Live until the Poster launch: people may still hold this address.
  redirects: { '/cv-python': '/cv/' },
  // /cv/ is a print page marked noindex, so it stays out of the sitemap.
  integrations: [sitemap({ filter: (page) => !/\/cv\/?$/.test(page) })],
  vite: {
    plugins: [tailwindcss()],
  },
});
