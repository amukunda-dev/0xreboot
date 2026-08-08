# 0xreboot — Claude Code context

Interactive educational site teaching embedded systems from the silicon up:
RISC-V architecture, caches, TCM, buses, MMIO/GPIO, interrupt controllers,
baremetal programming, boot code, and the Linux kernel.

## What this is (and why it's built this way)

- **A product, not a portfolio piece.** Free interactive content builds an
  audience; a paid embedded/firmware design-interview guide is the revenue.
  Every decision is weighed against monetization — nothing is done purely for
  elegance or portfolio value.
- **Interactivity is the moat.** The steppable visual widgets (caches,
  pipelines, allocators) are the differentiator. Treat them as first-class,
  not decoration.
- **Content-first.** ~90% of the site is pages (modules, question bank,
  interview guide). Interactivity is islands layered *on top of* static content.

## Stack (locked)

- **Astro 6** — static output, islands architecture. Pages pre-render to HTML.
- **Node 22.12.0+** — Astro 6 requires Node 22+; even-numbered versions only
  (v23 is unsupported). Run `node --version` before anything else.
- **Widgets: Astro components + vanilla JS first.** Only add a UI-framework
  integration (React/Svelte) for a specific widget whose state genuinely
  warrants it. Do not pull React across the whole site for one stepper.
- **Cloudflare Workers static assets** for hosting. Worker name: `reboot-website`.
  Repo: `0xreboot` on GitHub.
- "Responsive" is a CSS concern (media queries / fluid layout), NOT a
  framework or build-tool choice. Don't let it drive architecture.

## Architecture principles

- **Progressive enhancement.** Navigation and content MUST work with zero JS.
  Interactivity layers on top; a broken or absent island never breaks the page.
- **SEO matters.** Free content has to be findable to build an audience —
  keep it pre-rendered HTML, not client-rendered.
- **Component reuse.** Use Astro layouts for nav/header/footer. Drive
  repetitive content (modules, question bank) from Markdown / content
  collections rather than hand-copying pages.
- **404 handling.** The 404 page can render at any URL depth, so it must use
  root-absolute asset paths (unlike content pages, which use relative paths).

## Footguns — do NOT do these

- **NEVER run `npm audit fix --force`.** It silently upgrades across major
  versions and has broken this project's toolchain before. If a fix is needed,
  surface the version delta and let the maintainer decide.
- **Verify build output.** After `npm run build`, confirm `dist/` is non-empty
  and contains the expected HTML. An empty or partial `dist/` is a known past
  failure mode.
- **Check `preview`, not just `dev`.** `npm run dev` can pass while the built
  site is broken. Always confirm `npm run preview` serves the real `dist/`.

## Commands

```
node --version        # must be >= 22.12, even-numbered
npm run dev           # hot-reload dev server (localhost:4321)
npm run build         # emit static site into dist/
npm run preview       # serve dist/ — check THIS before deploy
npx wrangler deploy   # upload dist/ to Cloudflare Workers static assets
```

## Deploy path

A fully static site needs **no Cloudflare adapter.** `astro build` emits plain
HTML into `dist/`; `wrangler deploy` uploads it as Workers static assets.
`wrangler.jsonc` points `assets.directory` at `./dist` with
`not_found_handling: "404-page"`. Only add `@astrojs/cloudflare` if a route
ever needs to run at request time (currently: none do).

## Working preferences

- Lead with the *why* behind an architectural recommendation before the how.
- Give direct, honest pushback rather than quiet workarounds.
- Assume deep firmware/embedded expertise; explain web/frontend toolchain
  concepts explicitly.

## Content roadmap (context, not a to-do list)

- First free widgets: malloc, memcpy/memmove, ring buffer, spinlock, buddy
  allocator — [BUILD]-style, shareable.
- Paid tier: explain-internals pieces (DMA coherency, RCU, SLUB).
- Paid content follows an 8-section worked-solution template: clarifying
  questions → requirements → high-level architecture → decomposition →
  deep dives → failure/power/lifecycle → tradeoffs → interviewer follow-ups.
