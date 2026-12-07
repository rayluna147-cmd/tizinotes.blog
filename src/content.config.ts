import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.enum(['ladder', 'reviews', 'routes', 'ip', 'protocol', 'clients', 'platform', 'guides', 'knowledge', 'troubleshooting', 'research']),
  noteId: z.string().default('TN-NOTE'),
  keywords: z.array(z.string()).default([]),
  directAnswer: z.string(),
  updatedDate: z.string(),
  publishedDate: z.string().optional(),
  sources: z.array(z.string()).default(['TiziNotes 梯子笔记编辑部技术整理']),
  schemaType: z.enum(['Article', 'BlogPosting', 'TechArticle', 'HowTo']).default('TechArticle'),
  featured: z.boolean().default(false),
  relatedLinks: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: articleSchema,
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
  schema: articleSchema,
});

const knowledge = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/knowledge' }),
  schema: articleSchema,
});

const research = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/research' }),
  schema: articleSchema,
});

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/reviews' }),
  schema: z.object({
    brandSlug: z.string(),
    title: z.string(),
    updatedDate: z.string(),
  }),
});

const longform = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/longform' }),
  schema: z.object({
    pageKey: z.string(),
    title: z.string(),
    updatedDate: z.string(),
  }),
});

export const collections = {
  articles,
  guides,
  knowledge,
  research,
  reviews,
  longform,
};
