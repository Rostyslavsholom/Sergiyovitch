import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {articleInventory,parseArticle,planImport} from '../scripts/content-import.mjs';
import {articleSchema} from '../src/lib/content-schema.ts';
import {isVisibleArticle} from '../src/lib/content-visibility.ts';
import {readingTime} from '../src/lib/reading-time.ts';
import {articleCharacters} from '../src/lib/article-prose.ts';

test('fact-checked drafts can be reviewed locally without claiming owner approval',()=>{
 const data={stableId:'test-review',slug:'test-review',title:'Тест',description:'Тест',category:'science',coverImage:'/cover.webp',coverAlt:'Обкладинка',status:'draft',localPreview:true,editorApproved:false,reviewReady:true,factCheckStatus:'verified',sourceReferences:[{title:'Test source',url:'https://example.com/'}]};
 const parsed=articleSchema.parse(data);
 assert(isVisibleArticle(parsed,true)); assert(!isVisibleArticle(parsed,false)); assert.equal(parsed.editorApproved,false);
 assert.throws(()=>articleSchema.parse({...data,factCheckStatus:'pending'}));
 assert.throws(()=>articleSchema.parse({...data,sourceReferences:[]}));
 assert.throws(()=>articleSchema.parse({...data,status:'published',localPreview:false}));
 assert(!isVisibleArticle({...parsed,factCheckStatus:'pending'},true));
});
test('library has 68 different published stories, complete media and reproducible intake',async()=>{
 const manifest=[...JSON.parse(await readFile('content-inbox/pilots.json','utf8')),...JSON.parse(await readFile('content-inbox/library.json','utf8'))];
 const inventory=await articleInventory(process.cwd());
 const visible=inventory.filter(a=>isVisibleArticle(a.data,true));
 assert.equal(manifest.length,68);assert.equal(visible.length,manifest.length);
 assert.equal(inventory.filter(a=>isVisibleArticle(a.data,false)).length,manifest.length);
 const bodies=new Set();const titles=new Set();let totalWords=0;
 for(const m of manifest){
  const source=await readFile(`content-inbox/${m.bundle}/article.md`);const article=parseArticle(source);
  const live=visible.find(a=>a.data.stableId===m.stableId);assert(live);assert.deepEqual(source,live.bytes);
  assert.equal(article.data.factCheckStatus,'verified');assert(article.data.sourceReferences.length);
  assert(!article.data.author);assert(article.data.publishedAt);assert.equal(article.data.status,'published');assert.equal(article.data.localPreview,false);assert(article.data.assetCredits.every(asset=>asset.rightsApproved));
  const words=readingTime(article.body).words;assert(words>=100,`${m.slug} needs substance`);totalWords+=words;
  const characters=articleCharacters(article.body);assert(characters>=1900,`${m.slug}: ${characters} prose characters`);
  assert(article.body.includes('article-explainer'),`${m.slug}: missing explanatory diagram`);
  assert(article.body.includes('<img '),`${m.slug}: an internal illustration is required in addition to the cover`);
  assert(!article.body.toLowerCase().includes('згенерован'),`${m.slug}: generated-image label remains visible`);
  assert.equal(article.data.editorApproved,true);
  bodies.add(article.body.trim());titles.add(article.data.title);
  const cover=await readFile(`content-inbox/${m.bundle}/cover.webp`);const meta=await sharp(cover).metadata();
  assert.equal(meta.width,1600);assert.equal(meta.height,900);assert.equal(meta.format,'webp');assert(cover.length<300000);
  assert(article.data.coverAlt.length>25);assert(article.data.assetCredits.find(a=>a.file==='cover.webp')?.rightsApproved);
  const plan=await planImport({bundle:m.bundle,update:true});assert(plan.assets.length>=3);
 }
 assert.equal(bodies.size,manifest.length);assert.equal(titles.size,manifest.length);assert(totalWords>=6000);
});
