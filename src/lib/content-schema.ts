import { z } from 'astro/zod';
export const categoryIds = ['science', 'technology', 'human', 'transport', 'everyday', 'history', 'culture'] as const;
const key = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/, 'Use lowercase ASCII identifiers separated by hyphens.');
const date = z.preprocess(value => value === null || value === '' ? undefined : value,
  z.union([z.date(), z.iso.date().transform(value => new Date(`${value}T00:00:00Z`))]).optional());
const httpUrl = z.url().refine(value => /^https?:\/\//.test(value), 'Use an HTTP(S) source.');
export const articleSchema = z.object({
  stableId: key, slug: key, title: z.string().trim().min(1), description: z.string().trim().min(1),
  category: z.enum(categoryIds), tags: z.array(z.string().min(1)).default([]),
  coverImage: z.string().startsWith('/'), coverAlt: z.string().trim().min(1),
  coverWidth: z.number().int().positive().optional(), coverHeight: z.number().int().positive().optional(),
  coverCaption: z.string().optional(), author: z.string().trim().min(1).optional(),
  seoTitle: z.string().trim().min(1).optional(), localPreview: z.boolean().default(false),
  reviewReady: z.boolean().default(false),
  publishedAt: date, updatedAt: date, status: z.enum(['draft', 'demo', 'published']),
  factCheckStatus: z.enum(['pending', 'verified']), editorApproved: z.boolean().default(false),
  sourceReferences: z.array(z.object({ title: z.string().min(1), url: httpUrl })).default([]),
  videoLinks: z.array(httpUrl).default([]), featured: z.boolean().default(false), editorRank: z.number().default(0),
  assetCredits: z.array(z.object({ file: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.(?:avif|webp|jpg|jpeg|png|svg)$/), credit: z.string().min(1), rightsApproved: z.boolean(), generated: z.boolean().default(false), generationTool: z.string().optional() })).default([]),
}).strict().superRefine((data, context) => {
  if (data.reviewReady && (data.factCheckStatus !== 'verified' || !data.sourceReferences.length)) context.addIssue({ code: 'custom', message: 'Review-ready manuscripts need verified facts and sources.' });
  if (data.localPreview && (data.status !== 'draft' || !(data.editorApproved || data.reviewReady))) context.addIssue({ code: 'custom', message: 'Local preview requires an approved or fact-checked review-ready draft.' });
  if (data.updatedAt && data.publishedAt && data.updatedAt < data.publishedAt) context.addIssue({ code: 'custom', message: 'updatedAt must not precede publishedAt' });
  if (data.status !== 'published') return;
  if (!data.editorApproved || data.factCheckStatus !== 'verified' || !data.publishedAt || !data.sourceReferences.length)
    context.addIssue({ code: 'custom', message: 'Published articles need editorApproved, verified facts, publishedAt and sources.' });
  if (!data.coverWidth || !data.coverHeight || !data.assetCredits.length || data.assetCredits.some(asset => !asset.rightsApproved))
    context.addIssue({ code: 'custom', message: 'Published articles need cover dimensions and approved image credits.' });
});
