import {test} from 'node:test';import assert from 'node:assert/strict';
import {siteConfig,publicSiteUrl,temporarySiteUrl} from '../src/lib/site-config.mjs';
import {seoForPage,jsonLd} from '../src/lib/seo.mjs';
import {sitemapXml,robotsText} from '../src/lib/crawl-policy.mjs';
import {articleSeo} from '../src/data/article-seo.mjs';
import {articleInventory} from '../scripts/content-import.mjs';
import {get} from 'node:http';
import {createApp} from '../server/app.mjs';
import {siteName} from '../src/data/brand.mjs';
const config=siteConfig({PUBLIC_SITE_URL:'https://atlas.example',PUBLIC_INDEXING_ENABLED:'true'});
const temporaryConfig=siteConfig({PUBLIC_SITE_URL:temporarySiteUrl});
test('the live domain is indexable by default while previews and the temporary domain stay noindex',()=>{
 assert.equal(siteConfig().origin,publicSiteUrl);assert.equal(siteConfig().indexing,true);
 assert.equal(temporaryConfig.origin,temporarySiteUrl);assert.equal(temporaryConfig.indexing,false);
 assert.equal(siteConfig({PUBLIC_INDEXING_ENABLED:'false'}).indexing,false);
 for(const env of [{PUBLIC_SITE_URL:temporarySiteUrl,PUBLIC_INDEXING_ENABLED:'true'},{PUBLIC_SITE_URL:'http://atlas.example'},{PUBLIC_SITE_URL:'https://atlas.example/path'},{PUBLIC_SITE_URL:'https://user:password@atlas.example'},{PUBLIC_GA_MEASUREMENT_ID:'bad"id'}])assert.throws(()=>siteConfig(env));
 for(const pathname of ['/search/','/saved/','/404.html'])assert.equal(seoForPage({pathname,title:'Utility',config}).indexable,false);
 assert.equal(seoForPage({pathname:'/',title:'Home',config,preview:true}).robots,'noindex, nofollow');
});
test('every published story has a unique factual snippet, correct image and its original publication dates',async()=>{
 const articles=(await articleInventory(process.cwd())).filter(a=>a.data.status==='published');assert.equal(Object.keys(articleSeo).length,articles.length);const titles=new Set(),descriptions=new Set();
 for(const {data}of articles){const seo=seoForPage({pathname:`/articles/${data.slug}/`,title:data.title,article:data,config});assert(seo.indexable);assert.equal(seo.canonical,`https://atlas.example/articles/${data.slug}/`);assert.equal(seo.image,'https://atlas.example'+data.coverImage);assert(seo.description.length>=100&&seo.description.length<=180);assert(!titles.has(seo.title));assert(!descriptions.has(seo.description));titles.add(seo.title);descriptions.add(seo.description);
 const story=seo.structuredData['@graph'].find(x=>x['@type']==='BlogPosting');assert.equal(story.headline,data.title);assert.equal(story.datePublished,new Date(data.publishedAt).toISOString());assert.equal(story.dateModified,new Date(data.updatedAt??data.publishedAt).toISOString());assert(!('author' in story));assert(!('aggregateRating' in story));}
});
test('sitemap includes all public routes and stories, excludes personal pages and stays empty for previews',async()=>{
 const articles=(await articleInventory(process.cwd())).filter(a=>a.data.status==='published');const xml=sitemapXml(config,articles);assert.equal((xml.match(/<loc>/g)??[]).length,20+articles.length);for(const {data} of articles)assert(xml.includes(`https://atlas.example/articles/${data.slug}/</loc>`));assert(!xml.includes('/saved/'));assert(!xml.includes('/search/'));assert(!xml.includes('/404/'));assert(!xml.includes('/batch/'));assert(robotsText(config).includes('https://atlas.example/sitemap.xml'));assert(!robotsText(temporaryConfig).includes('Sitemap:'));assert(!robotsText(temporaryConfig).includes('Disallow: /\n'));assert(!sitemapXml(config,articles,true).includes('<loc>'));assert(!sitemapXml(temporaryConfig,articles).includes('<loc>'));
});
test('canonical strips campaign parameters and JSON-LD cannot break out of its script element',()=>{
 const seo=seoForPage({pathname:'/articles/?utm_source=review#part',title:'Catalogue',config});assert.equal(seo.canonical,'https://atlas.example/articles/');assert.equal(JSON.parse(jsonLd({name:'</script><script>alert(1)</script>'})).name,'</script><script>alert(1)</script>');assert(!jsonLd({name:'</script>'}).includes('<'));
});
test('site metadata uses Дивослід and keeps old manuscript titles readable',()=>{
 const home=seoForPage({pathname:'/',title:siteName,config});
 assert.equal(home.title,'Дивослід — цікаві факти й пояснення');
 for (const type of ['WebSite','Organization']) {
  assert.equal(home.structuredData['@graph'].find(item=>item['@type']===type).name,siteName);
 }
 const article=seoForPage({pathname:'/articles/example/',title:'Назва історії',seoTitle:'Як це працює? | Сергійович знає',article:{stableId:'example',title:'Назва історії'},config});
 assert.equal(article.title,'Як це працює? — Дивослід');
});
test('the www alias redirects to dyvoslid.com and keeps the article path and query', async t => {
 const {server,store}=createApp({articleIds:[],dbPath:':memory:',secret:'a'.repeat(48),origin:publicSiteUrl});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{await new Promise(resolve=>server.close(resolve));store.close();});
 const result=await new Promise((resolve,reject)=>{
  get({hostname:'127.0.0.1',port:server.address().port,path:'/articles/example/?utm_source=review',headers:{Host:'www.dyvoslid.com'}},response=>{
   response.resume();
   resolve({status:response.statusCode,location:response.headers.location});
  }).on('error',reject);
 });
 assert.deepEqual(result,{status:301,location:'https://dyvoslid.com/articles/example/?utm_source=review'});
});
