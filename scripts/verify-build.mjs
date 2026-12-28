import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { articleInventory } from './content-import.mjs';
import { isVisibleArticle } from '../src/lib/content-visibility.ts';
import { collections } from '../src/data/collections.ts';
import { siteConfig } from '../src/lib/site-config.mjs';
import { coffeeProducts, productPath } from '../src/data/coffee.ts';
import { shopEnabled } from '../src/lib/shop-mode.mjs';
import { rodovid, rodovidOffer } from '../src/lib/rodovid.mjs';
import { loadEnv } from 'vite';
const releaseEnv = {...loadEnv('production',process.cwd(),'PUBLIC_'),...process.env};
const seoConfig = siteConfig(releaseEnv);
async function files(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await files(path));
    else if (entry.name.endsWith('.html')) result.push(path);
  }
  return result;
}
const production = await files('dist');
const demo = await files('dist-demo');
const inventory = await articleInventory(process.cwd());
const published = inventory.filter(entry => entry.data.status === 'published');
const visibleDemo = inventory.filter(entry => isVisibleArticle(entry.data,true));
const pilots = [...JSON.parse(await readFile('content-inbox/pilots.json','utf8')), ...JSON.parse(await readFile('content-inbox/library.json','utf8'))];
assert.equal(new Set(pilots.map(item=>item.stableId)).size,pilots.length);
assert.deepEqual(pilots.map(item=>item.stableId).sort(),visibleDemo.map(item=>item.data.stableId).sort());
assert(!(await readdir('dist')).includes('demo-media'), 'Preview media must not be included in production');
for (const {bundle,stableId,slug} of pilots) {
  for (const file of await readdir(join('content-inbox',bundle))) {
    if(!/\.(webp|svg)$/.test(file)) continue;
    assert.deepEqual(await readFile(join('dist-demo', 'media/articles', stableId, file)), await readFile(join('content-inbox', bundle, file)), `Preview asset changed: ${bundle}/${file}`);
    const entry = inventory.find(item=>item.data.stableId===stableId);
    if(entry.data.status==='published') assert.deepEqual(await readFile(join('dist','media/articles',stableId,file)),await readFile(join('content-inbox',bundle,file)),`Published asset changed: ${bundle}/${file}`);
    else await assert.rejects(stat(join('dist','media/articles',stableId,file)), 'Draft media must not be public');
  }
  const page=await readFile(join('dist-demo/articles',slug,'index.html'),'utf8');
  assert(!page.includes('Ростислав') && !page.includes('data-author'), 'Article author must not be displayed');
  const entry=inventory.find(item=>item.data.stableId===stableId);
  assert.equal(page.includes('Чернетка · локальний перегляд'),entry.data.status==='draft');
  assert(page.includes('Здивуй мене ще раз'));
  assert(page.includes('article-explainer'));
  assert(!page.includes('Згенерована ілюстрація')&&!page.includes('Ілюстрацію згенеровано')&&!page.includes('вбудований image_gen'));
  assert.equal(page.includes('<time '),Boolean(entry.data.publishedAt));
  assert(/<a[^>]*class="glass-panel next-story"[^>]*href="\/articles\//.test(page),'Entire next-story panel must be a link');
  if(slug==='fuel-nozzle-shutoff') assert(page.includes('nozzle-shutoff.svg'));
}
for (const [root, count] of [['dist', published.length], ['dist-demo', visibleDemo.length]]) {
  const index = JSON.parse(await readFile(join(root, 'pagefind/pagefind-entry.json'), 'utf8'));
  assert.equal(index.languages.uk?.page_count ?? 0, count, `Unexpected Pagefind article count in ${root}`);
}
const servicePages=20+collections.length;
const shopPaths=shopEnabled({...process.env,DEMO_MODE:'false'}) ? ['/shop/',...coffeeProducts.map(productPath)] : [];
assert.equal(production.length, servicePages + published.length + shopPaths.length);
assert.equal(demo.length, servicePages + visibleDemo.length);
const sitemap=await readFile('dist/sitemap.xml','utf8');
const offer = rodovidOffer(releaseEnv);
assert.equal(sitemap.includes('<loc>'+seoConfig.origin+rodovid.path+'</loc>'), Boolean(offer && seoConfig.indexing));
const rodovidPage = join('dist', rodovid.path, 'index.html');
const rodovidThanks = join('dist', rodovid.path, 'dyakuyu', 'index.html');
assert(!sitemap.includes('<loc>'+seoConfig.origin+rodovid.path+'dyakuyu/</loc>'));
for (const path of shopPaths) {
  assert(production.includes(join('dist',path,'index.html')), 'Missing shop route: ' + path);
  assert.equal(sitemap.includes('<loc>'+seoConfig.origin+path+'</loc>'),seoConfig.indexing);
}
for (const [root, entries] of [['dist', published], ['dist-demo', visibleDemo]]) {
  const home = await readFile(join(root, 'index.html'), 'utf8');
  assert(home.includes('class="story-cover"') && home.includes('data-cover-step="-1"') && home.includes('data-cover-step="1"'), 'Missing manual cover navigation');
  const topics = [...home.matchAll(/data-topic="([a-z]+)"/g)].map(match => match[1]);
  assert.equal(new Set(topics).size, 7, 'Missing topic navigation');
  const routes = (await files(join(root,'articles'))).filter(path => /articles[\\/][^\\/]+[\\/]index\.html$/.test(path));
  assert.equal(routes.length, entries.length);
  for (const entry of entries) assert(routes.some(path => path === join(root, 'articles', entry.data.slug, 'index.html')), `Missing article route: ${entry.data.slug}`);
}
let checkedLinks = 0;
for (const [root, paths] of [['dist', production], ['dist-demo', demo]]) {
  for (const path of paths) {
    const html = await readFile(path, 'utf8');
    if (/articles[\\/][^\\/]+[\\/]index\.html$/.test(path)) {
      assert(html.includes('class="reader-hero"') && html.includes('data-font-size'), 'Missing reader controls: ' + path);
    }
    if (root === 'dist') {
      assert(!html.includes('/demo-media/'), 'Preview asset URL leaked into production');
      assert(!html.includes('Чернетка · локальний перегляд')&&!html.includes('Локальний перегляд · чернетки'), 'Draft label in production');
      assert(!html.includes('noindex, nofollow'),'Production must not inherit preview robots');
      const utility = /(?:search|saved)[\\/]index\.html$/.test(path) || path.endsWith('404.html') || path === rodovidThanks || path === rodovidPage && !offer;
      const robots = seoConfig.indexing&&!utility?'index, follow, max-image-preview:large':'noindex, follow';
      assert(html.includes(`name="robots" content="${robots}"`),`Incorrect release indexing: ${path}`);
    }
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${path}: exactly one H1`);
    for (const entry of inventory.filter(entry => !isVisibleArticle(entry.data,root==='dist-demo'))) {
      assert(!html.includes(`/articles/${entry.data.slug}/`), `Hidden article URL leaked: ${entry.data.slug}`);
      assert(!html.includes(`"id":"${entry.data.stableId}"`), `Hidden article data leaked: ${entry.data.stableId}`);
    }
    if (root === 'dist-demo') assert(html.includes('noindex, nofollow'), 'Demo must not be indexed');
    for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) {
      const url = match[1];
      if (url.startsWith('//')) continue;
      const target = join(root, decodeURIComponent(url), url.endsWith('/') ? 'index.html' : '');
      assert((await stat(target)).isFile(), `Broken local link: ${path} -> ${url}`);
      checkedLinks++;
    }
  }
}
console.log(`PASS: ${production.length} production pages, ${demo.length} demo pages, ${checkedLinks} local links/assets. One H1 per page; demos excluded from production and noindex in demo.`);
