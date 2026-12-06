import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, access, rm } from 'node:fs/promises';
import { join, resolve, relative } from 'node:path';
import { stringify } from 'yaml';
import sharp from 'sharp';
import { applyImport, planImport, parseArticle } from '../scripts/content-import.mjs';
import { readingTime } from '../src/lib/reading-time.ts';

const work = resolve('work');
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"><rect width="20" height="10" fill="#8560c7"/></svg>';
export const fixtureData = { stableId: 'qa-probe', slug: 'qa-probe', title: 'Службова перевірка шаблону', description: 'Технічний текст для локального тесту, не стаття.', category: 'science', author: 'Технічний тест', coverImage: '/media/articles/qa-probe/cover.svg', coverAlt: 'Тестовий прямокутник', coverWidth: 20, coverHeight: 10, status: 'draft', factCheckStatus: 'pending', editorApproved: false, sourceReferences: [], assetCredits: [{file:'cover.svg',credit:'Службова геометрія для тесту',rightsApproved:true}] };
export const fixtureBody = '\n## Перевірка\n\nСлужбовий текст для перевірки конвеєра.\n';
export const document = (data, body = fixtureBody) => `---\n${stringify(data)}---\n${body}`;
async function fixture(t, overrides = {}) {
  await mkdir(work, {recursive:true});
  const root = await mkdtemp(join(work, 'pipeline-test-'));
  t.after(async () => { const rel = relative(work, root); assert(rel.startsWith('pipeline-test-') && !rel.includes('..')); await rm(root,{recursive:true,force:true}); });
  await mkdir(join(root,'content-inbox/probe/images'),{recursive:true});
  await writeFile(join(root,'content-inbox/probe/images/cover.svg'), svg);
  const data = {...fixtureData,...overrides};
  await writeFile(join(root,'content-inbox/probe/article.md'),document(data));
  return {root,bundle:'probe',data};
}
test('dry run leaves files unchanged; draft text stays exact and draft media is private', async t => {
  const options=await fixture(t);
  const plan=await planImport(options);
  await assert.rejects(access(plan.target));
  const result=await applyImport(options);
  assert.deepEqual(await readFile(result.target),await readFile(result.source));
  await assert.rejects(access(result.assetDirectory));
  assert.equal(result.body,fixtureBody);
});
test('publication needs real editorial metadata and imports approved media', async t => {
  const options=await fixture(t,{status:'published'});
  await assert.rejects(planImport(options),/Published/);
  const data={...options.data,editorApproved:true,factCheckStatus:'verified',publishedAt:'2026-12-06',sourceReferences:[{title:'Технічний стандарт SVG (лише тест)',url:'https://www.w3.org/TR/SVG2/'}]};
  await writeFile(join(options.root,'content-inbox/probe/article.md'),document(data));
  const plan=await applyImport(options);
  assert.equal(await readFile(join(plan.assetDirectory,'cover.svg'),'utf8'),svg);
  assert.deepEqual(await readFile(plan.target),await readFile(plan.source));
});
test('source conflicts require explicit flags and updates preserve the stable ID', async t => {
  const options=await fixture(t);
  await applyImport(options);
  await assert.rejects(planImport(options),/вже існує/);
  const plan=await applyImport({...options,update:true});
  assert.equal(plan.previous.data.stableId,'qa-probe');
});
test('demo replacement is deliberate and backed up', async t => {
  const options=await fixture(t);
  await mkdir(join(options.root,'src/content/articles'),{recursive:true});
  await writeFile(join(options.root,'src/content/articles/qa-probe.md'),document({...fixtureData,stableId:'old-demo',status:'demo'}));
  await assert.rejects(planImport(options),/вже існує/);
  const result=await applyImport({...options,replaceDemo:true});
  assert.equal(result.previous.data.status,'demo');
});
test('missing assets, unsafe SVG, invalid categories and path escape are rejected', async t => {
  const options=await fixture(t);
  await assert.rejects(planImport({...options,bundle:'../other'}),/назву/);
  await writeFile(join(options.root,'content-inbox/probe/images/cover.svg'),svg.replace('</svg>','<script>alert(1)</script></svg>'));
  await assert.rejects(planImport(options),/SVG/);
  assert.throws(()=>parseArticle(Buffer.from(document({...fixtureData,category:'invalid'}))));
  await writeFile(join(options.root,'content-inbox/probe/images/cover.svg'),svg);
  await writeFile(join(options.root,'content-inbox/probe/article.md'),document({...fixtureData,coverImage:'/media/articles/qa-probe/missing.svg'}));
  await assert.rejects(planImport(options),/Відсутній файл/);
});
test('MDX static content is allowed; executable MDX is rejected',async t=>{
  const options=await fixture(t);
  const source=join(options.root,'content-inbox/probe/article.md');
  await rm(source);
  await writeFile(join(options.root,'content-inbox/probe/article.mdx'),document(fixtureData,'<figure><img src="/media/articles/qa-probe/cover.svg" alt="Прямокутник"/><figcaption>Тестова схема</figcaption></figure>'));
  assert.equal((await planImport(options)).data.slug,'qa-probe');
  await writeFile(join(options.root,'content-inbox/probe/article.mdx'),document(fixtureData,'export const secret = 1;\n{secret}'));
  await assert.rejects(planImport(options),/статичний/);
});
test('reading time counts prose rather than tags, image URLs, code or comments',()=>{
  assert.deepEqual(readingTime('Один [два](https://example.com/a-long-url) ![не рахуємо](/image.svg) <p>три</p><!-- не рахуємо -->\n```js\nconst words = 100;\n```'),{words:3,minutes:1});
  assert.equal(readingTime('слово '.repeat(181)).minutes,2);
  assert.equal(readingTime('<!-- очікується текст -->').words,0);
});
test('approved raster photography formats preserve bytes and dimensions', async t => {
  for (const format of ['png','jpeg','webp','avif']) {
    const file=`cover.${format}`;
    const options=await fixture(t,{status:'published',editorApproved:true,factCheckStatus:'verified',publishedAt:'2026-12-06',sourceReferences:[{title:'Тест формату',url:'https://www.w3.org/'}],coverImage:`/media/articles/qa-probe/${file}`,assetCredits:[{file,credit:'Згенерований прямокутник для тесту формату',rightsApproved:true}]});
    const image=await sharp({create:{width:20,height:10,channels:3,background:'#8560c7'}}).toFormat(format).toBuffer();
    await rm(join(options.root,'content-inbox/probe/images/cover.svg'));
    await writeFile(join(options.root,'content-inbox/probe/images',file),image);
    const imported=await applyImport(options);
    assert.deepEqual(await readFile(join(imported.assetDirectory,file)),image);
  }
});
test('numbered flat image packages are accepted without changing nested compatibility', async t=>{
  const options=await fixture(t);
  const dir=join(options.root,'content-inbox/001-probe');
  await mkdir(dir,{recursive:true});
  await writeFile(join(dir,'cover.svg'),svg);
  await writeFile(join(dir,'article.md'),document(fixtureData));
  await writeFile(join(dir,'images.json'),JSON.stringify({generated:true,editorApproved:false}));
  assert.equal((await planImport({...options,bundle:'001-probe'})).assets.length,1);
});
