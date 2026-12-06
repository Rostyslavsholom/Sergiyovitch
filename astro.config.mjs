import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  integrations: [mdx()],
  outDir: process.env.DEMO_MODE === 'true' ? './dist-demo' : './dist',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
