import { getCollection, type CollectionEntry } from 'astro:content';
import { readingTime } from './reading-time';
import { isVisibleArticle } from './content-visibility';
export type Article = CollectionEntry<'articles'>;
export const demoMode = process.env.DEMO_MODE === 'true';
export async function getArticles({ newestFirst = false } = {}) {
  const all = await getCollection('articles');
  for (const field of ['stableId', 'slug'] as const) {
    const values = all.map(article => article.data[field]);
    if (new Set(values).size !== values.length) throw new Error(`Duplicate article ${field}`);
  }
  const entries = all.filter(({data}) => isVisibleArticle(data, demoMode));
  return entries.sort((a, b) => {
    const dateOrder = newestFirst ? (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0) : 0;
    return dateOrder || b.data.editorRank - a.data.editorRank;
  });
}
export function readingMinutes(article: Article) {
  return readingTime(article.body ?? '').minutes;
}
