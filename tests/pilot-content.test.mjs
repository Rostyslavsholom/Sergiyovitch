import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {articleSchema} from '../src/lib/content-schema.ts';
import {isVisibleArticle} from '../src/lib/content-visibility.ts';
import {articleInventory,parseArticle,planImport} from '../scripts/content-import.mjs';

test('article author is optional; only explicitly approved drafts can be previewed locally',()=>{
  const data={stableId:'no-author',slug:'no-author',title:'Тест',description:'Перевірка',category:'science',coverImage:'/cover.webp',coverAlt:'Ілюстрація',status:'draft',factCheckStatus:'pending'};
  assert.equal(articleSchema.parse(data).author,undefined);
  assert(!isVisibleArticle(data,true));
  assert(!isVisibleArticle({...data,localPreview:true},true));
  const approved=articleSchema.parse({...data,localPreview:true,editorApproved:true});
  assert(isVisibleArticle(approved,true));
  assert(!isVisibleArticle(approved,false));
  assert.throws(()=>articleSchema.parse({...data,localPreview:true}));
});
test('pilot originals remain archived; expanded drafts require fresh owner approval',async()=>{
  const pilots=JSON.parse(await readFile('content-inbox/pilots.json','utf8'));
  const inventory=await articleInventory(process.cwd());
  const normalize=text=>text.replace(/\s+/g,' ').trim();
  const baselines=JSON.parse(await readFile('scripts/library/pilot-baselines.json','utf8'));
  assert.equal(pilots.length,3);
  for(const pilot of pilots) {
    const dir=join('content-inbox',pilot.bundle);
    const source=await readFile(join(dir,'article.md'));
    const article=parseArticle(source);
    const approved=await readFile(join(dir,'approved-text.md'),'utf8');
    const baseline=baselines.find(entry=>entry.stableId===pilot.stableId);
    assert(baseline);
    const prose=baseline.body.replace(/<figure\b[\s\S]*?<\/figure>/g,'');
    assert.equal(normalize(prose),normalize(approved),'Historical approved manuscript was changed');
    assert(article.body.includes('article-explainer'));
    assert.equal(article.data.author,undefined);
    assert.equal(article.data.publishedAt,undefined);
    assert.equal(article.data.status,'draft');
    assert.equal(article.data.editorApproved,false);
    assert.equal(article.data.reviewReady,true);
    const live=inventory.filter(entry=>entry.data.stableId===pilot.stableId);
    assert.equal(live.length,1);
    assert.deepEqual(live[0].bytes,source,'Inbox and site manuscript differ');
    assert(!inventory.some(entry=>entry.data.slug===pilot.legacySlug));
    const plan=await planImport({bundle:pilot.bundle,update:true});
    assert(plan.assets.length>=4);
  }
});
