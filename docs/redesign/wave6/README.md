# AuditMind redesign, wave 6: The evidence room, framed

Date: 1 December 2026. Base: `44e2dc60` (github.com/sivasaiboggu/AuditMind).
Workdir: `~/workspace/work/wave6/auditmind/`. Commit is direct to main, no pull
request, per Siva's standing rule for his own projects.

## Direction

- Product: A contract review ledger that reads an agreement, points to the
  parts that need a second look, and keeps each decision with the file.
- Character: careful, paper, exact. A file on a desk, not a dashboard.
- World: A cream editorial desk. White paper sheets, black ink, one burgundy
  wax seal, a signature in the margin.
- Moments: The landing arch, one framed illustration of an open case file
  with a wax seal on the cream desk ground, and the figures, matched terms,
  risk counts and scores set as bold tabular evidence numbers.
- Signature: The wax seal, used once per screen, and the single script
  accent word on the landing headline.

Method: unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)),
CC BY 4.0, https://github.com/heydamir/unslop. Only that skill was used.

## Audit summary

Wave 5 had already cleaned the worst slop, so this wave is polish. No
gradients, no glows, no blobs, no neon borders, no emoji, no hype words, no
greeting headline, one accent, quiet chrome. The full audit, one line per
sign, is in the wave-6 brief (`briefs-ui-wave6/auditmind.md`). What it
found:

- The figures did not read like evidence. Workspace totals were 1.25rem,
  ledger row scores 1.25rem, the finding score 1.25rem, clause index scores
  12px muted, distribution counts 12px.
- The hero was a plain cream ground with a static headline and no scenic
  moment; the wave-5 photographic hero prompt was never built.
- The footer was plain white with a single hairline, no sepia editorial
  character.
- The comparison view read as one flat panel, not two sheets on a desk,
  and the risk score hid inside the small badge text.
- The sample paper left a tall empty bottom at desktop, the file column
  being taller than the paper content.
- One off value: the brand seal glyph used stroke width 1.6 while every
  other icon uses 1.5.
- No sign found: no gradients, gradient text, glows, blobs, emoji,
  uppercase tracked labels, exclamation marks, hype words, unverified
  claims, `transition-all`, `hover:scale`, looping motion, or mixed number
  formats. The easing curve was already the unslop token.

## What changed per pass

1. Spacing: ledger metric rows use 12px vertical padding (was 8px).
   Comparison columns use 24px padding and gap (was 16px). Distribution
   rows use a 12px gap (was 8px). The sample paper content is centred in
   its column, so the tall empty bottom is now even space above and below
   the quote instead of a dead band under it.
2. Color: the footer gets the antique sepia editorial treatment, a deeper
   paper ground (`--bg-sepia`, `#EFE6D6` light, `#2A241F` dark) with a
   double rule on top, landing and footer chrome only. The comparison grid
   is the cream desk ground and each clause is a white sheet on it. No
   palette change otherwise. Matched terms keep the resting 7% burgundy
   tint.
3. Icons: one stroke everywhere, 1.5, including the brand seal glyph
   (was 1.6). Lucide only, 16 to 18px.
4. Copy: one addition only, the footer colophon "Set in Newsreader and
   Libre Franklin". No other string changed; the audit found no hype
   words, exclamation marks, greetings or unverified claims.
5. Type: the figures are now set as evidence numbers. Workspace totals
   are 1.75rem at 500 with tabular numerals (was 1.25rem at 600). Ledger
   row scores are 1.5rem at 500 (was 1.25rem). The finding score is
   1.5rem at 500 (was 1.25rem). Clause index scores are 14px semibold in
   the secondary color (was 12px muted). Distribution counts are 14px
   semibold tabular (was 12px). The comparison risk score is a figure of
   its own, "Risk score" over 64 / 100 or 82 / 100 at 1.5rem, instead of
   hiding inside the badge text. The footer name is set in Newsreader
   500 at 1.25rem.
6. Layout: sections and order unchanged. The landing masthead gains the
   arch as a third column at 1100px and wider (headline, intro, arch);
   between 900px and 1100px the arch sits centred below the headline and
   intro on the cream ground; below that it sits below the actions. The
   sample file stays the white sheet below the masthead, uncrowded.
