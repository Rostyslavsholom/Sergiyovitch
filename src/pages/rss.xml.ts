import type { APIRoute } from 'astro';
import { siteName, siteSlogan } from '../data/brand.mjs';
import { getArticles, demoMode } from '../lib/articles';
import { escapeXml } from '../lib/seo.mjs';
import { siteConfig } from '../lib/site-config.mjs';

export const GET: APIRoute = async () => {
  const { origin } = siteConfig(import.meta.env);
  const published = demoMode ? [] : (await getArticles({ newestFirst: true }))
    .filter(article => article.data.status === 'published');
  const items = published.map(({ data }) => {
    const url = escapeXml(new URL(`/articles/${data.slug}/`, origin).href);
    return `<item>
      <title>${escapeXml(data.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${escapeXml(data.description)}</description>
      ${data.publishedAt ? `<pubDate>${data.publishedAt.toUTCString()}</pubDate>` : ''}
    </item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(origin)}/</link>
    <atom:link href="${escapeXml(origin)}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(siteSlogan)}</description>
    <language>uk</language>
    ${items.join('\n    ')}
  </channel>
</rss>`;
  return new Response(feed, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
