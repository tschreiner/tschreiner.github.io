import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const seoSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
  })
  .optional();

const projectSchema = z.object({
  locale: z.enum(['de', 'en']),
  translationKey: z.string(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  problem: z.string(),
  context: z.string().optional(),
  role: z.string().optional(),
  constraints: z.array(z.string()).default([]),
  approach: z.array(z.string()).default([]),
  solution: z.string(),
  technologies: z.array(z.string()),
  result: z.string(),
  impact: z.string().optional(),
  featured: z.boolean().default(false),
  category: z.string(),
  status: z.string(),
  confidentialNote: z.string().optional(),
  links: z
    .array(
      z.object({
        label: z.string(),
        href: z.string(),
      }),
    )
    .default([]),
  cover: z.string().optional(),
  lessons: z.array(z.string()).default([]),
  seo: seoSchema,
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects/de', pattern: '**/*.{md,mdx}' }),
  schema: projectSchema,
});

const projectsEn = defineCollection({
  loader: glob({ base: './src/content/projects/en', pattern: '**/*.{md,mdx}' }),
  schema: projectSchema,
});

const experience = defineCollection({
  loader: glob({ base: './src/content/experience', pattern: '**/*.json' }),
  schema: z.object({
    locale: z.enum(['de', 'en']),
    translationKey: z.string(),
    role: z.string(),
    company: z.string(),
    location: z.string(),
    startDate: z.string(),
    endDate: z.string().optional(),
    current: z.boolean(),
    summary: z.string(),
    highlights: z.array(z.string()),
    technologies: z.array(z.string()),
  }),
});

export const collections = {
  projects,
  projectsEn,
  experience,
};
