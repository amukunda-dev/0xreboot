# Prompt: "Embedded System Design" course + roadmap

Paste this whole file into Claude Code as the task brief. It assumes the existing
0xreboot repo state (Astro 6, design-system.css, question.css, the questions
content collection, CLAUDE.md) is already in the working tree — read those files
first before writing anything.

## Context

0xreboot has two kinds of content that must stay conceptually separate:

- **Modules** (existing): free interactive deep-dives — RISC-V, caches, buses,
  etc. Surfaced today via the home-page memory-map catalog (Hardware/Software
  lanes, native `<details>`).
- **The question bank** (existing, 200 questions in
  `embedded-and-silicon-design-question-bank.md`, already flowing into
  `src/content/questions/` as MDX): the design-interview prep content. This is
  the monetizable core of the product.

This task adds two new things **on top of** the question bank, not instead of it:

1. A **course** ("Embedded System Design") — a syllabus page that organizes the
   200 questions into their 12 domain parts and presents them as a product, not
   a flat file list.
2. A **roadmap** ("Embedded System Design Roadmap") — a guided, opinionated path
   through that course, entered from a promotional card on the homepage (see the
   attached screenshot / `learning-pathway-design-spec.md`). The roadmap's job is
   to answer "where do I start and in what order" for someone who is not ready to
   just browse 200 questions cold.

Do not merge this with the existing modules catalog. They serve different funnel
stages: modules = free top-of-funnel learning, course/roadmap = the paid product
you're trying to validate demand for.

## Why this shape (read before writing code)

