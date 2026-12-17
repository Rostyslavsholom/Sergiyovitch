import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises';

export default function shop() {
  const images = new URL('../design/coffee-shop/', import.meta.url);
  const media = async () => (await readdir(images)).filter(file => file.endsWith('.webp'));
  return {
    name: 'dyvoslid-shop',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        injectRoute({ pattern: '/shop', entrypoint: './src/shop/preview.astro' });
        injectRoute({ pattern: '/shop/[product]', entrypoint: './src/shop/product.astro' });
      },
      'astro:server:setup': async ({ server }) => {
        const files = new Map((await media()).map(file => ['/shop-media/' + file, new URL(file, images)]));
        server.middlewares.use(async (req, res, next) => {
          const image = files.get(req.url?.split('?')[0]);
          if (!image || !['GET', 'HEAD'].includes(req.method)) return next();
          try {
            const bytes = await readFile(image);
            res.setHeader('Content-Type', 'image/webp');
            res.setHeader('Content-Length', bytes.length);
            res.end(req.method === 'HEAD' ? undefined : bytes);
          } catch (error) {
            next(error);
          }
        });
      },
      'astro:build:done': async ({ dir }) => {
        const output = new URL('shop-media/', dir);
        await mkdir(output, { recursive: true });
        const files = await media();
        await Promise.all(files.map(file => copyFile(new URL(file, images), new URL(file, output))));
      },
    },
  };
}
