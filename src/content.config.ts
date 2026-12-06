import { defineCollection } from 'astro:content';
import { articleSchema } from './lib/content-schema';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: articleSchema,
});
export const collections = { articles };
