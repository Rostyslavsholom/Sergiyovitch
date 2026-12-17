import { createReadStream } from 'node:fs';
import { copyFile, mkdir, stat } from 'node:fs/promises';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Inbox media is never copied into public. This integration runs only in local mode.
export default function demoMedia() {
  const pilots = ['pilots.json', 'library.json'].flatMap(file => {
    try { return JSON.parse(readFileSync(new URL(`../content-inbox/${file}`, import.meta.url), 'utf8')); }
    catch (error) { if (error.code === 'ENOENT' && file === 'library.json') return []; throw error; }
  });
  if (new Set(pilots.map(item => item.stableId)).size !== pilots.length) throw new Error('Duplicate media bundle ID');
  for (const item of pilots) if (!/^\d{3}-[a-z0-9-]+$/.test(item.bundle) || !/^article-[a-z0-9-]+$/.test(item.stableId)) throw new Error('Invalid local media bundle');
  const assets = pilots.flatMap(({ bundle, stableId }) => readdirSync(new URL(`../content-inbox/${bundle}/`, import.meta.url))
    .filter(file => /^[a-z0-9][a-z0-9.-]*\.(webp|svg)$/.test(file))
    .map(file => ({ path: `media/articles/${stableId}/${file}`, source: new URL(`../content-inbox/${bundle}/${file}`, import.meta.url) })));
  const showShop = process.env.SHOP_PREVIEW === 'true';
  if (showShop) {
    const coffeeImages = new URL('../design/coffee-shop/', import.meta.url);
    for (const file of readdirSync(coffeeImages).filter(name => name.endsWith('.webp'))) {
      assets.push({ path: 'shop-media/' + file, source: new URL(file, coffeeImages) });
    }
  }
  return {
    name: 'local-demo-media',
    hooks: {
      'astro:config:setup': ({ updateConfig, injectRoute }) => {
        if (showShop) {
          injectRoute({ pattern: '/shop', entrypoint: './src/shop/preview.astro' });
          injectRoute({ pattern: '/shop/[product]', entrypoint: './src/shop/product.astro' });
        }
        updateConfig({ vite: { plugins: [{
          name: 'local-demo-media',
          configureServer(server) {
            server.middlewares.use(async (req, res, next) => {
              const asset = assets.find(item => `/${item.path}` === req.url?.split('?')[0]);
              if (!asset || !['GET', 'HEAD'].includes(req.method)) return next();
              try {
                const info = await stat(asset.source);
                res.setHeader('Content-Type', asset.path.endsWith('.svg') ? 'image/svg+xml' : 'image/webp');
                res.setHeader('Content-Length', info.size);
                res.setHeader('Cache-Control', 'no-cache');
                if (req.method === 'HEAD') return res.end();
                createReadStream(fileURLToPath(asset.source)).on('error', next).pipe(res);
              } catch (error) { next(error); }
            });
          },
        }] } });
      },
      'astro:build:done': async ({ dir }) => {
        for (const asset of assets) {
          const destination = new URL(asset.path, dir);
          await mkdir(new URL('.', destination), { recursive: true });
          await copyFile(asset.source, destination);
        }
      },
    },
  };
}
