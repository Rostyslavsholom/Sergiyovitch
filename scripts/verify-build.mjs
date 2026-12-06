import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { articleInventory } from './content-import.mjs';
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
const visibleDemo = inventory.filter(entry => entry.data.status !== 'draft');
for (const [root, count] of [['dist', published.length], ['dist-demo', visibleDemo.length]]) {
  const index = JSON.parse(await readFile(join(root, 'pagefind/pagefind-entry.json'), 'utf8'));
  assert.equal(index.languages.uk?.page_count ?? 0, count, `Unexpected Pagefind article count in ${root}`);
}
assert.equal(production.length, 21 + published.length);
assert.equal(demo.length, 21 + visibleDemo.length);
for (const [root, entries] of [['dist', published], ['dist-demo', visibleDemo]]) {
  const routes = (await files(join(root,'articles'))).filter(path => /articles[\\/][^\\/]+[\\/]index\.html$/.test(path));
  assert.equal(routes.length, entries.length);
  for (const entry of entries) assert(routes.some(path => path === join(root, 'articles', entry.data.slug, 'index.html')), `Missing article route: ${entry.data.slug}`);
}
let checkedLinks = 0;
for (const [root, paths] of [['dist', production], ['dist-demo', demo]]) {
  for (const path of paths) {
    const html = await readFile(path, 'utf8');
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${path}: exactly one H1`);
    for (const entry of inventory.filter(entry => entry.data.status === 'draft' || (root === 'dist' && entry.data.status === 'demo'))) {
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
