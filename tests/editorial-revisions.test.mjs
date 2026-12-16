import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {parseArticle} from '../scripts/content-import.mjs';
import {articleCharacters} from '../src/lib/article-prose.ts';
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
test('the 60 approved rewrites remain verifiable across later editions',async()=>{
 const dir='content-inbox/revisions/2026-12-08';
 const manifest=JSON.parse(await fs.readFile(`${dir}/manifest.json`,'utf8'));
 assert.equal(manifest.ownerApprovalPending,false);assert.equal(manifest.ownerApproved,true);
 const release=JSON.parse(await fs.readFile(manifest.releaseManifest,'utf8'));assert.equal(release.ownerApproved,true);assert.equal(release.articles.length,60);assert.equal(manifest.articles.length,60);
 assert.equal(new Set(manifest.articles.map(a=>a.stableId)).size,60);
 const refresh=JSON.parse(await fs.readFile('content-inbox/revisions/2026-12-16/manifest.json','utf8'));
 const superseded=new Map(refresh.articles.map(item=>[item.stableId,item.previousPath]));
 for(const item of manifest.articles){
  const published=await fs.readFile(item.canonicalPath),previous=await fs.readFile(item.previousPath),revision=await fs.readFile(`${dir}/${item.bundle}/article.md`);
  const archivedPath=superseded.get(item.stableId);
  const edition=archivedPath ? await fs.readFile(archivedPath) : published;
  assert.equal(hash(previous),item.previousSha256);assert.equal(hash(revision),item.revisionSha256);
  assert.equal(hash(edition),item.publishedSha256);
  const before=parseArticle(previous),after=parseArticle(revision),live=parseArticle(edition);
  assert.equal(live.body,after.body);assert.equal(live.data.status,'published');assert.equal(live.data.editorApproved,true);assert.equal(live.data.localPreview,false);
  assert.deepEqual(published,await fs.readFile(`content-inbox/${item.bundle}/article.md`));
  assert.equal(after.data.status,'draft');assert.equal(after.data.editorApproved,false);assert.equal(after.data.localPreview,true);assert.equal(after.data.reviewReady,true);
  for(const field of ['stableId','slug','publishedAt','sourceReferences','assetCredits','coverImage']){assert.deepEqual(after.data[field],before.data[field],`${item.bundle}: ${field}`);assert.deepEqual(live.data[field],before.data[field],`${item.bundle}: published ${field}`);}
  assert.notEqual(after.body,before.body);assert(articleCharacters(after.body)>=1900,item.bundle);
  assert.equal(articleCharacters(after.body),item.characters);
  assert.deepEqual(after.body.match(/<figure\b[\s\S]*?<\/figure>/g),before.body.match(/<figure\b[\s\S]*?<\/figure>/g),`${item.bundle}: preserve approved figures`);
 }
});
