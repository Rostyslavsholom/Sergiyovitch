import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { articleInventory, parseArticle, planImport } from '../scripts/content-import.mjs';
import { articleCharacters } from '../src/lib/article-prose.ts';

const hash = data => createHash('sha256').update(data).digest('hex');
const readJson = async path => JSON.parse(await readFile(path, 'utf8'));

test('the approved batch publishes five new illustrated articles with complete provenance', async () => {
  const batch = await readJson('content-inbox/next-batch-2026-12-09.json');
  const release = await readJson(batch.releaseManifest);
  assert.equal(batch.ownerApproved, true);
  assert.equal(batch.ownerApprovalPending, false);
  assert.equal(batch.articles.length, 5);
  assert.equal(release.articles.filter(entry => entry.type === 'new').length, 5);

  const inventory = await articleInventory(process.cwd());
  const categories = new Set();
  for (const item of batch.articles) {
    const dir = 'content-inbox/' + item.bundle;
    const raw = await readFile(dir + '/article.md');
    const { data, body } = parseArticle(raw);
    assert.equal(hash(raw), item.publishedSha256);
    assert.equal(hash(body), item.reviewedBodySha256);
    assert.equal(data.status, 'published');
    assert.equal(data.editorApproved, true);
    assert.equal(data.localPreview, false);
    assert.equal(data.reviewReady, false);
    assert.equal(data.publishedAt.toISOString().slice(0, 10), release.plannedPublicationOn);
    assert.deepEqual(inventory.find(entry => entry.data.stableId === item.stableId).bytes, raw);
    categories.add(data.category);

    assert.equal(articleCharacters(body), item.characters);
    assert(item.characters >= 3000);
    assert.equal((body.match(/<figure\b/g) ?? []).length, 4);
    assert.equal((body.match(/<img\b/g) ?? []).length, 4);

    const rights = await readJson(dir + '/images.json');
    const record = await readJson(dir + '/source-record.json');
    const facts = await readJson(dir + '/fact-check.json');
    assert.equal(rights.assets.length, 7);
    assert.equal(record.ownerApprovalPending, false);
    assert.deepEqual(record.allowedChannels, ['web', 'app']);
    assert(facts.checks.length >= 7);
    assert(facts.checks.every(check => check.status === 'verified-against-source' && check.sourceUrl));
    for (const asset of rights.assets) {
      const publicUrl = 'public/media/articles/' + item.stableId + '/' + asset.file;
      const bytes = await readFile(dir + '/' + asset.file);
      assert.equal(hash(bytes), asset.sha256);
      assert.deepEqual(await readFile(publicUrl), bytes);
      assert(asset.creator && asset.license && asset.rightsApproved);
      const dimensions = await sharp(bytes).metadata();
      assert.equal(dimensions.width, asset.width);
      assert.equal(dimensions.height, asset.height);
      if (asset.file === 'cover.webp') assert(bytes.length < 300000);
    }
    const plan = await planImport({ bundle: item.bundle, update: true });
    assert.equal(plan.assets.length, 7);
  }
  assert.equal(categories.size, 5);
});

test('the six approved revisions are published verbatim with their original identity and credits', async () => {
  const revisions = await readJson('content-inbox/revisions/2026-12-16/manifest.json');
  const release = await readJson(revisions.releaseManifest);
  assert.equal(revisions.ownerApprovalPending, false);
  assert.equal(revisions.articles.length, 6);
  assert.equal(release.articles.filter(entry => entry.type === 'revision').length, 6);
  for (const item of revisions.articles) {
    const [original, approved, published] = await Promise.all(
      [item.previousPath, item.manuscript, item.canonicalPath].map(path => readFile(path)),
    );
    assert.equal(hash(original), item.originalSha256);
    assert.equal(hash(approved), item.manuscriptSha256);
    assert.equal(hash(published), item.publishedSha256);
    const before = parseArticle(original);
    const review = parseArticle(approved);
    const live = parseArticle(published);
    assert.equal(live.body, review.body);
    assert.equal(articleCharacters(live.body), item.characters);
    assert.equal(live.data.status, 'published');
    assert.equal(live.data.editorApproved, true);
    assert.equal(live.data.updatedAt.toISOString().slice(0, 10), release.plannedPublicationOn);
    assert.deepEqual(live.data.sourceReferences, review.data.sourceReferences);
    for (const field of ['stableId', 'slug', 'publishedAt', 'coverImage', 'assetCredits']) {
      assert.deepEqual(live.data[field], before.data[field], item.slug + ': ' + field);
    }
  }
});
