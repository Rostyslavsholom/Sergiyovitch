import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import demoMedia from './scripts/demo-media.mjs';

export default defineConfig({
  integrations: [mdx(), ...(process.env.DEMO_MODE === 'true' ? [demoMedia()] : [])],
  outDir: process.env.DEMO_MODE === 'true' ? './dist-demo' : './dist',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { server: { watch: { ignored: ['**/work/**', '**/outputs/**', '**/dist/**', '**/dist-demo/**'] } } },
});
