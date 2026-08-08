# Learning Pathway card — design spec (pixel-sampled from screenshot)

Source: attached homepage screenshot, 2042×452px. Values below are sampled
directly from the image, not eyeballed. Where a sampled value lands within a
few RGB points of an existing locked token, treat it as that token, not a new
one — the difference is font antialiasing / PNG compression, not a deliberate
second shade.

## Layout

- Card: white pill, rounded corners (~20–24px radius relative to the card's
  ~340px height — noticeably rounder than a standard `border-radius: 8px`
  card), soft drop shadow below, no visible border.
- Background gradient inside the card is essentially flat white with an
  imperceptible warm shift toward the top-right (samples: `#FFFFFF` at x=80–1300
  → `#FEFDFC` at x=1600 → fades to page background past the card edge). Not
  worth replicating precisely — plain white, or at most a 4%-opacity copper
  wash in the top-right corner, is close enough.
- Content is left-aligned (eyebrow, heading, body stacked), CTA button is
  right-aligned and vertically centered against the text block.
- Generous internal padding — text block starts well clear of the card's left
  edge, roughly matching the card's own corner radius scale.

## Colors (sampled → mapped to your tokens)

| Element | Sampled | Maps to | Action |
|---|---|---|---|
| Page background | `#F6F8FA` | `--color-ground` (`#F6F8FB`) | reuse existing token |
| Card fill | `#FFFFFF` | — | plain white, no new token |
| Eyebrow icon + label text | `#D19562` | `--copper` (light: `#D0905F`) | reuse existing token |
| Heading text | `#101729` | `--ink` (`#101028`) | reuse existing token |
| Button fill | `#D19562` | `--copper` | reuse existing token, solid fill |
| Button text + icon | `#0E1116` | `--ink` (near enough) | reuse existing token, don't introduce pure black |
| **Body copy** | `#354154` | **no existing token** | see below |

### The one real decision: body/muted text color

`#354154` doesn't fall out of your three locked colors (copper / off-white
ground / navy ink) at any opacity — it's a distinct slate tone, not a
translucent version of ink. Your palette currently has no secondary/muted text
color; everywhere else you've presumably used full-strength ink for body copy
too.

Recommendation: add one new token, e.g. `--ink-muted: #354154` for light mode.
For dark mode, don't just invert it — pick a muted tone that keeps roughly
4.5:1 contrast against your dark-mode ground, following the same relationship
your existing light/dark ink and copper pairs already have (`#101028` →
presumably a lighter value in dark mode; do the equivalent for ink-muted).
Report back what value you land on — this is a real palette addition, however
small, and worth a second look rather than a silent pick.

## Typography

- Eyebrow label: uppercase, letter-spaced, small (~13–14px equivalent at this
  render scale), bold/medium weight, copper.
- Heading: bold, large (~2rem–2.25rem equivalent), ink — sits at roughly your
  existing h2 scale; match whatever heading size token is closest rather than
  inventing a one-off.
- Body: regular weight, ~1rem, muted ink (see above), comfortable line-height
  (wraps to two lines in the screenshot with visible line-height, not tight).

## Icons

- Eyebrow icon: open book / map-fold glyph, copper, small, sits left of the
  label text with a small gap.
- Button icon: compass glyph, left of the button label text, same color as
  button text (ink), plus a trailing arrow (`→`) after the label.
- Check what icon set (if any) is already wired into the design system before
  pulling in a new one. If none exists yet, inline SVG is the right call —
  keeps everything working with JS off, matches the progressive-enhancement
  rule, and avoids an icon-font dependency for two glyphs.

## Button shape

- Fully rounded "pill"/stadium shape — corner radius is exactly half the
  button's height, not a smaller rounded-rect. Comfortable horizontal padding
  (button is noticeably wider than its text content).

## Explicit non-goals

- Do not reintroduce teal anywhere in this component.
- Do not add a visible border around the card — separation from the page comes
  from the white-on-off-white fill plus the drop shadow, not a stroke.
- Do not treat the `#D19562` sample as a second copper shade distinct from
  your locked `#D0905F` — same token, different rendering conditions.
