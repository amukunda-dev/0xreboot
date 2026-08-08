// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Production domain. Drives sitemap URLs and the canonical/OG absolute URLs
  // built in Seo.astro. NOTE: this is only a config value — the Cloudflare
  // custom domain for 0xreboot.com must be wired up and resolving separately
  // before these URLs are correct in production.
  site: 'https://0xreboot.com',
  integrations: [mdx(), sitemap()],
});
