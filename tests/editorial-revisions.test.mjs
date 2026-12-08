import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {parseArticle} from '../scripts/content-import.mjs';
import {articleCharacters} from '../src/lib/article-prose.ts';
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
test('all 60 rewrites are complete pending drafts; approved manuscripts and media stay intact',async()=>{
 const dir='content-inbox/revisions/2026-12-08';
 const manifest=JSON.parse(await fs.readFile(`${dir}/manifest.json`,'utf8'));
 assert.equal(manifest.ownerApprovalPending,true);assert.equal(manifest.articles.length,60);
 assert.equal(new Set(manifest.articles.map(a=>a.stableId)).size,60);
 for(const item of manifest.articles){
  const previous=await fs.readFile(item.canonicalPath),revision=await fs.readFile(`${dir}/${item.bundle}/article.md`);
  assert.equal(hash(previous),item.previousSha256);assert.equal(hash(revision),item.revisionSha256);
  const before=parseArticle(previous),after=parseArticle(revision);
  assert.equal(after.data.status,'draft');assert.equal(after.data.editorApproved,false);assert.equal(after.data.localPreview,true);assert.equal(after.data.reviewReady,true);
  for(const field of ['stableId','slug','publishedAt','sourceReferences','assetCredits','coverImage'])assert.deepEqual(after.data[field],before.data[field],`${item.bundle}: ${field}`);
  assert.notEqual(after.body,before.body);assert(articleCharacters(after.body)>=1900,item.bundle);
  assert.equal(articleCharacters(after.body),item.characters);
  assert.deepEqual(after.body.match(/<figure\b[\s\S]*?<\/figure>/g),before.body.match(/<figure\b[\s\S]*?<\/figure>/g),`${item.bundle}: preserve approved figures`);
 }
});
