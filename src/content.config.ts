import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    category: z.string().default('随记'),
    draft: z.boolean().default(false),
  }),
});

const works = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    category: z.string().default('游戏'),
    categories: z.array(z.string()).default([]),
    cover: z.string().default(''),
    coverAlt: z.string().default(''),
    status: z.string().default('开发中'),
    year: z.string().default(''),
    description: z.string().default(''),
    tags: z.array(z.string()).default([]),
    accent: z.enum(['pink', 'blue', 'mint', 'peach']).default('pink'),
    featured: z.boolean().default(true),
    order: z.number().default(99),
    note: z.string().optional(),
    link: z.string().optional(),
    linkLabel: z.string().optional(),
    link2: z.string().optional(),
    link2Label: z.string().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/pages' }),
  schema: z.object({ title: z.string().default(''), lede: z.string().default('') }),
});

const gameNotes = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/game-notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    pubDate: z.coerce.date(),
    category: z.enum(['美术', '玩法', '游戏性设计', '数值']).default('玩法'),
    tags: z.array(z.string()).default([]),
    game: z.string().default(''),
    source: z.string().default(''),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, works, pages, gameNotes };
