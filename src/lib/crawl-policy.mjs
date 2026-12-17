import {pageSeo} from '../data/page-seo.mjs';
import {utilityPaths,escapeXml} from './seo.mjs';
export function robotsText(config, preview = false) {
  // Crawlers must be able to read noindex on staging; don't combine it with Disallow: /.
  return `User-agent: *\nAllow: /\nDisallow: /api/\n${config.indexing&&!preview?`\nSitemap: ${config.origin}/sitemap.xml\n`:''}`;
}
export function sitemapXml(config, articles, preview = false, additionalPaths = []) {
  const urls = [];
  if (config.indexing && !preview) {
    for (const path of Object.keys(pageSeo)) if (!utilityPaths.has(path)) urls.push({path});
    for (const path of additionalPaths) urls.push({path});
    for (const {data} of articles) urls.push({path:`/articles/${data.slug}/`,lastmod:data.updatedAt??data.publishedAt});
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(item=>`  <url><loc>${escapeXml(new URL(item.path,config.origin).href)}</loc>${item.lastmod?`<lastmod>${new Date(item.lastmod).toISOString()}</lastmod>`:''}</url>`).join('\n')+'\n</urlset>\n';
}
