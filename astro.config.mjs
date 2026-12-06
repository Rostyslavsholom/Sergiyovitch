import { defineConfig } from 'astro/config';

export default defineConfig({
  outDir: process.env.DEMO_MODE === 'true' ? './dist-demo' : './dist',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
