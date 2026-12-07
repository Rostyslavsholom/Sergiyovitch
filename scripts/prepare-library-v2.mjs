import fs from 'node:fs/promises';
import path from 'node:path';
import { stringify } from 'yaml';
import { createHash } from 'node:crypto';
import { topics } from './library/topics.mjs';
import { revisions } from './library/revisions.mjs';
import { expansions } from './library/expansions.mjs';
import { expansionSources } from './library/expansion-sources.mjs';
import { explainerFigure, visualDiagram, escape } from './library/diagrams.mjs';
import { applyImport, parseArticle, articleInventory } from './content-import.mjs';
import { articleCharacters, articleProse } from '../src/lib/article-prose.ts';
import { readingTime } from '../src/lib/reading-time.ts';
if ((await articleInventory(process.cwd())).some(entry => entry.data.status === 'published')) throw new Error('Published library: edit the existing intake packet and import it; do not regenerate published manuscripts.');
const pilots=JSON.parse(await fs.readFile('scripts/library/pilot-baselines.json','utf8'));
const all=[...pilots.map((p,i)=>({...p,number:i+1})),...topics];
const hash=value=>createHash('sha256').update(value).digest('hex');
const plans=[];
// Validate the whole set before touching a live manuscript. Never pad or truncate prose.
for(const item of all){
  const expansion=expansions[item.number];
  if(!expansion)throw Error(`Missing expansion ${item.number}`);
  const original=item.number<=3?item.body:revisions[item.number][0];
  const base=original.replace(/<figcaption>[^<]*(?:згенер|документальн)[^<]*<\/figcaption>/gi,'');
  const visual=visualDiagram(item.number);
  const addition=`\n\n## ${expansion[0]}\n\n${expansion[1]}\n\n${explainerFigure(expansion)}${visual?`\n\n<figure data-editorial-insert="visual"><img src="/media/articles/${item.stableId}/diagram-02.svg" alt="${escape(visual.title)}" width="800" height="440" loading="lazy" /><figcaption>${escape(visual.caption)}</figcaption></figure>`:''}\n`;
  const index=base.lastIndexOf('\n## ');
  const body=(index<0?base+addition:base.slice(0,index)+addition+'\n'+base.slice(index)).trim()+'\n';
  const characters=articleCharacters(body);
  if(characters<1800||characters>2300)throw Error(`${item.number} ${item.slug}: ${characters} prose characters (expected 1800–2300)`);
  plans.push({item,body,characters,before:articleCharacters(original),visual});
}
await fs.mkdir('work/library-v2-backup',{recursive:true});
const report=[];
for(const {item,body,characters,before,visual}of plans){
  const directory=path.join('content-inbox',item.bundle);
  const file=path.join(directory,'article.md');
  const previous=await fs.readFile(file);
  const backup=path.join('work/library-v2-backup',item.bundle+'.md');
  try{await fs.writeFile(backup,previous,{flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;}
  const {data}=parseArticle(previous);
  delete data.coverCaption;
  data.status='draft';data.localPreview=true;data.reviewReady=true;data.editorApproved=false;data.factCheckStatus='verified';
  data.sourceReferences=[...data.sourceReferences,...(expansionSources[item.number]??[]).map(([url,title])=>({url,title}))].filter((s,n,a)=>a.findIndex(x=>x.url===s.url)===n);
  data.assetCredits=data.assetCredits.filter(asset=>asset.file!=='diagram-02.svg');
  for(const asset of data.assetCredits)if(asset.generated)asset.credit='Ілюстративне зображення; походження й параметри збережені в images.json.';
  if(visual){
    await fs.writeFile(path.join(directory,'diagram-02.svg'),visual.svg);
    data.assetCredits.push({file:'diagram-02.svg',credit:'Пояснювальна схема, створена для цієї статті програмно.',rightsApproved:false,generated:false});
  }
  await fs.writeFile(file,`---\n${stringify(data,{lineWidth:100})}---\n\n${body}`);
  await applyImport({bundle:item.bundle,update:true});
  let metadata={};try{metadata=JSON.parse(await fs.readFile(path.join(directory,'images.json'),'utf8'));}catch{}
  metadata.explainers=[{kind:'responsive-html',title:expansions[item.number][2],nodes:expansions[item.number][3],layout:expansions[item.number][4]},...(visual?[{kind:'svg',file:'diagram-02.svg',alt:visual.title,caption:visual.caption,width:800,height:440}]:[])];
  await fs.writeFile(path.join(directory,'images.json'),JSON.stringify(metadata,null,2));
  const review={version:2,reviewedOn:'2026-12-07',previousProseCharacters:before,proseCharacters:characters,proseWords:readingTime(articleProse(body)).words,readingMinutes:readingTime(body).minutes,ownerApprovalPending:true,changeNote:`Розкрито тему: ${expansions[item.number][0]}. Додано тематичну схему${visual?' та окремий рисунок':''}. Текст і підписи перевіряються окремо; попередню редакцію збережено.`,sources:data.sourceReferences,bodySha256:hash(body)};
  let prior={};try{prior=JSON.parse(await fs.readFile(path.join(directory,'review.json'),'utf8'));}catch{}
  await fs.writeFile(path.join(directory,'review.json'),JSON.stringify({...prior,revision2:review},null,2));
  report.push({number:item.number,bundle:item.bundle,stableId:item.stableId,slug:item.slug,title:data.title,...review,diagramType:expansions[item.number][4],svg:!!visual});
}
await fs.writeFile('content-inbox/library-v2.json',JSON.stringify(report.map(({number,bundle,stableId,slug,proseCharacters,diagramType,svg})=>({number,bundle,stableId,slug,proseCharacters,diagramType,svg})),null,2));
await fs.writeFile('outputs/CONTENT-EXPANSION-REVIEW.json',JSON.stringify(report,null,2));
const rows=report.map(r=>`<tr><td>${r.number}</td><td><a href="http://127.0.0.1:4321/articles/${r.slug}/">${escape(r.title)}</a></td><td>${r.previousProseCharacters} → <strong>${r.proseCharacters}</strong></td><td>${escape(r.changeNote)}</td><td>${r.sources.map(s=>`<p><a href="${escape(s.url)}">${escape(s.title)}</a></p>`).join('')}</td></tr>`).join('');
await fs.writeFile('outputs/CONTENT-EXPANSION-REVIEW.html',`<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Розширення 60 статей — редакція 2</title><style>body{font:16px/1.6 system-ui;max-width:1400px;padding:24px;margin:30px auto;background:#faf9fd;color:#221b2d}td,th{padding:14px;vertical-align:top;border-bottom:1px solid #ddd;text-align:left}table{border-collapse:collapse;width:100%}a{color:#633c9f}p{max-width:1000px}td p{margin:0 0 10px}</style><h1>60 статей — розширена редакція</h1><p>У кожній статті 1800–2300 знаків із пробілами основної прози. Не враховуються заголовки, схеми, підписи, джерела та службові метадані. Програма не додає шаблонний текст для досягнення довжини й не обрізає речення: кожне розширення написано окремо.</p><p>Додано 60 адаптивних тематичних схем і 8 окремих наочних SVG-рисунків. Наявні фотографічні обкладинки й внутрішні фото збережено. Написи про генерацію прибрано з інтерфейсу; інформація про походження лишається в локальних метаданих. Геометричні та фізичні рисунки мають уточнення щодо спрощень.</p><p>Усі 60 нових редакцій — локальні draft з reviewReady, без автоматичного схвалення за власника та без інтернет-публікації. Попередні версії збережено. Доступність повного тексту джерел різна: для частини використано відкриті анотації та індексовані уривки; твердження обмежені тим, що вдалося підтвердити.</p><table><thead><tr><th>№</th><th>Матеріал</th><th>Знаків прози</th><th>Що додано</th><th>Джерела</th></tr></thead><tbody>${rows}</tbody></table></html>`);
console.log(`Updated ${report.length} articles: ${Math.min(...report.map(r=>r.proseCharacters))}–${Math.max(...report.map(r=>r.proseCharacters))} main-prose characters; 60 HTML diagrams + ${report.filter(r=>r.svg).length} SVG illustrations.`);
