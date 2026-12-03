# Design contract — Proofing desk

Every page (studio `index.html`, `framework-compass.html`, anything added later) is built from
this file and `design-system.css`. Tokens live only in `design-system.css`; pages never redefine them.

## Direction

The tool is a desk where someone proofs a patient handout against published score sheets.
So: the material sits on a **sheet of paper** on a cool grey **desk**; the checks look like
**printed score sheets** — hairline rules, item numbers in a left margin, tabular figures.
Actions are **ink**; links are **form blue** (the blue of government forms). The one signature
colour is **highlighter yellow**. In the document it marks flagged words. In the chrome it is the theme
colour: the logo's I, the current page in the site bar, and the chosen option in a segmented toggle.
It is always a fill under ink text, never text or a border on its own.

Spend the boldness in one place: the yellow, the score-sheet rows and the logo. Everything
else is quiet.

## Colour (light / dark)

| Role | Light | Dark | Use |
|---|---|---|---|
| desk | `#ECEEF0` | `#121417` | page background |
| sheet | `#FFFFFF` | `#1B1E22` | panels, cards, the document paper |
| sheet-2 | `#F6F7F8` | `#22262B` | quiet fills, headers inside a sheet |
| rule | `#D5D9DE` | `#343A41` | hairlines, borders, score-sheet rules |
| ink | `#16181D` | `#E9EBEE` | text, primary button fill (dark: light fill, dark text) |
| ink-2 | `#4A5059` | `#B4BAC2` | secondary text (≥ 4.5:1 on sheet and desk) |
| form-blue | `#1D4F91` | `#8DB4EC` | links, focus ring, selected state (other than segmented toggles) |
| highlighter | `#FFE066` | `rgba(255,214,0,.28)` | marks on flagged words in the document |
| brand | `#FFE066` | `#F5CF4A` | theme yellow in chrome: logo I, current nav page, chosen segment. Always a fill with `on-brand` text |
| on-brand | `#16181D` | `#16181D` | text on the brand fill (13.6:1 light, 11.8:1 dark) |
| pass / warn / fail | `#1E6B3A` / `#8A5300` / `#B3261E` | `#7FD19B` / `#F0B357` / `#F28B82` | status text and tags only, always with a word or icon |

No gradients. No indigo/violet. No cream. Dark mode is designed, not inverted: same roles,
re-tuned values, every text pair re-checked to ≥ 4.5:1.

## Logo

**Flagged I**: the wordmark PRISM in Public Sans 600, with the I marked by a slanted chisel
swipe of brand yellow. The slant belongs to the logo only: flags in the document are plain
rectangles, so the logo can't be mistaken for a flag. The favicon (`favicon.svg`) is the I
alone on the swipe. The wordmark carries `PRISM` as screen-reader text.

## Type

