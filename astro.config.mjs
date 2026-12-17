import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { loadEnv } from 'vite';
import { siteConfig } from './src/lib/site-config.mjs';
import demoMedia from './scripts/demo-media.mjs';
import shop from './scripts/shop.mjs';
import { shopEnabled } from './src/lib/shop-mode.mjs';

const config = siteConfig({...loadEnv(process.argv.includes('dev')?'development':'production',process.cwd(),'PUBLIC_'),...process.env});
export default defineConfig({
  site: config.origin,
  integrations: [mdx(), ...(process.env.DEMO_MODE === 'true' ? [demoMedia()] : []), ...(shopEnabled() ? [shop()] : [])],
  outDir: process.env.DEMO_MODE === 'true' ? './dist-demo' : './dist',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { server: { ...(process.env.RATINGS_DEV_API ? {proxy:{'/api/ratings':process.env.RATINGS_DEV_API}} : {}), watch: { ignored: ['**/work/**', '**/outputs/**', '**/dist/**', '**/dist-demo/**'] } } },
});
