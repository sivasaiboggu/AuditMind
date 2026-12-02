# AuditMind redesign, wave 7: The evidence room, sealed

Date: 2 December 2026. Base: `a21ce2c` (wave-6 work, tree-verified equal
to remote head `cfe97975`). Workdir: `~/workspace/work/wave7/auditmind/`.
Commit is direct to main, no pull request, per Siva's standing rule for
his own projects.

## Direction

- Product: An audit tool that matches regulations against a company's
  rules and shows the evidence. It reads a contract, points to the parts
  that need a second look, and keeps each decision with the agreement.
- Character: careful, paper, exact. A file on a desk, not a dashboard.
- World: An evidence room with a case file open on a cream desk. White
  paper sheets, black ink, one burgundy wax seal, a signature in the
  margin.
- Moments: The landing arch, one framed illustration of an open case
  file with a wax seal on the cream desk ground, which now arrives in a
  short staged entrance and ends with the seal stamping in; and the
  figures, matched terms, risk counts and scores set as bold tabular
  evidence numbers.
- Signature: The wax seal, used once per screen, and the single script
  accent word on the landing headline.

Method: Signature Studio, steps 1 to 10 in order. The Signature Idea
and Look Sheet anchors come from the brief and the design ledger
(`~/workspace/design-ledger.md`); the full Look Sheet is
`look-sheet.md` at the project root. Unslop by Damir Sokolovsky
([@heydamir](https://x.com/heydamir)), CC BY 4.0,
https://github.com/heydamir/unslop, ran only as the final cleanup pass
after the seven self-tests, and changed nothing about the Signature
Idea.

## Audit summary

Wave 6 had already finished the evidence room, so this wave is a
Signature Studio deepening, not a repair. No gradients, no glows, no
blobs, no neon borders, no emoji, no hype words, no greeting headline,
no unverified claims, one accent, quiet chrome. What the audit found,
from the wave-6 after screenshots:

- The hero arch was small and quiet: a 13.5rem column at desktop, a
  plain cream interior, and a slow 4px float that looped forever. The
  film opening never arrived; the seal just sat there.
- The three steps in "From upload to decision" were a plain text list
  with no file character. The journey had no numbers, so it read as
  three paragraphs rather than three exhibits in order.
- The finding view's "Original clause" panel sat on the flat desk
  ground with no edge, so the file page itself did not read as a sheet
  of paper, unlike the landing demo and the comparison sheets, which
  are square paper sheets on purpose.
- No sign found beyond those three: no banned words anywhere in the
  source (checked by grep), no em-dashes in the source, one easing
  curve already in use, the reduced-motion gate intact, the migration
  `20261025000004_clause_matched_terms.sql` still unapplied, as scoped.

## What changed per pass

1. Hero scene (`HeroArch.tsx`): the arch interior now carries faint
   ruled lines, like file paper, and a second desk line under the open
   case file. The open file, the burgundy highlighted passage, the
   ribbon bookmark and the wax seal with a check are unchanged. The
   scene still uses only Look Sheet tokens; no new color was added and
   no image was generated.
2. Hero entrance (index.css): the infinite 6s float is gone. The arch
   now arrives once and settles (700ms rise of 12px, starting 120ms
   in), and the wax seal stamps in last (240ms scale from 1.35,
   delayed to 650ms, just as the six headline words finish rising).
   One Signature Moment plus one supporting moment per page, no
   looping motion anywhere. The reduced-motion gate is untouched: it
   collapses the entrance to its settled state.
3. Hero size: at 1100px and wider the arch column is 16rem (was
   13.5rem), so the arch holds the third of the masthead the scene
   deserves. The 900 to 1100px and below layouts are unchanged.
4. Steps (`landing.tsx`, index.css): each step now carries its file
   number, 01, 02, 03, set large in Newsreader 500 in seal burgundy
   beside the step text. The numbers come from the existing order; no
   words were added or changed anywhere on the page.
5. Finding view (index.css): the "Original clause" panel is now the
   file page itself, a white sheet with a 1px rule and a double rule
   across the top, on the desk ground. It matches the landing demo and
   the comparison sheets, which are square paper sheets on purpose.
6. Copy: no string changed. The audit found no hype words, no banned
   words, no exclamation marks, no greetings and no unverified claims.
7. Layout: sections and order unchanged. All routes, features and
   content are unchanged.

## Palette

Unchanged from wave 6. No new color.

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
- Radius: control 8px, surface 12px, keycap 4px. The landing demo,
  the comparison sheets and the original-clause sheet are square on
  purpose, paper sheets.

## Type

- Display: Newsreader Variable, weight 500, for large headlines only
  (landing headline and page titles) and the footer name. Tracking
  -.02em. The step numerals are also Newsreader 500, at 1.75rem.
- Interface: Libre Franklin Variable, weights 400, 500 and 600 at most.
- Script accent: Caveat Variable, weight 600, burgundy, used once on
  the landing headline ("changes.").
- Sizes: display/page `clamp(2.375rem, 5vw, 3.5rem)`, section 1.5rem,
  body 1rem, small .875rem, evidence figures 1.75rem (workspace totals)
  and 1.5rem (scores).

## Contrast, measured

Every text pair is 4.5:1 or better, checked with a WCAG script run
during this wave (`/tmp/auditmind-wave7-contrast.mjs`). The one new
pair is the burgundy step numeral: 9.25 on white, 8.37 on tint. All
other pairs re-measured this wave and identical to wave 6: ink on
white 16.99, secondary on white 7.92, muted on white 5.74, white on
burgundy 9.25, ink on sepia 13.72, secondary on sepia 6.40, muted on
sepia 4.64, burgundy on sepia 7.47, ink on desk 15.38, secondary on
desk 7.17, muted on desk 5.20; dark text on background 15.09,
secondary 11.11, muted 7.34, accent on dark sepia 5.61, text on dark
sepia 13.61; risk levels on white: critical 9.25, high 5.82, medium
6.46, low 6.41.

## Motion timings

One easing curve for everything: `cubic-bezier(0.22, 1, 0.36, 1)`.
Kept exactly as wave 6; checked, and no alternative beat it. Hover
and press 140ms, panels 220ms in and 160ms out, toasts 200ms in and
160ms out, route fade 240ms, progress bars and ring 400ms transform
transitions, evidence-mark wash 600ms (background only). New: arch
entrance 700ms with a 120ms delay, seal stamp 240ms with a 650ms
delay. Headline word rise unchanged: 400ms per word with 50ms between
words. Transform and opacity only, never layout properties. No looping
motion anywhere in the project now; the wave-6 arch float was the last
of it. Under reduced motion every one of these is removed (plain
render), per the Tier 1 gate kept from wave 4.

## Seven self-tests (Step 9)

Scored out of 10 after looking at the after screenshots: Idea 9,
Hero 9, Look 9, Movement 8, Words 9, Ease of use 9, Phone feel 9.
Nothing below 8, so nothing needed fixing before showing it.

1. Cover test: hide the logo and name, the arch case file, the seal
   and the evidence figures still say contract file room.
2. Swap test: the arch, the seal and the numbered exhibits could not
   belong to another product by changing the words.
3. Squint test: one clear thing per screen, the headline and arch on
   landing, the finding score and the file page on review.
4. Five-second test: a stranger sees what this is and the one button
   to press, "Start a review".
5. Memory test: the seal stamping in on the arch, at the end of the
   hero entrance.
6. Neighbor test: put next to HireMind, resumefit and followthrough,
   the three other arch projects, this one stays distinct: pointed
   arch, case file scene, landing placement, burgundy seal, Newsreader
   numerals. The ledger check (Step 4) found no row matching on 2 or
   more of accent family, headline font, corner style, movement
   personality and hero layout type; the closest is HireMind, which
   shares only the movement personality.
7. Honesty test: every number, quote and label is real; no copy was
   added and no number was invented.

Floor checklist: text easy to read everywhere; every button and link
reachable by keyboard with a visible focus mark; tap targets 44px
(40px on fine pointers); pictures carry meaningful descriptions (the
arch has a role and label); no sideways scrolling at 320, 375, 390,
768, 1024, 1100 or 1440; reduced-motion fallback exists and is
untouched; fonts limited to the three Look Sheet families; every color
and font comes from the Look Sheet, nothing improvised.

## Tests

Before (baseline, base `a21ce2c`): web 52 pass, API 188 pass, ML 27
pass plus 63 subtests, scripts 3 pass, web build green. After (final
code): web 52 pass, API 188 pass, ML 27 pass plus 63 subtests, scripts
3 pass, web build green. No behaviour change beyond the redesign. The
motion chunk is unchanged at 152.24 kB / 52.12 kB gzip
(framer-motion 14.14.0, separate chunk).

One harness note: the first screenshots run failed at the login step
because the build had been made without the dummy Supabase variables,
so the login page showed the local demo instead of the email form. That
was a build-command mistake, not a code fault. The build was redone
with the documented dummy values (`VITE_SUPABASE_URL=
https://dummy.supabase.co VITE_SUPABASE_ANON_KEY=dummy-anon-key
VITE_API_URL=http://127.0.0.1:9462 VITE_WS_URL=ws://127.0.0.1:9462/ws`)
and the harness then passed in full.

## Screenshots

Local only, under `docs/redesign/wave7/screenshots/` (never pushed;
snapshot pushes are text only; the folder is in `.gitignore`). 43
files, all from the final build:

- After phase: 44 page states passed axe and viewport checks
  (landing, login, not found, dashboard, analysis, decision, document,
  comparison, chat, upload; mobile 390; widths 375, 768, 1024; dark
  analysis; loading, error and empty states for dashboard and review),
  plus a 1200x630 social preview.
- Verify phase: 63 page states passed axe and viewport checks (dark
  screens, 320 width, 768 width). The verify phase writes no
  screenshot files, same as wave 6.
- The 1024 and 1100 landing widths were checked separately with a
  small Playwright script (no overflow at either width; all six
  headline words visible), since the harness does not shoot landing at
  those widths. Those two check shots live in `/tmp` only and are not
  part of the wave-7 set.

## Unslop checklist

- Direction written and every pass follows it: yes, in
  `look-sheet.md`.
- Every spacing value is on the 4px scale and equal things have equal
  sizes: yes; the arch column is 16rem, step gaps 16px, sheet padding
  16px and 24px.
- Icons, labels and numbers each sit in one aligned column: yes; the
  step numerals sit in one column, clause numbers unchanged.
- One tinted neutral ramp, three text roles, one accent with enough
  contrast: yes, all pairs 4.5:1 or better.
- No hue gradients, gradient text, glows, colored shadows or color
  blobs: yes, checked by grep across the source.
- No emoji left in the interface: yes, and the copy-guard test passes.
- One icon set at one size and stroke: lucide, 16 to 18px, 1.5 stroke.
- Type chosen for the character, weights 400 to 600, no uppercase
  tracked labels, no italic, no negative tracking on small text: yes.
- No exclamation marks, no trailing periods on short strings, no
  greeting headline, no unverified claims: yes.
- Numbers in one format with tabular figures: yes.
- Nested radii add up: yes; the demo, the comparison sheets and the
  original-clause sheet are square on purpose.
- Table row states read apart: header, value in use, selection and
  keyboard focus are each recognizable: yes, selection carries a Check
  icon, not color alone.
- Buttons share the control radius: yes, 8px.
- A hero has a real visual or a product preview with at least one
  moment: yes, the framed arch illustration of the open case file,
  ending with the seal stamping in.
- The first screen is composed as a whole with no dead empty band: yes.
- No looping or bouncy motion, one easing curve, no animated layout
  properties: yes; the wave-6 arch float was removed, so nothing loops
  now.
- Template check: if you swapped the product name for another
  product's, would the screen still fit? No. The screen is a contract
  file with numbered clauses, matched terms, a wax seal and a
  signature; it could only be AuditMind.

One judgement call, recorded: unslop prefers at most one entrance on
load, while Signature Studio Step 7 asks for a short staged hero
entrance. The Look Sheet wins over the specialist skill, so the hero
keeps its three beats (words rise, arch settles, seal stamps), which
are one entrance of one hero, not separate entrances per card.

## What I could not verify

- The verify phase does not write screenshot files (it only runs axe
  and viewport checks), so the 63 verify states have no saved images,
  same as wave 6.
- The word rise, the arch entrance and the seal stamp were verified
  only in their settled state in screenshots (the harness runs with
  reduced motion and disabled animations) and in code; the live
  entrance was not watched in a real browser session.

## Files changed

6 files changed, plus this record. Notable: the new `look-sheet.md`,
the richer arch scene and seal stamp in `HeroArch.tsx`, the arch
entrance and the wider arch column, the step numerals and the file-page
treatment of the original clause in `index.css` and `landing.tsx`, and
the wave-7 screenshots line in `.gitignore`. No file needs deletion on
the remote.