7. Details: the footer carries the double rule, the serif name and the
   colophon. Keycaps stay 4px radius. Cards stay 12px, controls 8px.
   The comparison sheets are square on purpose, paper on the desk, like
   the landing demo. Focus rings, badges, tabs and the Check icon on
   selected clauses are unchanged.
8. Visuals: the arch is one framed illustration built in code
   (`HeroArch.tsx`, inline SVG, no generated image): a pointed arch
   framing an open case file with ruled lines, one burgundy highlighted
   passage, a burgundy ribbon bookmark and a wax seal with a check. The
   wave-5 photographic hero prompt is superseded by this coded
   illustration; no image was generated and no image service is
   connected.
9. Motion: the landing headline rises one word at a time out of a mask,
   six words, 400ms each, 50ms apart, in the one easing curve. The arch
   floats gently, 4px over 6s, same curve. The reduced-motion gate is
   untouched in intent and now also resets animation delays to 0, so
   reduced-motion readers see every headline word at once instead of
   waiting out the 250ms delay on the last word. The easing curve was
   checked against the easing references and kept exactly as it is:
   `cubic-bezier(0.22, 1, 0.36, 1)` is easeOutQuint, a fast start with a
   soft landing, and no alternative beat it. Durations are unchanged:
   fast 140ms, drawer 220ms in and 160ms out, toast 200ms in and 160ms
   out, route 240ms. The 600ms evidence-mark wash is kept with the
   wave-4 reason. The migration
   `20261025000004_clause_matched_terms.sql` remains unapplied, as
   scoped.

## Palette

Unchanged from wave 5, plus the sepia footer ground.

- Paper `#FFFFFF`, tint `#F7F3EE`, sepia `#EFE6D6`, ink `#1E1C1A`,
  secondary `#57504A`, muted `#6B6560`, hairline `#E5E0D8`, control
  `#9A9186`
- Accent seal burgundy `#7C2D2D`, on-accent `#FFFFFF`
- Risk levels (semantic status, not accents): critical `#7C2D2D`,
  high `#96551A`, medium `#6F5D10`, low `#2E6B38`
- Dark: background `#1E1C1A`, panel `#262220`, hover `#322C28`, desk
  `#211D1A`, sepia `#2A241F`, rule `#3A332E`, control `#8A8177`, text
  `#F5F1EA`, secondary `#D8D0C4`, muted `#B3A99C`, accent `#D08A8A`,
  on-accent `#1E1C1A`, risk critical `#E8A49B`, high `#EFC08D`,
  medium `#DCC982`, low `#A9D3AE`
- Radius: control 8px, surface 12px, keycap 4px. The landing demo and
  the comparison sheets are square on purpose, paper sheets.

## Type

- Display: Newsreader Variable, weight 500, for large headlines only
  (landing headline and page titles) and the footer name. Tracking
  -.02em.
- Interface: Libre Franklin Variable, weights 400, 500 and 600 at most.
- Script accent: Caveat Variable, weight 600, burgundy, used once on
  the landing headline ("changes.").
- Sizes: display/page `clamp(2.375rem, 5vw, 3.5rem)`, section 1.5rem,
  body 1rem, small .875rem, evidence figures 1.75rem (workspace totals)
  and 1.5rem (scores).

## Contrast, measured

Every text pair is 4.5:1 or better, checked with a WCAG script run
during this wave. New pairs: ink on sepia 13.72, secondary on sepia
6.40, muted on sepia 4.64 (the footer colophon, the thinnest new pair),
burgundy on sepia 7.47, ink on desk 15.38, secondary on desk 7.17
(clause index scores), muted on desk 5.20, burgundy on white 9.25,
ink on white 16.99. Dark: text on dark sepia 13.61, secondary on dark
sepia 10.02, muted on dark sepia 6.62, accent on dark sepia 5.61.
Unchanged pairs from wave 5: script accent burgundy on cream ground
8.37, white on burgundy 9.25, muted on white 5.74, secondary on white
7.92, high 5.82, medium 6.46, low 6.41; dark text on background 15.09,
secondary 11.11, muted 7.34, accent on desk 6.12, text on desk 14.86,
accent on panel 5.77, critical 8.26, high 10.19, medium 10.29, low
10.21.

## Motion timings