- Interface: **Public Sans** (the U.S. Web Design System typeface — plain-language government
  forms are this tool's world). Document text: **Source Serif 4**.
- Exactly seven treatments: Display 24/600 · Heading 20/600 · Body 16/400 · Body strong 16/600 ·
  Caption 14/400 · Caption strong 14/600 · Reading (serif) 16/400. Nothing below 14px. Four sizes
  only (`--fs-xs` 14, `--fs-sm` 16, `--fs-lg` 20, `--fs-2xl` 24); the front door's fluid sizes are `--fs-intro-*` tokens.
- Weights 400 and 600 only. No italics, uppercase or letter-spacing. Numbers in scores, counts
  and item margins use `font-variant-numeric: tabular-nums`.

## Shape and depth

- Radius 4px for controls, 6px for sheets. Pills are for tags only: static labels
  (status, use case, framework name), drawn as a flat filled capsule with no outline and regular weight (status tags
  strong and tinted), so a tag never looks like a button. Tags never light up or dim with the Brief.
- Hairline borders (`rule`) instead of shadows. Shadows only on things that float: dialogs,
  menus, the Frameworks/Brief panels.
- Score-sheet rows: item number in a fixed left margin column (tabular, ink-2), text, then
  the rating buttons; rows separated by hairlines, not cards inside cards.

## Components

- Buttons: primary (ink fill), secondary (sheet + rule border), quiet (no border). One primary
  per region. Labels are verbs, no trailing arrows. External links may keep a small ↗.
- Rating buttons: same height and radius as buttons; pressed state uses the status colour
  as a 2px inset border plus the word — never colour alone.
- Theme: dark by default (does not follow the OS). The theme item in the site menu names the mode it switches to (**Dark mode** in light, **Light mode** in dark); the
  choice is saved in `localStorage` (`pea.theme`) and applied as `data-theme="dark"` on `<html>`
  before first paint (no flash).

## Tokens, components, icons: no raw values on a page

- **Everything is a variable.** Font family (`--font-ui`, `--font-doc`), size (`--fs-*`), weight
  (`--fw-regular`, `--fw-strong`), line height (`--lh-*`), colour roles, space (`--sp-*`, plus named jobs
  `--pad-*` and `--gap-*`), control heights (`--h-control*`), line widths (`--w-hair`, `--w-mark`, `--w-bar`),
  radius (`--radius-*`), layers (`--z-*`), motion (`--dur-*`, `--ease-*`) and shadows. A page stylesheet uses them
  and never writes a raw px, hex, weight or z-index. If a value is missing, add a token to `design-system.css` first.
- **The grid:** space comes from the 4px scale (`--sp-1` 4, 8, 12, 16, 20, 24, 32, 48); big blocks prefer the
  8 steps. No 2, 6, 10 or 1px padding, margin or gap. Control heights are 24 (tag, segmented option, small
  button), 32 (every control), 40 (touch) and 48 (the one big action). A segmented control is a 32px frame: 4px
  inside, 24px options, its hairline drawn as an inset ring so it adds no height.
- **Icon and text alignment:** an icon is a 16px frame (`.icon`, 20 and 24 for the larger steps) centred on the
  text's line, never nudged by hand. A control beside the first line of text (checkbox, round icon) is centred on
  that line with `calc((1lh - size) / 2)`. Offsets that line text up with other text (a hanging chip, a
  right-aligned label) are calculated from the same padding and border tokens, never typed as a number.
- **Layout primitives** (`design-system.css`, shown on `components.html`): compose `.row`, `.stack` and `.grid`
  in markup instead of writing flex or grid in a page. `.row` centres items on the cross axis, so an icon beside
  text lines up by default; modifiers `.row-wrap`, `.row-between`, `.row-top`, `.row-baseline`, `.row-stretch`;
  gaps `.gap-tight` (4), default (8), `.gap-group` (12), `.gap-block` (16), `.gap-section` (24); items take
  `.push`, `.fill`, `.no-shrink`. `.icon-label` pairs an icon with its text. Set `--min` on `.grid` for the
  narrowest column.
- **Site menu:** one burger button at the right end of the site bar opens a `.pop.menu` (`site-menu.js`) with the pages
  (Studio, Framework Compass, About), What's new, Dark / Light mode, then Clear all after a divider. The bar itself keeps only the logo,
  the page's own controls (mode toggle, What to do), Private and the menu button. A dot on the button shows unseen updates.
- **Global components** (in `design-system.css`, shown live on `components.html`): `.btn`, `.seg`, `.rate-b`,
  `.tag`, `.note`, `.field`, `.pop` and `.menu`, `.panel-head`, `.drawer`, `.site-menu`, `.log-list`, `dialog`, `.stat-*`, `.row-list`,
  `.meter-*`, `details.disclose`, `.sheet` and `.floating`. A new look starts by composing these, not by writing
  a new component in a page.
- **Icons** come from one sprite, `icons.svg`: `<svg class="icon" aria-hidden="true" focusable="false"><use href="/icons.svg#name"/></svg>`.
  16 grid, 1.5 stroke, colour from the surrounding text. Never paste a new inline `<svg>` icon into a page.
- **Left to the page on purpose:** the front door (`intro.css`) and the talk (`presentation/`) keep their own
  projected-size type scales and the artwork overlay colours; inline `style="display:none"` toggled by script;
  colours that are the user's own data (swatches picked from their artwork).

## Alignment: one left edge

- Every container (bar, panel, card, dialog, list) has **one left edge** for its text — the
  container's inset (in this project `--inset`, 16px).
- Titles, labels, counts, section headings and paragraphs start on that edge. Text is
  left-aligned: never centred or right-aligned (numbers may right-align inside their own
  numeric column).
- Rows with a control (checkbox, item number, chevron) put the control on the edge; all of
  the row's text — name, full name, description, small labels such as "Score" — starts on
  **one shared indent** after it.
- Bordered or filled sub-boxes (cards, tiles, buttons) put their box on the edge and inset
  their own text. Labels that sit in a line of text are plain text, not padded pills, so
  their text stays on the indent.
- A panel that opens under a bar uses the bar's edge, so the panel's first line sits
  directly under the bar title.
- Content shown as a document (a page preview) keeps its own page margins.
- One exception: the empty Material panel is a centred drop target (Open a file, Type or paste
  text, the samples). It is a single action area, not a list or form, so it centres as a unit.
- Check by measuring where each text block starts inside each container: one edge, plus at
  most one row indent. Anything else is a defect.

## Motion

Motion explains where something came from and where it went. It never decorates.

- **Tokens** (`design-system.css` → MOTION): quick 120ms (press, hover), base 200ms (menus,
  tooltips, rows), slow 320ms (panels, dialogs, cards). Ease-out for things arriving, ease-in-out
  for things moving between two places. No loops, no bounce.
- **Smart animate** (`motion.js`):
  - A selection glides from the old choice to the new one: segmented toggles, the site nav, and
    the Plan steps.
  - Cards rise in when they appear.
  - Cards fold and unfold smoothly.
- **Views and pages:**
  - Moving between pages, the site bar holds still and the page cross-fades.
  - Studio ⇄ Compass slides in the nav's direction: Compass from the right, Studio from the left.
  - Plan stages arrive in a short stagger.
  - The front door hands off into the Studio: the handout flies into the Material panel.
- **Theme switch:** the new theme spreads from the theme button in a circle.
- **Appearing:** menus, tooltips, dialogs, drawers and disclosures ease in each time they open.
  Buttons give a little under the finger (scale .97).
- **Leaving mirrors arriving:** menus, popovers, tooltips, dialogs, drawers and disclosures animate closed too
  (`display … allow-discrete`). A chevron in a button with `aria-expanded` takes `.turns`.
- **Feedback:** a chosen rating's mark slides in (the button keeps its width), counts and status tags tick, meters
  fill when their card appears, and Apply confirms before its card folds away (`PRISMMotion.applied`).
- **Reduced motion** switches every animation and transition off.

## Never

Purple/indigo, gradients, cream + terracotta, near-black + one neon accent, one coloured word
in a heading, "A · B · C" meta strings, arrows welded to button text, rounded card + soft shadow
on every surface, decorative numbering, emoji in the interface.

## Checks before shipping

- `avoid-ai-design` scanner: no P0, no SD tells.
- Both themes: every text pair ≥ 4.5:1; focus visible; nothing under 14px; still 7 treatments.
- 375px: no horizontal scroll. `prefers-reduced-motion` respected.
