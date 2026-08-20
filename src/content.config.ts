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
		// Where "start module →" points. Omitted while a module is still just a
		// catalog teaser with nothing to link to yet.
		href: z.string().optional(),
	}),
});

const questions = defineCollection({
	loader: glob({ pattern: '*.mdx', base: './src/content/questions' }),
	schema: z.object({
		title: z.string(),
		number: z.number(),
		part: z.string(),
		// Optional for now: difficulty is implicit in part ordering
		// (foundational → SoC), so stubs omit it. Kept in the schema so
		// individual questions can set it later.
		difficulty: z.enum(['Foundational', 'Intermediate', 'Advanced']).optional(),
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

/* Track lessons ("How a CPU Actually Works", etc.) are a different content
   shape from `modules`: modules are frontmatter-only teasers powering the
   homepage memory-map catalog, whereas these are long-form, sequenced pages
   with bodies. Kept as a separate collection so both schemas stay strict —
   merging them would have forced nearly every field optional. Plain Markdown
   (not MDX): `widget` is a mount-point instruction for the page shell, not an
   inline component reference. */
const tracks = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/tracks' }),
	schema: z.object({
		title: z.string(),
		track: z.string(),
		order: z.number(),
		summary: z.string(),
		prerequisites: z.array(z.string()).default([]),
		unlocks: z.array(z.string()).default([]),
		widget: z.string().nullable().default(null),
	}),
});

export const collections = { modules, questions, courses, roadmaps, tracks };
