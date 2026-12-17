// Builds ONLY a disposable project under work/. Never touches live articles or deploys.
import { mkdtemp, mkdir, writeFile, readFile, cp, copyFile, rm, access } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { stringify } from 'yaml';
import { createIndex, close } from 'pagefind';
import assert from 'node:assert/strict';
import { applyImport } from './content-import.mjs';
const run = promisify(execFile);
const root = resolve('.'), work = join(root, 'work');
await mkdir(work, {recursive:true});
const scratch = await mkdtemp(join(work,'pipeline-build-'));
try {
  // Isolate fixtures from the live library, whether that library is draft or published.
  await cp(join(root,'src'),join(scratch,'src'),{recursive:true,filter:source=>source!==join(root,'src/content/articles')});
  await cp(join(root,'public'),join(scratch,'public'),{recursive:true});
  await mkdir(join(scratch,'scripts'),{recursive:true});
  await copyFile(join(root,'scripts/demo-media.mjs'),join(scratch,'scripts/demo-media.mjs'));
  await copyFile(join(root,'scripts/shop.mjs'),join(scratch,'scripts/shop.mjs'));
  for (const file of ['astro.config.mjs','package.json','tsconfig.json']) await copyFile(join(root,file),join(scratch,file));
  for (const [slug,extension,status] of [['qa-published-md','md','published'],['qa-published-mdx','mdx','published'],['qa-private-draft','md','draft']]) {
    const dir = join(scratch,'content-inbox',slug);
    await mkdir(join(dir,'images'),{recursive:true});
    await writeFile(join(dir,'images/cover.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"><rect width="20" height="10" fill="#8560c7"/></svg>');
    const data = { stableId:slug,slug,title:`Службовий тест ${slug}`,description:'Технічна перевірка, не редакційна стаття.',category:'science',author:'Автоматичний тест',coverImage:`/media/articles/${slug}/cover.svg`,coverAlt:'Тестовий прямокутник',coverWidth:20,coverHeight:10,status,factCheckStatus:'verified',editorApproved:true,publishedAt:'2026-12-06',sourceReferences:[{title:'Специфікація SVG — тест геометричної ілюстрації',url:'https://www.w3.org/TR/SVG2/'}],assetCredits:[{file:'cover.svg',credit:'Тестова геометрія',rightsApproved:true}] };
    const body = `## Перевірка\n\nІнфраструктура приймання контенту. Маркер пошуку: пілототест.\n\n<figure><img src="/media/articles/${slug}/cover.svg" alt="Тестова схема" width="20" height="10"/><figcaption>Тестовий підпис</figcaption></figure>\n\n> **Виділений факт:** службова перевірка формату.\n`;
    const bytes = Buffer.from(`---\n${stringify(data)}---\n\n${body}`);
    await writeFile(join(dir,`article.${extension}`),bytes);
    const imported=await applyImport({root:scratch,bundle:slug});
    assert.deepEqual(await readFile(imported.target),bytes);
  }
  const built=await run(process.execPath,[join(root,'node_modules/astro/bin/astro.mjs'),'build'],{cwd:scratch,env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1',DEMO_MODE:'false',SHOP_ENABLED:'false'},maxBuffer:2*1024*1024});
  assert(built.stdout.includes('Complete!'));
  const catalogue=await readFile(join(scratch,'dist/articles/index.html'),'utf8');
  const category=await readFile(join(scratch,'dist/topics/science/index.html'),'utf8');
  const home=await readFile(join(scratch,'dist/index.html'),'utf8');
  for(const slug of ['qa-published-md','qa-published-mdx']) {
    assert(catalogue.includes(`/articles/${slug}/`));
    assert(category.includes(`/articles/${slug}/`));
    assert(home.includes(`/articles/${slug}/`));
    const html=await readFile(join(scratch,'dist/articles',slug,'index.html'),'utf8');
    assert(html.includes('Тестовий підпис') && html.includes('Виділений факт'));
    assert(!html.includes('Ілюстрація-заглушка'));
    await access(join(scratch,'dist/media/articles',slug,'cover.svg'));
  }
  for(const hidden of ['qa-private-draft','octopus-hearts']) assert(!catalogue.includes(`/articles/${hidden}/`));
  await assert.rejects(access(join(scratch,'dist/articles/qa-private-draft/index.html')));
  await assert.rejects(access(join(scratch,'dist/media/articles/qa-private-draft/cover.svg')));
  const created=await createIndex({forceLanguage:'uk'}); assert(created.index);
  const indexed=await created.index.addDirectory({path:join(scratch,'dist'),glob:'articles/*/index.html'});
  assert.deepEqual(indexed.errors,[]); assert.equal(indexed.page_count,2);
  const output=await created.index.writeFiles({outputPath:join(scratch,'dist/pagefind')}); assert.deepEqual(output.errors,[]);
  const entry=JSON.parse(await readFile(join(scratch,'dist/pagefind/pagefind-entry.json'),'utf8'));
  assert.equal(entry.languages.uk.page_count,2);
  console.log('PASS: exact manuscript bytes; Markdown + MDX build; published articles automatically in catalogue/category/home and Ukrainian Pagefind; private draft text/media excluded. Live content unchanged.');
} catch(error) { if(error.stdout) console.error(error.stdout); if(error.stderr) console.error(error.stderr); throw error; }
finally {
  await close();
  const rel=relative(work,scratch); assert(rel.startsWith('pipeline-build-') && !rel.includes('..'));
  await rm(scratch,{recursive:true,force:true});
}