- The course collection doesn't duplicate question content — it's a thin
  structural layer (title, tagline, ordered list of "units" that map onto the
  question bank's 12 Parts). Duplicating question data anywhere is a
  maintenance trap; the course page should reference part groupings, not clone
  questions.
- The roadmap collection is separate from the course collection because they
  answer different questions: course = "what's in this," roadmap = "what order
  should I do it in, and why." Collapsing them into one file means every future
  roadmap variant (e.g. a faster "silicon-only" track, or a second product)
  forces a rewrite. Keeping them separate costs almost nothing today and avoids
  that.
- Both are modeled as Astro `data` collections (YAML/JSON), **not** `content`
  MDX like questions. Questions need long-form MDX bodies because the
  `##`-heading-driven eight-section template requires prose. Courses and
  roadmaps right now are structured catalog data plus short copy — forcing MDX
  bodies on them adds authoring overhead for no current benefit. If you later
  want a rich marketing page per course (FAQ, testimonials, pricing detail),
  upgrade that specific collection to `content`/MDX then — don't do it
  preemptively.
- Both collections are plural-shaped (`courses`, `roadmaps`) even though each
  has exactly one entry today, because the card copy already says "our
  course**s**" and the ask explicitly separates "select the roadmap" from
  "select the course." Building this as a single hardcoded page now means a
  rewrite the day a second course exists. Building it as a one-entry collection
  costs nothing extra today.

## Non-negotiables (carried forward — do not relitigate)

- Astro 6 static output only. No SSR adapter. Everything here is static at
  build time via `getStaticPaths`.
- Copper-only palette. No teal, no new hues beyond what's justified in
  `learning-pathway-design-spec.md`.
- Progressive enhancement: the course page, roadmap page, and homepage card
  must all be fully navigable with JS off. Nothing here needs client JS at all
  — this is static content and links, not a widget.
- No YAML-frontmatter-avoidance rule applies here — that rule was specific to
  the API/kernel markdown source files where a conversion agent derives
  metadata. Courses and roadmaps use normal frontmatter/data files.
- Flat content directories stay flat for questions. Courses/roadmaps get their
  own top-level collection directories (`src/content/courses/`,
  `src/content/roadmaps/`) — small enough that subfolders are moot either way.
- Verify `dist/` is non-empty and run `npm run preview` (not just `npm run dev`)
  before calling this done. Never `npm audit fix --force`.

## 1. Content collections

Add to `src/content/config.ts` (adjust to match whatever config already exists
for `questions`/`modules` — don't clobber it):

```ts
const courses = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    description: z.string(),
    units: z.array(z.object({
      part: z.number(),          // matches "Part N" in the question bank
      title: z.string(),
      slug: z.string(),          // routes to /questions/parts/<slug>/
      questionRange: z.tuple([z.number(), z.number()]),
    })),
  }),
});

const roadmaps = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    tagline: z.string(),         // homepage card subtext
    description: z.string(),     // longer intro on the roadmap page itself
    courseSlugs: z.array(z.string()),   // which course(s) this roadmap covers
    stages: z.array(z.object({
      title: z.string(),
      summary: z.string(),
      courseSlug: z.string(),    // which course this stage routes into
      parts: z.array(z.number()),// which course units (by `part`) this stage spans
    })),
  }),
});

export const collections = { /* ...existing entries..., */ courses, roadmaps };
```

## 2. Seed data — paste directly, don't re-derive

`src/content/courses/embedded-system-design.yaml`:

```yaml
title: "Embedded System Design"
tagline: "The design-interview course for firmware engineers."
description: >
  200 open-ended system design questions, from a single-MCU thermometer to the
  SoC inside an Android phone. Every question follows the same eight-part
  structure a strong interview answer actually uses: clarify, requirements,
  architecture, decomposition, deep dives, failure/power/lifecycle, tradeoffs,
  interviewer follow-ups.
units:
  - part: 1
    title: "Foundations & Single-Function Devices"
    slug: "foundations-single-function-devices"
    questionRange: [1, 18]
  - part: 2
    title: "Multi-Peripheral Products"
    slug: "multi-peripheral-products"
    questionRange: [19, 38]
  - part: 3
    title: "Real-Time & RTOS Systems"
    slug: "real-time-rtos-systems"
    questionRange: [39, 58]
  - part: 4
    title: "Processor & Core Microarchitecture"
    slug: "processor-core-microarchitecture"
    questionRange: [59, 76]
  - part: 5
    title: "Heterogeneous & Multi-Core Architecture"
    slug: "heterogeneous-multi-core-architecture"
    questionRange: [77, 92]
  - part: 6
    title: "Memory Hierarchy & Systems"
    slug: "memory-hierarchy-systems"
    questionRange: [93, 108]
  - part: 7
    title: "Interconnect & Bus Fabric"
    slug: "interconnect-bus-fabric"
    questionRange: [109, 122]
  - part: 8
    title: "Interrupts, Timers & Determinism"
    slug: "interrupts-timers-determinism"
    questionRange: [123, 136]
  - part: 9
    title: "Power, Clock & Thermal"
    slug: "power-clock-thermal"
    questionRange: [137, 150]
  - part: 10
    title: "Security & Functional Safety"
    slug: "security-functional-safety"
    questionRange: [151, 166]
  - part: 11
    title: "Connectivity & Protocols"
    slug: "connectivity-protocols"
    questionRange: [167, 180]
  - part: 12
    title: "SoC & Platform Architecture"
    slug: "soc-platform-architecture"
    questionRange: [181, 200]
```

`src/content/roadmaps/embedded-system-design.yaml`:

```yaml
title: "Embedded System Design Roadmap"
tagline: "Level up your embedded system design skills with our courses, perfect for beginners to pros."
description: >
  A guided path through the Embedded System Design course, in the order most
  engineers should actually learn it: start with a single MCU, add real-time
  deadlines, cross into silicon microarchitecture, then memory and
  interconnect, then the cross-cutting concerns, and finish at whole-SoC
  capstones.
courseSlugs: ["embedded-system-design"]
stages:
  - title: "Foundations"
    summary: "Build fluency with a single MCU end to end before adding real-time pressure or silicon design."
    courseSlug: "embedded-system-design"
    parts: [1, 2]
  - title: "Real-Time & RTOS Systems"
    summary: "Same skills, now under deadlines: RTOS tasks, ISR budgets, power tiers."
    courseSlug: "embedded-system-design"
    parts: [3]
  - title: "Core & Multi-Core Silicon"
    summary: "Cross from firmware into the processor itself: pipelines, out-of-order execution, coherency, big.LITTLE."
    courseSlug: "embedded-system-design"
    parts: [4, 5]
  - title: "Memory, Interconnect & Determinism"
    summary: "How the core talks to memory and the outside world, and how that traffic stays predictable."
    courseSlug: "embedded-system-design"
    parts: [6, 7, 8]
  - title: "Power, Security & Connectivity"
    summary: "The cross-cutting concerns that show up in almost every real design review."
    courseSlug: "embedded-system-design"
    parts: [9, 10, 11]
  - title: "Platform Architecture Capstone"
    summary: "Put it all together: whole-SoC and whole-product architecture questions."
    courseSlug: "embedded-system-design"
    parts: [12]
```

**This 6-stage grouping is a first pass, not gospel** — same caveat the question
bank itself makes about its own difficulty ordering. Swap groupings freely; the
schema doesn't care how many stages there are or how parts are bucketed.

## 3. Routes

- `src/pages/courses/[slug].astro` — dynamic, `getStaticPaths` over the
  `courses` collection. Renders tagline, description, and the 12 units as a
  syllabus list. Each unit links to `/questions/parts/<unit.slug>/`.
- `src/pages/questions/parts/[part].astro` — **dependency check first.** If
  this route (the "Part index pages" work item) doesn't already exist in the
  repo, build a minimal version now: list every question in that part (query
  the `questions` collection, filter by whatever field maps to part number —
  check how questions are currently tagged with their part; add the field if
  missing) with a link to each question page. The course page has nothing to
  link to without this.
- `src/pages/roadmap/index.astro` — `getCollection('roadmaps')`. If there's
  exactly one roadmap, render it directly at `/roadmap/` (don't force a
  redundant "pick your roadmap" screen for a list of one). If more than one
  exists, show a chooser instead. This conditional is cheap now and saves a
  rewrite later.
- `src/pages/roadmap/[slug].astro` — dynamic detail page, same content as what
  `/roadmap/` renders when there's one roadmap. Keeps the URL stable once a
  second roadmap shows up.

## 4. Components

**`LearningPathwayCard.astro`** — the homepage promo card. Build it generic
(not hardcoded to this one roadmap) so a second course/roadmap can reuse it
later:

Props: `eyebrowIcon` (slot or icon name), `eyebrowLabel`, `title`,
`description`, `ctaLabel`, `ctaHref`.

Visual spec: see `learning-pathway-design-spec.md`. Short version — white pill
card, copper eyebrow label with a map/book icon, bold ink heading, muted-gray
body copy (new token, see spec), solid-copper pill button with a compass icon
and trailing arrow, on the existing off-white page ground.

**Course selector control** — on the roadmap page, near the top, a callout
that names which course(s) this roadmap prepares you for. With one course, this
can be a single prominent card (title + "Start course" CTA into
`/courses/embedded-system-design/`) rather than an actual multi-option
selector — but pull the course(s) to display from `roadmap.courseSlugs`, don't
hardcode the name, so this becomes a real selector automatically the day a
second course exists.

## 5. Homepage wiring

Add `<LearningPathwayCard />` to `src/pages/index.astro`, wired to `/roadmap/`.
Placement: between the hero and the existing memory-map module catalog reads
best — it's a second, more commercial CTA and shouldn't compete with the hero
for the first thing a visitor sees, but shouldn't get buried below the free
content either. Adjust if it looks wrong once built.

## 6. Acceptance checklist

- [ ] `courses` and `roadmaps` collections validate against their schemas
- [ ] `/courses/embedded-system-design/` renders all 12 units, each linking to
      a working part index page
- [ ] `/roadmap/` renders the roadmap directly (single-roadmap case) with all 6
      stages, each linking into the course at the right unit
- [ ] Homepage shows the `LearningPathwayCard`, visually matching
      `learning-pathway-design-spec.md`, linking to `/roadmap/`
- [ ] Everything above works with JavaScript disabled
- [ ] Light and dark themes both look correct — including the new muted-text
      token (see spec file for the decision you need to make there)
- [ ] `npm run build && npm run preview` — confirm `dist/` is non-empty and the
      new routes actually resolve, not just `npm run dev`

## 7. Flagging for MBAMux, not for Claude Code

These are calls I made that are genuinely arguable — worth a second look before
you run this, not something to silently accept:

1. **Data collection, not content/MDX**, for courses/roadmaps. If you already
   picture rich per-course marketing pages (FAQ, pricing, testimonials) rather
   than a syllabus list, say so now — that's a different schema.
2. **6-stage roadmap grouping** — arbitrary rollup of the 12 parts. You know
   the actual difficulty/prerequisite structure better than a rollup by part
   number alone.
3. **Homepage placement** (between hero and module catalog) — a guess, not a
   strong opinion.
4. **Card component reused generically** rather than one-off — adds a little
   abstraction now in exchange for not rebuilding it when course #2 shows up.
   If you're confident there's only ever one course, a one-off is simpler.
