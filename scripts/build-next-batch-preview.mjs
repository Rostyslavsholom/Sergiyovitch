// Render pending articles and optional revisions in an isolated site.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {applyImport,parseArticle} from './content-import.mjs';
const root=process.cwd(),batch=JSON.parse(await fs.readFile('content-inbox/next-batch-2026-12-09.json','utf8'));
if(batch.articles.length!==5)throw Error('Expected five reviewed articles');
const revisionDate=process.argv[2];
if(revisionDate&&!/^\d{4}-\d{2}-\d{2}$/.test(revisionDate))throw Error('Use a revision date in YYYY-MM-DD format');
const revisionManifest=revisionDate
 ? JSON.parse(await fs.readFile(path.join('content-inbox','revisions',revisionDate,'manifest.json'),'utf8'))
 : {ownerApprovalPending:true,articles:[]};
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
await fs.mkdir('work/next-batch',{recursive:true});
const scratch=await fs.mkdtemp(path.join(root,'work/editorial-batch-site-'));
for(const name of ['src','public','scripts'])await fs.cp(path.join(root,name),path.join(scratch,name),{recursive:true});
await fs.mkdir(path.join(scratch,'content-inbox'),{recursive:true});
for(const name of ['pilots.json','library.json']){
 const original=JSON.parse(await fs.readFile(path.join(root,'content-inbox',name),'utf8'));
 const manifest=name==='library.json'?[...original,...batch.articles.filter(a=>!original.some(x=>x.stableId===a.stableId)).map(({bundle,stableId,slug})=>({bundle,stableId,slug}))]:original;
 await fs.writeFile(path.join(scratch,'content-inbox',name),JSON.stringify(manifest,null,2));
 for(const {bundle}of original){const source=path.join(root,'content-inbox',bundle),dest=path.join(scratch,'content-inbox',bundle);await fs.mkdir(dest,{recursive:true});for(const file of await fs.readdir(source))if(/\.(webp|svg)$/.test(file))await fs.copyFile(path.join(source,file),path.join(dest,file));}
}
for(const name of ['astro.config.mjs','package.json','tsconfig.json'])await fs.copyFile(path.join(root,name),path.join(scratch,name));
await fs.symlink(path.join(root,'node_modules'),path.join(scratch,'node_modules'),'dir');
for(const revision of revisionManifest.articles){
 if(!/^src\/content\/articles\/[a-z0-9-]+\.md$/.test(revision.canonicalPath)||!/^[0-9]{3}-[a-z0-9-]+$/.test(revision.bundle))throw Error('Invalid revision path');
 const current=await fs.readFile(path.join(root,revision.canonicalPath));
 if(!revisionManifest.ownerApprovalPending){
  if(sha256(current)!==revision.publishedSha256)throw Error(`Published revision drift: ${revision.slug}`);
  continue;
 }
 const original=current;
 const draft=await fs.readFile(path.join(root,'content-inbox','revisions',revisionDate,revision.bundle,'article.md'));
 if(sha256(original)!==revision.originalSha256||sha256(draft)!==revision.manuscriptSha256)throw Error(`Revision drift: ${revision.slug}`);
 const {data}=parseArticle(draft);
 const published=parseArticle(original).data;
 if(data.status!=='draft'||!data.reviewReady||!data.localPreview||data.editorApproved||
    data.stableId!==published.stableId||data.slug!==published.slug||+data.publishedAt!==+published.publishedAt){
  throw Error(`Invalid revision: ${revision.slug}`);
 }
 await fs.writeFile(path.join(scratch,revision.canonicalPath),draft);
}
for(const a of batch.ownerApprovalPending ? batch.articles : []){
 const source=path.join(root,'content-inbox',a.bundle),dest=path.join(scratch,'content-inbox',a.bundle);
 const parsed=parseArticle(await fs.readFile(path.join(source,'article.md')));
 if(parsed.data.status!=='draft'||!parsed.data.reviewReady||parsed.data.editorApproved)throw Error('Only unapproved review-ready drafts');
 await fs.cp(source,dest,{recursive:true});await applyImport({root:scratch,bundle:a.bundle,update:false});
}
await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['scripts/astro.mjs','build','--demo'],{cwd:scratch,stdio:'inherit',env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'}});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error('Pilot build failed: '+code)));});
const output=path.join(scratch,'dist-demo'),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cards=batch.articles.map(a=>`<article><a href="/articles/${escape(a.slug)}/"><img src="/media/articles/${escape(a.stableId)}/cover.webp" alt="" width="1600" height="900"><h2>${escape(a.title)}</h2></a><p>${a.characters} знаків основного тексту · ≈${a.minutes} хв</p><p>Обкладинка та 4 ілюстрації всередині</p></article>`).join('');
const revised=revisionManifest.articles.length ? `<section><h2>Оновлені статті</h2><ul>${revisionManifest.articles.map(a=>`<li><a href="/articles/${escape(a.slug)}/">${escape(a.title)}</a><p>${a.previousCharacters} → ${a.characters} знаків · ≈${a.minutes} хв. ${escape(a.notes)}</p></li>`).join('')}</ul></section>` : '';
await fs.mkdir(path.join(output,'batch'),{recursive:true});
await fs.writeFile(path.join(output,'batch/index.html'),`<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>Редакційний перегляд — Дивослід</title><style>body{margin:0;background:#f7f5fb;color:#20192d;font:17px/1.65 system-ui}main{max-width:1160px;margin:auto;padding:40px 20px 72px}h1{line-height:1.15;font-size:clamp(2rem,5vw,3rem)}h2{font-size:1.35rem;line-height:1.35}a{color:#7045d2;text-decoration:none}p{max-width:78ch}.stories{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:36px}article{overflow:hidden;border-radius:24px;background:white;border:1px solid #ded6ea}article h2,article p{margin:20px}article img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}:focus-visible{outline:3px solid #7045d2;outline-offset:4px}@media(max-width:800px){.stories{grid-template-columns:1fr}main{padding-top:20px}}</style></head><body><main><p>Дивослід · редакційний перегляд</p><h1>П’ять нових історій</h1><p>У кожній історії є джерела, обкладинка і чотири внутрішні ілюстрації.</p><div class="stories">${cards}</div>${revised}<p><a href="/">Переглянути весь сайт</a></p></main></body></html>`);
await fs.writeFile('work/next-batch/preview-path.json',JSON.stringify({root:output,articles:68,drafts:batch.ownerApprovalPending ? batch.articles.length : 0,revisions:revisionManifest.articles.length},null,2)+'\n');
console.log('Editorial batch preview:',output);

const queue=JSON.parse(await fs.readFile('editorial/topic-queue.json','utf8'));
await fs.mkdir(path.join(output,'batch/queue'),{recursive:true});
await fs.writeFile(path.join(output,'batch/queue/index.html'),`<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>Редакційна черга</title><style>body{font:17px/1.65 system-ui;background:#f7f5fb;color:#20192d;margin:0}main{max-width:1000px;margin:auto;padding:32px 20px}a{color:#7045d2}li{margin:0 0 22px}small{display:block;color:#62556f}h1{line-height:1.2}</style></head><body><main><a href="/batch/">До нової добірки</a><h1>Редакційна черга</h1><p>${queue.items.length} тем із RSS, PLOS API та ручного пошуку. П’ять уже підготовлено. Точні збіги джерел/DOI/заголовків позначені; змістові повтори й права перед написанням перевіряємо вручну.</p><p>Ця сторінка для редакційного перегляду. Публікацію матеріалів погоджує власник.</p><ol>${[...queue.items].sort((a,b)=>(a.status==='drafted'?0:1)-(b.status==='drafted'?0:1)).map(x=>`<li><a href="${escape(x.url)}" target="_blank" rel="noopener noreferrer">${escape(x.proposedTitle??x.title)}</a><small>${escape(x.sourceName)} · ${escape(x.status)}${x.duplicateOf?' · повтор опублікованого джерела':''}</small>${x.bundle?`<a href="/articles/${escape(x.bundle.replace(/^\d+-/,''))}/">Переглянути чернетку</a>`:''}</li>`).join('')}</ol></main></body></html>`);
const landing=path.join(output,'batch/index.html');await fs.writeFile(landing,(await fs.readFile(landing,'utf8')).replace('<div class="stories">','<p><a href="/batch/queue/">Переглянути редакційну чергу →</a></p><div class="stories">'));
