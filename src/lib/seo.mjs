import {pageSeo} from '../data/page-seo.mjs';
import {articleSeo} from '../data/article-seo.mjs';
import {siteName} from '../data/brand.mjs';
export const utilityPaths = new Set(['/search/', '/saved/', '/404/']);
export function normalizePath(path) {
  if (path === '/404.html') return '/404/';
  const clean = String(path).split(/[?#]/, 1)[0];
  if (!clean.startsWith('/') || clean.startsWith('//')) throw new Error('Expected a local page path');
  return clean.endsWith('/') ? clean : clean + '/';
}
export function seoForPage({pathname, title, description, seoTitle, article, shareImage = /** @type {{path: string, alt: string, width: number, height: number} | undefined} */ (undefined), config, preview = false}) {
  const path = normalizePath(pathname);
  const meta = article ? articleSeo[article.stableId] : pageSeo[path];
  // Older manuscripts include the former site name in their title suffix.
  const shortTitle = (meta?.[0] ?? seoTitle ?? title).replace(/\s*[|—]\s*Сергійович знає\s*$/, '');
  const fullTitle = shortTitle.includes(siteName) || shortTitle.length + siteName.length + 3 > 65 ? shortTitle : `${shortTitle} — ${siteName}`;
  const summary = meta?.[1] ?? description ?? 'Ілюстровані історії про світ навколо нас: природні явища, технології, людське сприйняття та несподівані пояснення звичних речей.';
  const canonical = path === '/404/' ? null : new URL(path, config.origin).href;
  const image = new URL(shareImage?.path ?? article?.coverImage ?? '/atlas/observatory.webp', config.origin).href;
  const indexable = config.indexing && !preview && !utilityPaths.has(path);
  const graph = [];
  if (canonical) {
    graph.push({'@type':'Organization','@id':`${config.origin}/#publisher`,name:siteName,url:config.origin+'/',logo:{'@type':'ImageObject',url:config.origin+'/brand/bulb.webp',width:180,height:211}});
    graph.push({'@type':'WebSite','@id':`${config.origin}/#website`,name:siteName,url:config.origin+'/',inLanguage:'uk',publisher:{'@id':`${config.origin}/#publisher`}});
    graph.push({'@type':article?'WebPage':path.startsWith('/topics/')||path.startsWith('/collections/')||path==='/articles/'?'CollectionPage':'WebPage','@id':canonical+'#page',url:canonical,name:fullTitle,description:summary,inLanguage:'uk',isPartOf:{'@id':`${config.origin}/#website`}});
  }
  if (article && canonical) {
    const date = value => value ? new Date(value).toISOString() : undefined;
    graph.push({'@type':'BlogPosting','@id':canonical+'#article',headline:article.title,description:summary,image:{'@type':'ImageObject',url:image,...(article.coverWidth?{width:article.coverWidth,height:article.coverHeight}:{})},datePublished:date(article.publishedAt),dateModified:date(article.updatedAt??article.publishedAt),inLanguage:'uk',mainEntityOfPage:{'@id':canonical+'#page'},publisher:{'@id':`${config.origin}/#publisher`},isPartOf:{'@id':`${config.origin}/#website`}});
  }
  if (canonical && path !== '/' && !utilityPaths.has(path)) {
    const crumbs = [{name:'Головна',path:'/'}];
    if (article) crumbs.push({name:'Усі історії',path:'/articles/'});
    else if (path.startsWith('/topics/') && path !== '/topics/') crumbs.push({name:'Усі теми',path:'/topics/'});
    else if (path.startsWith('/collections/') && path !== '/collections/') crumbs.push({name:'Добірки',path:'/collections/'});
    crumbs.push({name:article?.title??title,path});
    graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map((crumb,i)=>({'@type':'ListItem',position:i+1,name:crumb.name,item:new URL(crumb.path,config.origin).href}))});
  }
  return {title:fullTitle,description:summary,canonical,image,imageAlt:shareImage?.alt??article?.coverAlt??`Ліхтарик в обсерваторії «${siteName}»`,imageWidth:shareImage?.width??article?.coverWidth??1152,imageHeight:shareImage?.height??article?.coverHeight??768,type:article?'article':'website',robots:preview?'noindex, nofollow':indexable?'index, follow, max-image-preview:large':'noindex, follow',indexable,structuredData:{'@context':'https://schema.org','@graph':graph}};
}
export const jsonLd = value => JSON.stringify(value).replace(/</g, '\\u003c');
export const escapeXml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
