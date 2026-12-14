import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {parseArticle} from '../scripts/content-import.mjs';
import {articleCharacters} from '../src/lib/article-prose.ts';
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
test('the 60 approved editions and their predecessors remain verifiable after editorial corrections',async()=>{
 const dir='content-inbox/revisions/2026-12-08';
 const manifest=JSON.parse(await fs.readFile(`${dir}/manifest.json`,'utf8'));
 assert.equal(manifest.ownerApprovalPending,false);assert.equal(manifest.ownerApproved,true);
 const release=JSON.parse(await fs.readFile(manifest.releaseManifest,'utf8'));assert.equal(release.ownerApproved,true);assert.equal(release.articles.length,60);assert.equal(manifest.articles.length,60);
 assert.equal(new Set(manifest.articles.map(a=>a.stableId)).size,60);
 for(const item of manifest.articles){
  const published=await fs.readFile(item.canonicalPath),previous=await fs.readFile(item.previousPath),revision=await fs.readFile(`${dir}/${item.bundle}/article.md`);
  assert.equal(hash(previous),item.previousSha256);assert.equal(hash(revision),item.revisionSha256);
  const corrected=item.stableId==='article-octopus';
  const approved=corrected ? await fs.readFile('tests/fixtures/editorial-before-audit/octopus.md') : published;
  assert.equal(hash(approved),item.publishedSha256);
  const before=parseArticle(previous),after=parseArticle(revision),live=parseArticle(published);
  assert.equal(parseArticle(approved).body,after.body);assert.equal(live.data.status,'published');assert.equal(live.data.editorApproved,true);assert.equal(live.data.localPreview,false);
  if(corrected){
   assert(articleCharacters(live.body)>=1900);
   assert(!live.body.includes('Три насоси працюють у спільному колі'));
   assert(live.body.indexOf('circulation.svg')<live.body.indexOf('## Руки'));
  }
  assert.deepEqual(published,await fs.readFile(`content-inbox/${item.bundle}/article.md`));
  assert.equal(after.data.status,'draft');assert.equal(after.data.editorApproved,false);assert.equal(after.data.localPreview,true);assert.equal(after.data.reviewReady,true);
  for(const field of ['stableId','slug','publishedAt','sourceReferences','assetCredits','coverImage']){assert.deepEqual(after.data[field],before.data[field],`${item.bundle}: ${field}`);assert.deepEqual(live.data[field],before.data[field],`${item.bundle}: published ${field}`);}
  assert.notEqual(after.body,before.body);assert(articleCharacters(after.body)>=1900,item.bundle);
  assert.equal(articleCharacters(after.body),item.characters);
  assert.deepEqual(after.body.match(/<figure\b[\s\S]*?<\/figure>/g),before.body.match(/<figure\b[\s\S]*?<\/figure>/g),`${item.bundle}: preserve approved figures`);
 }
});
