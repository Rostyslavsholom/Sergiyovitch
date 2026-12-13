import type { APIRoute } from 'astro';
import { siteConfig } from '../lib/site-config.mjs';
import { robotsText } from '../lib/crawl-policy.mjs';
import { demoMode } from '../lib/articles';
export const GET: APIRoute = () => new Response(robotsText(siteConfig(import.meta.env), demoMode), {headers:{'Content-Type':'text/plain; charset=utf-8'}});
