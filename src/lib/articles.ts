import { getCollection, type CollectionEntry } from 'astro:content';
export type Article = CollectionEntry<'articles'>;
export const demoMode = process.env.DEMO_MODE === 'true';
export async function getArticles() {
  const entries = await getCollection('articles', ({ data }) =>
    data.status === 'published' || (demoMode && data.status === 'demo'));
  return entries.sort((a, b) => b.data.editorRank - a.data.editorRank);
}
export function readingMinutes(article: Article) {
  const words = (article.body ?? '').replace(/[#*>_`]/g, '').trim().split(/\s+/u).length;
  return Math.max(1, Math.ceil(words / 180));
}
