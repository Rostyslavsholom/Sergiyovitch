// Assemble the three owner-approved manuscripts without rewriting their prose.
// Photos already exist; this script only encodes local WebP files and draws a functional SVG.
import { readFile, writeFile, copyFile, mkdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { stringify } from 'yaml';
import sharp from 'sharp';
import { createHash } from 'node:crypto';

const input = process.argv[2];
if (!input) throw new Error('Pass the owner-approved task file as the only argument.');
try { await access('content-inbox/001-wd40/approved-text.md'); throw new Error('Pilots already integrated. Use content:check/content:import --update; do not re-encode existing photos.'); }
catch(error) { if(error.code !== 'ENOENT') throw error; }
const original = (await readFile(input, 'utf8')).replace(/\r\n/g, '\n');
const sections = original.split(/# СТАТТЯ \d+/).slice(1);
if (sections.length !== 3) throw new Error('Exactly three approved articles are required.');
const pilots = [
  { bundle: '001-wd40', stableId: 'article-wd40', category: 'technology', old: 'wd40', rank: 110,
    end: '## Внутрішня ілюстрація', before: '## Чому не варто використовувати його всюди?',
    sources: [ ['WD-40 Company — Our History','https://wd40company.com/our-company/our-history/'], ['WD-40 — Frequently Asked Questions','https://wd-40.ua/en/faqs'] ] },
  { bundle: '002-octopus', stableId: 'article-octopus', category: 'science', old: 'octopus-hearts', rank: 120,
    end: '## Внутрішня схема', before: '## А що з його мозком?',
    sources: [ ['Smithsonian Ocean','https://ocean.si.edu/ocean-life/invertebrates/octopuses-squids-and-relatives'], ['Natural History Museum','https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html'], ['National Aquarium','https://aqua.org/stories/03-01-2018-otherworldly-octopus'] ] },
  { bundle: '003-music-memory', stableId: 'article-music', category: 'human', old: 'music-memories', rank: 100,
    end: '## Внутрішня фотографія', before: '## Чому спогади настільки яскраві?',
    sources: [ ['Дослідження автобіографічної пам’яті','https://pmc.ncbi.nlm.nih.gov/articles/PMC9059816/'], ['PubMed — дослідження музики та пам’яті','https://pubmed.ncbi.nlm.nih.gov/17965981/'], ['PubMed — дослідження музичної ностальгії','https://pubmed.ncbi.nlm.nih.gov/40083173/'] ] },
];
const hash = text => createHash('sha256').update(text).digest('hex');
const escape = text => text.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const icon = path => `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
// Paths from the installed Lucide icon system (Droplets, ShieldCheck, Wrench, Cog).
const wdDiagram = `<figure class="content-diagram" aria-labelledby="wd-functions-title">
<h3 id="wd-functions-title">Що робить WD-40?</h3>
<ul class="function-grid">
<li>${icon('<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7"/>')}<span>Витіснення вологи</span></li>
<li>${icon('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>')}<span>Захист від корозії</span></li>
<li>${icon('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>')}<span>Послаблення заіржавілих з'єднань</span></li>
<li>${icon('<path d="M11 10.27 7 3.34"/><path d="m11 13.73-4 6.93"/><path d="M12 22v-2"/><path d="M12 2v2"/><path d="M14 12h8"/><path d="m17 20.66-1-1.73"/><path d="m17 3.34-1 1.73"/><path d="M2 12h2"/><path d="m20.66 17-1.73-1"/><path d="m20.66 7-1.73 1"/><path d="m3.34 17 1.73-1"/><path d="m3.34 7 1.73 1"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="8"/>')}<span>Змащування</span></li>
</ul><figcaption>Чотири функції з переліку в затвердженому матеріалі. Піктограми Lucide.</figcaption>
</figure>`;
const musicDiagram = `<figure class="content-diagram" aria-labelledby="music-memory-title">
<h3 id="music-memory-title">Музика і спогади</h3>
<ol class="memory-flow"><li>Знайома мелодія</li><li>Асоціації</li><li>Спогади</li><li>Емоції</li></ol>
<figcaption>Спрощена ілюстрація можливого зв'язку, а не точна послідовність нейробіологічних процесів.</figcaption>
</figure>`;
const circulation = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="620" viewBox="0 0 600 620" role="img" aria-labelledby="title desc">
<title id="title">Кровообіг восьминога</title><desc id="desc">Від тіла кров надходить до двох зябрових сердець паралельно, потім до відповідних зябер, системного серця і назад до тіла. Функціональна схема, не анатомічне розташування.</desc>
<defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0 8 4 0 8" fill="none" stroke="#8560c7" stroke-width="1.5"/></marker></defs>
<rect width="600" height="620" rx="24" fill="#f7f5fb"/>
<g fill="none" stroke="#8560c7" stroke-width="3" marker-end="url(#arrow)"><path d="M300 94v28H150v32"/><path d="M300 122h150v32"/><path d="M150 242v36"/><path d="M450 242v36"/><path d="M150 356v50h150v34"/><path d="M450 356v50H300"/><path d="M300 530v42h270V56H408"/></g>
<g fill="#ede8f5" stroke="#bda8e6" stroke-width="1.5"><rect x="192" y="22" width="216" height="72" rx="18"/><rect x="50" y="158" width="200" height="84" rx="18"/><rect x="350" y="158" width="200" height="84" rx="18"/><rect x="50" y="282" width="200" height="74" rx="18"/><rect x="350" y="282" width="200" height="74" rx="18"/><rect x="192" y="444" width="216" height="86" rx="18"/></g>
<g fill="#20192d" font-family="Arial,sans-serif" font-size="24" text-anchor="middle"><text x="300" y="68">Тіло</text><text x="150" y="192">Зяброве<tspan x="150" dy="30">серце 1</tspan></text><text x="450" y="192">Зяброве<tspan x="450" dy="30">серце 2</tspan></text><text x="150" y="328">Зябра 1</text><text x="450" y="328">Зябра 2</text><text x="300" y="479">Системне<tspan x="300" dy="30">серце</tspan></text></g></svg>`;

const manifest = [];
await mkdir('work/pilot-integration-backups', {recursive:true});
for (let index=0; index<pilots.length; index++) {
  const pilot = pilots[index], section = sections[index];
  const field = label => { const match = section.match(new RegExp(`^${label}: (.+)$`,'m')); if(!match) throw new Error(`Missing ${label}`); return match[1]; };
  const title = field('Title'), slug = field('Slug'), description = field('Description'), seoTitle = field('SEO title');
  const tags = field('Tags').split(',').map(tag=>tag.trim());
  const text = section.split('## Затверджений текст\n\n')[1]?.split(`\n\n${pilot.end}`)[0].trim();
  if (!text || text.includes('## Метадані')) throw new Error('Could not extract approved text.');
  const dir = join('content-inbox',pilot.bundle);
  const alt = [...section.matchAll(/^Alt: (.+)$/gm)].map(match=>match[1]);
  if (alt.length!==2) throw new Error('Exactly two photo alts are required.');
  const credits=[]; const photoManifest=[];
  for (const [photoIndex,file] of ['cover.webp','illustration-01.webp'].entries()) {
    const path = join(dir,file), source=await readFile(path);
    const backup = join('work/pilot-integration-backups',`${pilot.bundle}-${file}`);
    try { await writeFile(backup,source,{flag:'wx'}); } catch(error) {if(error.code!=='EEXIST') throw error;}
    const budget = photoIndex===0?250000:200000;
    let result, quality=84;
    do { result=await sharp(source).webp({quality,effort:6}).toBuffer(); if(result.length<=budget) break; quality-=4; } while(quality>=48);
    if(result.length>budget) throw new Error(`Could not meet image budget: ${path}`);
    await writeFile(path,result);
    photoManifest.push({file,alt:alt[photoIndex],width:1600,height:900,bytes:result.length,quality,generated:true,generationTool:'built-in image_gen'});
    credits.push({file,credit:'Згенеровано ШІ через вбудований image_gen; ілюстративне зображення.',rightsApproved:false,generated:true,generationTool:'built-in image_gen'});
    if(photoIndex===0) for(const width of [640,960]) {
      const variant=`cover-${width}.webp`;
      const bytes=await sharp(source).resize(width).webp({quality:80,effort:6}).toBuffer();
      await writeFile(join(dir,variant),bytes);
      credits.push({file:variant,credit:'Адаптивна версія обкладинки, згенерованої ШІ.',rightsApproved:false,generated:true,generationTool:'built-in image_gen'});
    }
  }
  const prefix = `/media/articles/${pilot.stableId}/`;
  const photo = `<figure data-editorial-insert="photo"><img src="${prefix}illustration-01.webp" alt="${escape(alt[1])}" width="1600" height="900" loading="lazy" decoding="async" /><figcaption>Ілюстрацію згенеровано ШІ; це не документальна фотографія.</figcaption></figure>`;
  let body = text.replace(pilot.before,`${photo}\n\n${pilot.before}`);
  if(index===0) body=body.replace(pilot.before,`${wdDiagram}\n\n${pilot.before}`);
  if(index===1) {
    await writeFile(join(dir,'circulation.svg'),circulation);
    credits.push({file:'circulation.svg',credit:'Програмна функціональна схема за затвердженим завданням; не анатомічна реконструкція.',rightsApproved:false,generated:false});
    const chart=`<figure data-editorial-insert="diagram"><img src="${prefix}circulation.svg" alt="Тіло → два зяброві серця паралельно → відповідні зябра → системне серце → тіло." width="600" height="620" loading="lazy" /><figcaption>Функціональна схема кровообігу. Не показує анатомічного розташування органів.</figcaption></figure>`;
    body=body.replace('## Чому його кров синя?',`${chart}\n\n## Чому його кров синя?`);
  }
  if(index===2) body=body.replace('І ось що цікаво:',`${musicDiagram}\n\nІ ось що цікаво:`);
  const data={stableId:pilot.stableId,slug,title,description,seoTitle,category:pilot.category,tags,coverImage:`${prefix}cover.webp`,coverAlt:alt[0],coverWidth:1600,coverHeight:900,coverCaption:'Ілюстрацію згенеровано ШІ; це не документальна фотографія.',status:'draft',localPreview:true,editorApproved:true,factCheckStatus:'pending',sourceReferences:pilot.sources.map(([title,url])=>({title,url})),videoLinks:[],featured:index===1,editorRank:pilot.rank,assetCredits:credits};
  await writeFile(join(dir,'approved-text.md'),text+'\n');
  await writeFile(join(dir,'article.md'),`---\n${stringify(data)}---\n\n${body}\n`);
  const oldPath=join('src/content/articles',`${pilot.old}.md`);
  await copyFile(oldPath,join('work/pilot-integration-backups',`${pilot.old}.md`));
  await copyFile(join(dir,'article.md'),oldPath);
  const imageMeta=JSON.parse(await readFile(join(dir,'images.json'),'utf8'));
  imageMeta.images=imageMeta.images.map((image,i)=>({...image,...photoManifest[i]}));
  await writeFile(join(dir,'images.json'),JSON.stringify(imageMeta,null,2)+'\n');
  manifest.push({bundle:pilot.bundle,stableId:pilot.stableId,slug,legacySlug:pilot.old,approvedTextSha256:hash(text+'\n'),photos:photoManifest});
}
await writeFile('content-inbox/pilots.json',JSON.stringify(manifest.map(({bundle,stableId,slug,legacySlug})=>({bundle,stableId,slug,legacySlug})),null,2)+'\n');
await mkdir('outputs',{recursive:true});
await writeFile('outputs/pilot-integration-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest,null,2));
