import { getCollection, type CollectionEntry } from 'astro:content';
import { readingTime } from './reading-time';
export type Article = CollectionEntry<'articles'>;
export const demoMode = process.env.DEMO_MODE === 'true';
export async function getArticles() {
  const all = await getCollection('articles');
  for (const field of ['stableId', 'slug'] as const) {
    const values = all.map(article => article.data[field]);
    if (new Set(values).size !== values.length) throw new Error(`Duplicate article ${field}`);
  }
  const entries = all.filter(({data}) => data.status === 'published' || (demoMode && data.status === 'demo'));
  return entries.sort((a, b) => b.data.editorRank - a.data.editorRank);
}
export function readingMinutes(article: Article) {
  return readingTime(article.body ?? '').minutes;
}
