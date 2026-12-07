import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { stringify } from 'yaml';
import { topics } from './library/topics.mjs';
import { revisions } from './library/revisions.mjs';
import { alts, sourceOverrides, extraSources } from './library/metadata.mjs';
import { applyImport, parseArticle, articleInventory } from './content-import.mjs';
import { readingTime } from '../src/lib/reading-time.ts';

const reviewedOn = '2026-12-07'; // Actual editorial review date; never a publication date.
try { await fs.stat('content-inbox/library-v2.json'); throw new Error('Library v2 exists. Use scripts/prepare-library-v2.mjs; v1 cannot overwrite the expanded edition.'); }
catch(error) { if(error.code!=='ENOENT') throw error; }
const imageEvidence=JSON.parse((await fs.readFile('work/library-image-manifest.json','utf8')).replace(/^\uFEFF/,''));
const hash = text => createHash('sha256').update(text).digest('hex');
const ends = {22:3305,25:3137,34:4912,43:3746,48:4831};
const docs = {};
for (const [key,name] of Object.entries({A:'К_Короткі відео.docx',B:'Короткі відео_ тексти.docx'})) docs[key] = {name,...JSON.parse(await fs.readFile(`work/library-inputs/${name}.json`,'utf8'))};
if (topics.length !== 57 || new Set(topics.map(t=>t.slug)).size !== 57) throw new Error('Expected 57 unique additional topics');
for (const t of topics) {
  if (!revisions[t.number] || !alts[t.number]) throw new Error(`Incomplete editorial record ${t.number}`);
  await fs.stat(`content-inbox/${t.bundle}/cover.webp`);
}
await fs.mkdir('outputs', {recursive:true});
await fs.mkdir('work/library-before-import', {recursive:true});
const before = await articleInventory(process.cwd());
for (const entry of before) {
  const backup = path.join('work/library-before-import',path.basename(entry.path));
  try { await fs.writeFile(backup,entry.bytes,{flag:'wx'}); } catch(e) { if(e.code!=='EEXIST') throw e; }
}
const manifest = [];
const review = [];
for (const t of topics) {
  const [body, originalUrl, originalTitle, changeNote] = revisions[t.number];
  const dir = path.join('content-inbox',t.bundle);
  const source = sourceOverrides[t.number] ?? [originalUrl,originalTitle];
  const references = [source,...(extraSources[t.number]??[])].map(([url,title])=>({title,url}));
  const description = body.split('\n')[0].split(/(?<=[.!?])\s+/)[0];
  const data = {
    stableId:t.stableId,slug:t.slug,title:t.title,description,category:t.category,
    tags:[t.slug,...t.title.replace(/[?«»:]/g,'').split(' ').filter(word=>word.length>5).slice(0,4)],
    coverImage:`/media/articles/${t.stableId}/cover.webp`,coverAlt:alts[t.number],coverWidth:1600,coverHeight:900,
    coverCaption:'Ілюстрацію згенеровано ШІ; це не документальна фотографія.',
    status:'draft',localPreview:true,reviewReady:true,editorApproved:false,factCheckStatus:'verified',
    sourceReferences:references,videoLinks:[],featured:false,editorRank:60-t.number,
    assetCredits:['cover.webp','cover-640.webp','cover-960.webp'].map(file=>({file,credit:'Згенеровано ШІ через вбудований image_gen; ілюстративне зображення.',rightsApproved:false,generated:true,generationTool:'built-in image_gen'})),
  };
  const text=`---\n${stringify(data,{lineWidth:100})}---\n\n${body}\n`;
  await fs.writeFile(path.join(dir,'article.md'),text);
  const end=ends[t.number]??t.end;
  const original=docs[t.doc].paragraphs.filter(p=>p.index>=t.start&&p.index<=end).map(p=>p.text).join('\n\n');
  const provenance={document:docs[t.doc].name,paragraphStart:t.start,paragraphEnd:end,originalSha256:hash(original),reviewedOn,changeNote,ownerApprovalPending:true,sources:references};
  await fs.writeFile(path.join(dir,'review.json'),JSON.stringify(provenance,null,2));
  await fs.writeFile(path.join(dir,'original-excerpt.txt'),original);
  await fs.writeFile(path.join(dir,'images.json'),JSON.stringify({cover:{file:'cover.webp',alt:alts[t.number],width:1600,height:900,generated:true,generationTool:'built-in image_gen',rightsApproved:false,prompt:imageEvidence.find(image=>image.number===t.number)?.prompt}},null,2));
  await applyImport({bundle:t.bundle,replaceDemo:true,update:true});
  manifest.push({bundle:t.bundle,stableId:t.stableId,slug:t.slug});
  review.push({number:t.number,...data,...readingTime(body),provenance,bodySha256:hash(body)});
}
// Preserve owner-approved pilot prose byte-for-byte; record renewed source review.
const pilots=JSON.parse(await fs.readFile('content-inbox/pilots.json','utf8'));
for(const [i,p] of pilots.entries()) {
  const file=path.join('content-inbox',p.bundle,'article.md');
  const article=parseArticle(await fs.readFile(file));
  article.data.factCheckStatus='verified';
  if(i===2) article.data.sourceReferences.push({title:'Belfi et al. (2022) — Involuntary retrieval in music-evoked autobiographical memories',url:'https://pubmed.ncbi.nlm.nih.gov/35278896/'});
  // Idempotent reruns do not accumulate duplicate sources.
  article.data.sourceReferences=article.data.sourceReferences.filter((s,n,a)=>a.findIndex(x=>x.url===s.url)===n);
  await fs.writeFile(file,`---\n${stringify(article.data,{lineWidth:100})}---\n${article.body}`);
  await applyImport({bundle:p.bundle,update:true});
  review.unshift({number:i+1,...article.data,...readingTime(article.body),provenance:{reviewedOn,changeNote:'Затверджену прозу збережено; повторно перевірено наведені факти й джерела.',ownerApprovalPending:false}});
}
// Old placeholder-only demos are preserved as private drafts, not counted as articles.
for(const entry of await articleInventory(process.cwd())) if(entry.data.status==='demo') {
  const data={...entry.data,status:'draft',localPreview:false,editorApproved:false};
  await fs.writeFile(entry.path,`---\n${stringify(data)}---\n${entry.body}`);
}
await fs.writeFile('content-inbox/library.json',JSON.stringify(manifest,null,2));
review.sort((a,b)=>a.number-b.number);
await fs.writeFile('outputs/LIBRARY-60-REVIEW.json',JSON.stringify({reviewedOn,total:review.length,publication:'local drafts only',articles:review},null,2));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rows=review.map(t=>`<tr><td>${t.number}</td><td><a href="http://127.0.0.1:4321/articles/${t.slug}/">${esc(t.title)}</a><br><small>${t.words} слів · ${t.minutes} хв · ${esc(t.category)}</small></td><td>${esc(t.provenance.changeNote)}<br><small>${t.provenance.document?esc(t.provenance.document)+' · абзаци '+t.provenance.paragraphStart+'–'+t.provenance.paragraphEnd:'Пілотний матеріал'}</small></td><td>${t.sourceReferences.map(s=>`<p><a href="${esc(s.url)}">${esc(s.title)}</a></p>`).join('')}</td></tr>`).join('');
await fs.writeFile('outputs/LIBRARY-60-REVIEW.html',`<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Бібліотека 60 — редакційний звіт</title><style>body{font:16px/1.6 system-ui;max-width:1400px;margin:40px auto;padding:20px;color:#202029;background:#faf9fd}table{border-collapse:collapse;width:100%}td,th{padding:16px;text-align:left;vertical-align:top;border-bottom:1px solid #d8d5e1}a{color:#5932a9}small{color:#666}img{width:100%;aspect-ratio:16/9;object-fit:cover}.gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.gallery figure{margin:0}p{max-width:1000px}@media(max-width:700px){.gallery{grid-template-columns:1fr}table{font-size:13px}td{padding:8px}}</style><h1>60 матеріалів для редакційного перегляду</h1><p>Дата перевірки: ${reviewedOn}. 57 нових редакцій за наданими DOCX + 3 пілоти. Оригінали збережено окремо. Публікація в інтернеті не виконувалася. Нові редакції та права на графіку очікують остаточного затвердження власником.</p><p>Перевірка спиралася на матеріали установ, наукові публікації, технічні документи виробників і довідкові джерела. Частина сайтів обмежувала повнотекстовий доступ: для них звірено доступні індексовані фрагменти та додаткові джерела. Статус verified означає виконану редакційну перевірку цієї версії, а не гарантію безпомилковості.</p><p>Не включено партійну агітацію, особисті реакції, рекламні сценарії та незавершені ідеї. Таблиця використовувалася як допоміжний перелік тем; приватні рекламні ставки й показники не перенесено на сайт. Не заявляємо повного аудиту всіх невідібраних матеріалів архіву.</p><p>Різні версії однієї теми об’єднано у вибраний матеріал. У бібліотеці 60 унікальних адрес і текстів. Тести випадкового вибору перевіряють обхід усіх 60 перед повтором.</p><table><thead><tr><th>№</th><th>Матеріал</th><th>Що змінено</th><th>Джерела</th></tr></thead><tbody>${rows}</tbody></table><h2>Обкладинки для перегляду</h2><p>Усі сцени згенеровані ШІ; не є архівними фотографіями, науковими вимірюваннями або доказами подій.</p><div class="gallery">${review.map(t=>`<figure><img src="../content-inbox/${[...pilots,...manifest].find(p=>p.stableId===t.stableId).bundle}/cover.webp" alt="${esc(t.coverAlt)}"><figcaption>${t.number}. ${esc(t.title)}</figcaption></figure>`).join('')}</div></html>`);
console.log(`Prepared ${review.length} reviewed local manuscripts; ${review.reduce((s,t)=>s+t.words,0)} words; production publication remains blocked.`);
