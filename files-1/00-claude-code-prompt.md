# Task: Add the "How a CPU Actually Works" module track to 0xreboot

## Context

Read `CLAUDE.md` at the repo root first — it has the full current architecture
(Astro 6, content collections, Cloudflare Workers static deploy, flat
`src/content/questions/` convention, no-YAML-frontmatter-in-markdown pattern for
the API library). This task adds a new **module track**, which is a different
content shape from both the question bank and the API library, so don't assume
either of those patterns applies here without checking.

This track is the free, top-of-funnel "learn" layer that the Part 4/5 questions
(Q59–92, hazard detection, branch prediction, OoO, coherency) currently assume as
background knowledge. It exists to build the mental model those questions test.

## Goal

Ship a sequenced, 8-module track titled **"How a CPU Actually Works"** at
whatever route pattern matches how the existing `modules` content collection is
already exposed (check the routing before inventing a new pattern — if modules
don't have a live route yet, this is the first one, so establish it deliberately
and note that in your summary).

## Step 1 — Inspect before changing anything

- Find the `modules` collection definition (likely `content.config.ts` or
  `src/content/config.ts`). Read its current Zod schema.
- Find how `questions` are routed (`[...slug].astro` or similar) to understand
  the established page-shell pattern, since modules should follow the same
  conventions where they apply (progressive enhancement, zero-JS-for-nav).
- Check whether a `modules` route/template already exists. If it does, extend
  it. If it doesn't, this is new — build the minimal version, not a
  speculative general one.

**If the existing modules schema conflicts with what's below, stop and flag it
back to me rather than silently reshaping the content to fit.** Don't invent
compromise fields I haven't approved.

## Step 2 — Extend the modules schema

Modules need fields questions don't, because modules are a guided sequence and
questions are a flat browsable pool. Add (or confirm equivalents already exist
for):

```ts
track: z.string(),              // e.g. "how-cpu-works" — groups modules into a track
order: z.number(),              // position within the track, 1-indexed
title: z.string(),
summary: z.string(),            // one-liner for cards / SEO / track index
prerequisites: z.array(z.string()).default([]),  // module slugs that should precede this one
unlocks: z.array(z.string()).default([]),        // question slugs this module is background for
widget: z.string().nullable().default(null),     // id of the interactive component this page mounts, or null
```

Modules stay plain Markdown (not MDX) per the existing architecture decision —
`widget` is a mount-point instruction for the page shell, not an inline
component reference in the body. The body content is driven by `##` headings,
same low-authoring-friction pattern as the question template.

## Step 3 — Add the 8 module files

Copy the 8 files from `modules/` (alongside this prompt) into wherever the
`modules` collection actually lives in the repo (likely `src/content/modules/`,
flat, no subfolders — confirm against the real path). **Do not edit their
content.** If a frontmatter field doesn't validate against the schema you find
in Step 1, fix the schema or flag it — don't trim the content to fit.

Files, in track order:

1. `hcw-m1-cpu-boot-and-fetch.md`
2. `hcw-m2-instruction-anatomy-pipeline.md`
3. `hcw-m3-why-pipeline-throughput-latency.md`
4. `hcw-m4-data-hazards-forwarding.md`
5. `hcw-m5-control-hazards-branch-squash.md`
6. `hcw-m6-instruction-formats-calling-convention.md`
7. `hcw-m7-quantifying-pipeline-cpi-amdahl.md`
8. `hcw-m8-inside-execute-arithmetic.md`

## Step 4 — Track index page

Build (or extend) a track index that queries all modules where
`track === "how-cpu-works"`, sorted by `order`, and renders them as a numbered
list with title + summary — this is the track's landing page. Follow the same
zero-JS-for-navigation principle as the rest of the site: this list must render
and be clickable with JS disabled.

## Step 5 — Prev/next navigation

Each module page should render "Previous module" / "Next module" links derived
from `order` within the track (not hardcoded), plus, if `prerequisites` is
non-empty and a listed prerequisite isn't the immediately-previous module,
render "Read first:" links to those. This should be a small shared Astro
component, not duplicated per-page markup.

## Step 6 — Cross-links into the question bank

At the bottom of any module where `unlocks` is non-empty, render "Ready for the
real thing?" links to those question slugs — **but only after verifying each
slug actually exists in the `questions` collection.** A broken link here is
worse than no link. If a listed slug (e.g. `q60`, `q61`) doesn't match the real
question slugs in the repo, tell me the actual slugs so I can fix the
frontmatter, rather than guessing or silently dropping the link.

## Step 7 — Widget placeholders (do NOT build the real widgets)

Three modules declare a `widget` value: M2/M4/M5 use `pipeline-stepper` (in
different modes — see each file's frontmatter comment), M7 uses
`iron-law-calculator`. The actual interactive builds are separate, deliberately
scoped-out work (per CLAUDE.md, the second interactive widget is a post-deploy
milestone). For now, render a clearly-labeled placeholder box wherever `widget`
is set — visually distinct, something like "Interactive: pipeline stepper
(hazard mode) — coming soon" — so the pages are complete and shippable today
without blocking on widget development.

## Step 8 — Verify

Run the build (`npm run build` or whatever the repo's script is). Confirm:

- All 8 module pages render with correct prev/next order
- Track index lists all 8 in order
- No broken cross-links to questions
- Zero-JS navigation still works (don't just eyeball this — check that nav
  links are real `<a>` hrefs, not JS-only handlers)

Report back: final route paths, any schema fields you had to add beyond the
list above, and any question slugs that didn't match so I can fix them.
