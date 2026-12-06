import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    stableId: z.string(), slug: z.string(), title: z.string(), description: z.string(),
    category: z.enum(['science', 'technology', 'human', 'transport', 'everyday', 'history', 'culture']),
    tags: z.array(z.string()).default([]), coverImage: z.string(), coverAlt: z.string(),
    author: z.string().default('Ростислав'), publishedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(), status: z.enum(['draft', 'demo', 'published']),
    factCheckStatus: z.enum(['pending', 'verified']),
    sourceReferences: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    videoLinks: z.array(z.url()).default([]), featured: z.boolean().default(false),
    editorRank: z.number().default(0),
  }).refine(data => data.status !== 'published' || (data.factCheckStatus === 'verified' && !!data.publishedAt && data.sourceReferences.length > 0), {
    message: 'Published articles need verified facts, a publication date, and sources.',
  }),
});
export const collections = { articles };
