import type { APIRoute } from 'astro';
import { siteConfig } from '../lib/site-config.mjs';
import { sitemapXml } from '../lib/crawl-policy.mjs';
import { getArticles, demoMode } from '../lib/articles';
export const GET: APIRoute = async () => new Response(sitemapXml(siteConfig(import.meta.env), await getArticles(), demoMode), {headers:{'Content-Type':'application/xml; charset=utf-8'}});
