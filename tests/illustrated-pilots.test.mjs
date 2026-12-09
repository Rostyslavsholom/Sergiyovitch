import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import sharp from 'sharp';
import {articleInventory,parseArticle,planImport} from '../scripts/content-import.mjs';
import {articleCharacters} from '../src/lib/article-prose.ts';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
test('three illustrated pilots are approved in production with complete licensed media and review metadata',async()=>{
 const batch=JSON.parse(await fs.readFile('content-inbox/pilot-batch-2026-12-09.json','utf8'));
 assert.equal(batch.ownerApprovalPending,false);assert.equal(batch.articles.length,3);
 const inventory=await articleInventory(process.cwd());assert.equal(inventory.filter(x=>x.data.status==='published').length,63);
 for(const a of batch.articles){
  const dir=`content-inbox/${a.bundle}`,raw=await fs.readFile(dir+'/article.md'),article=parseArticle(raw);
  assert.equal(hash(raw),a.publishedSha256);assert.equal(article.data.status,'published');assert.equal(article.data.editorApproved,true);assert.equal(article.data.localPreview,false);assert.equal(article.data.reviewReady,false);assert.equal(new Date(article.data.publishedAt).toISOString().slice(0,10),'2026-12-09');
  assert(inventory.some(x=>x.data.stableId===a.stableId||x.data.slug===a.slug));
  assert.equal(hash(Buffer.from(article.body)),a.reviewedBodySha256);
  const length=articleCharacters(article.body);assert(length>=3200&&length<=4000);assert.equal(length,a.characters);
  assert.equal((article.body.match(/<figure\b/g)||[]).length,4);assert.equal((article.body.match(/<img\b/g)||[]).length,4);
  const rights=JSON.parse(await fs.readFile(dir+'/images.json','utf8')),record=JSON.parse(await fs.readFile(dir+'/source-record.json','utf8'));
  assert.equal(rights.assets.length,7);assert.equal(rights.assets.filter(x=>x.file.endsWith('.svg')).length,3);assert.deepEqual(record.allowedChannels,['web','app']);assert.equal(record.ownerApprovalPending,false);
  for(const asset of rights.assets){const bytes=await fs.readFile(dir+'/'+asset.file);assert.equal(hash(bytes),asset.sha256);assert(asset.license&&asset.creator);assert.equal(asset.rightsApproved,true);const dimensions=await sharp(bytes).metadata();assert.equal(dimensions.width,asset.width);assert.equal(dimensions.height,asset.height);if(!asset.file.endsWith('.svg'))assert(asset.sourceUrl&&asset.licenseUrl);}
  const plan=await planImport({bundle:a.bundle,update:true});assert.equal(plan.assets.length,7);assert.equal(plan.data.editorApproved,true);
 }
});
