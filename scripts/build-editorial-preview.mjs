// Build pending manuscripts in an isolated copy. The approved library is read-only.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {parse} from 'yaml';
import {articleProse} from '../src/lib/article-prose.ts';
const root=process.cwd(),revisionRoot=path.join(root,'content-inbox/revisions/2026-12-08');
const manifest=JSON.parse(await fs.readFile(path.join(revisionRoot,'manifest.json'),'utf8'));
if(manifest.ownerApprovalPending!==true||manifest.articles.length!==60)throw Error('Expected 60 pending manuscripts');
await fs.mkdir(path.join(root,'work/editorial-v3'),{recursive:true});
const scratch=await fs.mkdtemp(path.join(root,'work/editorial-site-'));
for(const name of ['src','public','scripts'])await fs.cp(path.join(root,name),path.join(scratch,name),{recursive:true});
await fs.mkdir(path.join(scratch,'content-inbox'),{recursive:true});
for(const name of ['pilots.json','library.json']){
 await fs.copyFile(path.join(root,'content-inbox',name),path.join(scratch,'content-inbox',name));
 const bundles=JSON.parse(await fs.readFile(path.join(root,'content-inbox',name),'utf8'));
 for(const {bundle} of bundles){
  const source=path.join(root,'content-inbox',bundle),destination=path.join(scratch,'content-inbox',bundle);
  await fs.mkdir(destination,{recursive:true});
  for(const file of await fs.readdir(source))if(/\.(webp|svg)$/.test(file))await fs.copyFile(path.join(source,file),path.join(destination,file));
 }
}
for(const name of ['astro.config.mjs','package.json','tsconfig.json'])await fs.copyFile(path.join(root,name),path.join(scratch,name));
await fs.symlink(path.join(root,'node_modules'),path.join(scratch,'node_modules'),'dir');
const comparisons=[];
for(const item of manifest.articles){
 const revised=await fs.readFile(path.join(revisionRoot,item.bundle,'article.md'),'utf8');
 const data=parse(revised.match(/^---\n([\s\S]*?)\n---/)[1]);
 if(data.editorApproved||!data.localPreview||data.status!=='draft')throw Error('Revision must remain a preview draft');
 const target=path.join(root,item.canonicalPath);
 const before=await fs.readFile(target,'utf8');
 await fs.writeFile(path.join(scratch,item.canonicalPath),revised);
 comparisons.push({...item,before:before.split('\n---\n')[1],after:revised.split('\n---\n')[1]});
}
await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['scripts/astro.mjs','build','--demo'],{cwd:scratch,stdio:'inherit',env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'}});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error('Review build failed: '+code)));});
const output=path.join(scratch,'dist-demo'),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const proseHtml=body=>body.replace(/<figure\b[\s\S]*?<\/figure>/g,'').split(/\n\s*\n/).map(block=>block.trim()).filter(Boolean).map(block=>block.startsWith('#')?`<h3>${escape(block.replace(/^#+\s*/,''))}</h3>`:`<p>${escape(articleProse(block))}</p>`).join('');
const rows=comparisons.map(a=>`<details><summary>${escape(a.title)} <small>${a.characters} знаків · ≈${a.minutes} хв</small></summary><p><a href="/articles/${escape(a.slug)}/">Прочитати зі зображеннями</a></p><div class="comparison"><section><h2>Попередня редакція</h2>${proseHtml(a.before)}</section><section><h2>Нова редакція</h2>${proseHtml(a.after)}</section></div></details>`).join('');
await fs.mkdir(path.join(output,'review'),{recursive:true});
await fs.writeFile(path.join(output,'review/index.html'),`<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>60 нових редакцій — Сергійович знає</title><style>body{font:17px/1.7 system-ui;background:#f7f5fb;color:#20192d;max-width:1280px;margin:32px auto;padding:20px}a{color:#7045d2}h1{line-height:1.2}details{padding:18px 0;border-bottom:1px solid #ded6ea}summary{cursor:pointer;font-weight:650;padding:8px 0}small{display:block;font-weight:400;color:#6b6278}.comparison{display:grid;grid-template-columns:1fr 1fr;gap:32px}section{min-width:0}h3{font-size:1.1rem}input{display:block;box-sizing:border-box;width:100%;padding:12px;font:inherit;color:inherit;background:#fff;border:1px solid #9584aa;border-radius:10px;margin-top:8px}:focus-visible{outline:3px solid #7045d2;outline-offset:4px}@media(max-width:760px){.comparison{grid-template-columns:1fr}.comparison section:last-child{order:-1}}</style><main><h1>60 історій: нові редакції</h1><p>Чернетки для погодження. Вибери історію, щоб порівняти її з попереднім текстом. На сторінках самого перегляду вже показано нові тексти з ілюстраціями.</p><p><a href="/">Переглянути сайт</a> · <a href="/review/ui-audit/">Аудит UI/UX</a></p><label for="find-story">Знайти історію за назвою<input id="find-story" type="search" autocomplete="off" placeholder="Наприклад, восьминіг…"></label>${rows}</main><script>document.getElementById('find-story').addEventListener('input',event=>{const query=event.target.value.trim().toLocaleLowerCase('uk');for(const item of document.querySelectorAll('details'))item.hidden=!item.querySelector('summary').textContent.toLocaleLowerCase('uk').includes(query);});</script></html>`);
const audit=path.join(root,'docs/ui-ux-audit-v3.html');
try{await fs.mkdir(path.join(output,'review/ui-audit'),{recursive:true});await fs.copyFile(audit,path.join(output,'review/ui-audit/index.html'));}catch(e){if(e.code!=='ENOENT')throw e;}
await fs.cp(path.join(root,'docs/review-assets'),path.join(output,'review/assets'),{recursive:true});
await fs.writeFile(path.join(root,'work/editorial-v3/preview-path.json'),JSON.stringify({root:output,articles:60},null,2));
console.log('Pending-manuscript preview:',output);