One easing curve for everything: `cubic-bezier(0.22, 1, 0.36, 1)`.
Hover and press 140ms, panels 220ms in and 160ms out, toasts 200ms in
and 160ms out, route fade 240ms, progress bars and ring 400ms
transform transitions, evidence-mark wash 600ms (background only).
New: headline word rise 400ms per word with 50ms between words, arch
float 6s, 4px, same curve. Transform and opacity only, never layout
properties. No looping motion except the slow arch float, which is the
scoped PinUI placement. Under reduced motion every one of these is
removed (plain render), per the Tier 1 gate kept from wave 4.

## Tests

Before (baseline, base `44e2dc60`): web 52 pass, API 188 pass, ML 27
pass plus 63 subtests, scripts 3 pass, web build green. After (final
code): web 52 pass, API 188 pass, ML 27 pass plus 63 subtests, scripts
3 pass, web build green. No behaviour change beyond the polish. The
motion chunk is unchanged at 152.24 kB / 52.12 kB gzip
(framer-motion 14.14.0, separate chunk).

## Screenshots

Local only, under `docs/redesign/wave6/screenshots/` (never pushed;
snapshot pushes are text only; the folder is in `.gitignore`). 43
files, all from the final build:

- After phase: 44 page states passed axe and viewport checks
  (landing, login, not found, dashboard, analysis, decision, document,
  comparison, chat, upload; mobile 390; widths 375, 768, 1024; dark
  analysis; loading, error and empty states for dashboard and review),
  plus a 1200x630 social preview.
- Verify phase: 63 page states passed axe and viewport checks (dark
  screens, 320 width, 768 width). The verify phase writes no
  screenshot files, same as wave 5.
- The 1024 and 1100 landing widths were checked separately with a
  small Playwright script (no overflow at either width; all six
  headline words visible), since the harness does not shoot landing at
  those widths. Those two check shots live in `/tmp` only and are not
  part of the wave-6 set.

## Unslop checklist

- Direction written and every pass follows it: yes.
- Every spacing value is on the 4px scale and equal things have equal
  sizes: yes.
- Icons, labels and numbers each sit in one aligned column: yes.
- One tinted neutral ramp, three text roles, one accent with enough
  contrast: yes, all pairs 4.5:1 or better.
- No hue gradients, gradient text, glows, colored shadows or color
  blobs: yes.
- No emoji left in the interface: yes, and the copy-guard test passes.
- One icon set at one size and stroke: lucide, 16 to 18px, 1.5 stroke.
- Type chosen for the character, weights 400 to 600, no uppercase
  tracked labels, no italic, no negative tracking on small text: yes.
- No exclamation marks, no trailing periods on short strings, no
  greeting headline, no unverified claims: yes.
- Numbers in one format with tabular figures: yes.
- Nested radii add up: yes; the demo and the comparison sheets are
  square on purpose.
- Table row states read apart: header, value in use, selection and
  keyboard focus are each recognizable: yes, selection carries a Check
  icon, not color alone.
- Buttons share the control radius: yes, 8px.
- A hero has a real visual or a product preview with at least one
  moment: yes, the framed arch illustration of the open case file on
  the cream desk ground, with the sample file as the white sheet below
  it.
- The first screen is composed as a whole with no dead empty band: yes.
- No looping or bouncy motion, one easing curve, no animated layout
  properties: yes, except the slow 4px arch float, which is the scoped
  PinUI placement for this wave.
- Template check: if you swapped the product name for another
  product's, would the screen still fit? No. The screen is a contract
  file with numbered clauses, matched terms, a wax seal and a signature;
  it could only be AuditMind.

## What I could not verify

- The verify phase does not write screenshot files (it only runs axe
  and viewport checks), so the 63 verify states have no saved images,
  same as wave 5.
- The word-rise entrance and the arch float were verified only in
  their settled state in screenshots (the harness runs with reduced
  motion and disabled animations) and in code; the live rise was not
  watched in a real browser session.

## Files changed

8 files changed, plus this record. Notable: the new `HeroArch.tsx`
component, the landing headline split into masked words, the sepia
footer ground and colophon, the figure sizes on the dashboard, analysis
and comparison views, the comparison sheets on a desk ground, the
sample paper centring, the brand seal stroke, and the sepia token
mirrored in `tokens.json`.
