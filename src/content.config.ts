import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const modules = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/modules' }),
	schema: z.object({
		title: z.string(),
		offset: z.string(),
		lane: z.enum(['hardware', 'software']),
		order: z.number(),
		blurb: z.string(),
	}),
});

const questions = defineCollection({
	loader: glob({ pattern: '*.mdx', base: './src/content/questions' }),
	schema: z.object({
		title: z.string(),
		number: z.number(),
		part: z.string(),
		difficulty: z.enum(['Foundational', 'Intermediate', 'Advanced']),
		scenario: z.boolean().default(false),
		tags: z.array(z.string()).default([]),
		prompt: z.string(),
		constraints: z.array(z.string()),
		probes: z.array(z.string()),
	}),
});

/* Courses and roadmaps are structured catalog data, not long-form prose, so
   they are YAML rather than MDX. The brief specified the legacy `type: 'data'`
   shape; on the content-layer API that key is rejected, so the equivalent is a
   glob loader pointed at .yaml files (YAML is a built-in data entry type). */
const courses = defineCollection({
	loader: glob({ pattern: '*.yaml', base: './src/content/courses' }),
	schema: z.object({
		title: z.string(),
		tagline: z.string(),
		description: z.string(),
		units: z.array(
			z.object({
				part: z.number(),
				title: z.string(),
				slug: z.string(),
				questionRange: z.tuple([z.number(), z.number()]),
			})
		),
	}),
});

const roadmaps = defineCollection({
	loader: glob({ pattern: '*.yaml', base: './src/content/roadmaps' }),
	schema: z.object({
		title: z.string(),
		tagline: z.string(),
		description: z.string(),
		courseSlugs: z.array(z.string()),
		stages: z.array(
			z.object({
				title: z.string(),
				summary: z.string(),
				courseSlug: z.string(),
				parts: z.array(z.number()),
			})
		),
	}),
});

export const collections = { modules, questions, courses, roadmaps };
