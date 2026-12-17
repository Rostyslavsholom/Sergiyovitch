import type { APIRoute } from 'astro';
import { siteConfig } from '../lib/site-config.mjs';
import { sitemapXml } from '../lib/crawl-policy.mjs';
import { getArticles, demoMode } from '../lib/articles';
import { shopEnabled } from '../lib/shop-mode.mjs';
import { coffeeProducts, productPath } from '../data/coffee';
const shopPaths = !demoMode && shopEnabled() ? ['/shop/', ...coffeeProducts.map(productPath)] : [];
export const GET: APIRoute = async () => new Response(sitemapXml(siteConfig(import.meta.env), await getArticles(), demoMode, shopPaths), {headers:{'Content-Type':'application/xml; charset=utf-8'}});
