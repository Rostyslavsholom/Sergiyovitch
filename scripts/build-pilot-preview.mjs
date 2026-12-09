// Render the three pilots in an isolated site; production stays on its approved library.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {applyImport,parseArticle} from './content-import.mjs';
const root=process.cwd(),batch=JSON.parse(await fs.readFile('content-inbox/pilot-batch-2026-12-09.json','utf8'));
if(batch.articles.length!==3)throw Error('Expected three pilot articles');
await fs.mkdir('work/pilot-articles',{recursive:true});
const scratch=await fs.mkdtemp(path.join(root,'work/illustrated-pilot-site-'));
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
for(const a of batch.articles){
 const source=path.join(root,'content-inbox',a.bundle),dest=path.join(scratch,'content-inbox',a.bundle);
 const parsed=parseArticle(await fs.readFile(path.join(source,'article.md')));
 if(parsed.data.status==='draft'&&(!parsed.data.reviewReady||parsed.data.editorApproved))throw Error('Draft must be review-ready and unapproved');
 await fs.cp(source,dest,{recursive:true});await applyImport({root:scratch,bundle:a.bundle,update:parsed.data.status==='published'});
}
await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['scripts/astro.mjs','build','--demo'],{cwd:scratch,stdio:'inherit',env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'}});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error('Pilot build failed: '+code)));});
const output=path.join(scratch,'dist-demo'),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cards=batch.articles.map(a=>`<article><a href="/articles/${escape(a.slug)}/"><img src="/media/articles/${escape(a.stableId)}/cover.webp" alt="" width="1600" height="900"><h2>${escape(a.title)}</h2></a><p>${a.characters} знаків основного тексту · ≈${a.minutes} хв із підписами</p><p>Обкладинка та 4 ілюстрації всередині</p></article>`).join('');
await fs.mkdir(path.join(output,'pilot'),{recursive:true});
await fs.writeFile(path.join(output,'pilot/index.html'),`<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>Три нові історії — Сергійович знає</title><style>body{margin:0;background:#f7f5fb;color:#20192d;font:17px/1.65 system-ui}main{max-width:1160px;margin:auto;padding:40px 20px 72px}h1{line-height:1.15;font-size:clamp(2rem,5vw,3rem)}h2{font-size:1.35rem;line-height:1.35}a{color:#7045d2;text-decoration:none}p{max-width:78ch}.stories{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:36px}article{overflow:hidden;border-radius:24px;background:white;border:1px solid #ded6ea}article h2,article p{margin:20px}article img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}:focus-visible{outline:3px solid #7045d2;outline-offset:4px}@media(max-width:800px){.stories{grid-template-columns:1fr}main{padding-top:20px}}</style></head><body><main><p>Сергійович знає · редакційний перегляд</p><h1>Три нові історії</h1><p>Пілот нового формату: приблизно 3500 знаків основної прози, окрема обкладинка й чотири ілюстрації в кожній статті.</p><p>Три пілоти погоджені власником 9 грудня 2026 року. У джерелах і підписах збережені кредити оригіналів; схеми пояснюють механізми й не видаються за вимірювання.</p><div class="stories">${cards}</div><p><a href="/">Переглянути весь сайт</a></p></main></body></html>`);
await fs.writeFile('work/pilot-articles/preview-path.json',JSON.stringify({root:output,articles:63,pilots:3},null,2)+'\n');
console.log('Illustrated pilot preview:',output);
