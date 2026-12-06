import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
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
assert.equal(production.length, 21, 'Production must contain no demo article routes');
assert.equal(demo.length, 31, 'Demo must contain all ten article routes');
assert(!production.some(path => /articles[\\/][^\\/]+[\\/]index\.html$/.test(path)), 'Demo article route leaked');
let checkedLinks = 0;
for (const [root, paths] of [['dist', production], ['dist-demo', demo]]) {
  for (const path of paths) {
    const html = await readFile(path, 'utf8');
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${path}: exactly one H1`);
    if (root === 'dist') { assert(!html.includes('/articles/octopus-hearts/'), 'Demo article leaked into production'); assert(!html.includes('demo-009'), 'Demo data leaked into production'); }
    else assert(html.includes('noindex, nofollow'), 'Demo must not be indexed');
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
