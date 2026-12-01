# AuditMind redesign, wave 5: The evidence room, signed

Date: 1 December 2026. Base: `051e5aaf` (github.com/sivasaiboggu/AuditMind).
Workdir: `~/workspace/work/wave5/auditmind/`. Commit is direct to main, no pull
request, per Siva's standing rule for his own projects.

## Direction

- Product: A contract review ledger that reads an agreement, points to the
  parts that need a second look, and keeps each decision with the file.
- Character: careful, paper, exact. A file on a desk, not a dashboard.
- World: A cream editorial desk. White paper sheets, black ink, one burgundy
  wax seal, a signature in the margin.
- Moments: The clause evidence view is the one bright element. The
  matched-terms passage reads like a highlighted passage in a file. The
  landing hero sits on a cream desk ground with the sample file as a white
  sheet, and the headline carries one burgundy script accent, like a
  signature on the file.
- Signature: The wax seal, used once per screen, and the single script
  accent word on the landing headline.

Scrolltide language (Siva, 1 Dec 2026 21:02 IST, on top of unslop): the
botanical template is the match, cream editorial with a serif headline and
an italic accent in the seal burgundy. Applied as a serif display face for
large headlines (Newsreader), one script accent face used once (Caveat, the
signature), clean Libre Franklin UI labels and buttons, the cream desk
ground on the landing hero, quiet chrome everywhere else. No generated
images; the scenic ground is built in code. Unslop stays the authority.

Method: unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)),
CC BY 4.0, https://github.com/heydamir/unslop. Only that skill was used.

## Audit summary

Wave 4 had already cleaned the worst slop, so this wave is light slop.
No gradients, no glows, no blobs, no neon borders, no emoji, no hype
words, no greeting headline, one accent, quiet chrome. The full audit,
one line per sign, is in the wave-5 brief
(`briefs-ui-wave5/auditmind.md`). What it found:

- Headings at weight 700 (page and display titles) and 650 (section
  titles, semibold labels), above the unslop ceiling of 500, 600 at most
  for rare emphasis.
- Two icon stroke widths in use, 2 on action buttons and 1.5 on field
  icons.
- A large dead band under the login entry lead; a forced `min-height`
  leaving the landing sample paper empty at the bottom; clause index
  keyboard hints wrapping awkwardly; a 4px decision progress track that
  was barely visible; a duplicate padding rule on the ledger header.
- The login form card floating on a soft shadow where the evidence room
  uses hairlines.
- Matched terms reading as bold underlined words, not yet as a
  highlighted passage in a file.
- The landing hero on plain white with no scenic ground from the
  product's world.
- The easing curve one step off the unslop token.

## What changed per pass

1. Spacing: login and not-found entries now centre vertically in the
   viewport (`align-content: center` on `.entry-layout`), so no dead
   band. The sample paper `min-height: 16rem` is gone; the demo sizes to
   its content. Clause index keyboard hints are a wrapping flex row, so
   "clear search" no longer orphans. The decision progress track is 6px.
   The duplicate `12px 16px` ledger header padding is gone; the token
   padding (`16px 24px`) is the only one.
2. Color: the landing masthead sits on a full-bleed cream desk ground
   (`.landing-ground`, tint `#F7F3EE` with a hairline below) and the
   sample file is the white sheet on it (`.landing-demo` now uses the
   panel surface). The login form shadow is gone; the card is a hairline
   sheet. Matched terms keep a resting 7% burgundy tint behind the
   underline, so the passage reads highlighted even after the wash
   settles; the wash now fades from 16% to 7% instead of to transparent.
   No palette change otherwise.
3. Icons: one stroke everywhere, 1.5, for action, tab, control and
   field icons (was 2 on buttons, 1.5 in fields). The clause outcome
   check is 14px like the other small checks (was 12px). Lucide only,
   16 to 18px.
4. Copy: no string changed. The audit found no hype words, exclamation
   marks, greetings or unverified claims, and the screenshot harness
   asserts most visible strings, so the copy pass is a deliberate
   no-change. The headline text is unchanged; only "changes." is set in
   the script face.
5. Type: Newsreader Variable is the display face for large headlines
   only (`.display-lg`, `.page-title`, weight 500, tracking -.02em).
   Libre Franklin stays the interface face, and section titles use it
   at 600 (was 650). Every weight above 600 is gone: display and page
   titles 700 to 500, section titles and all semibold labels 650, 640,
   620 and 590 to 600 or 500, and `strong`/`b` now render at 600. The
   brand wordmark lost its negative tracking. Empty-state and dropzone
   titles lost `tracking-tight`. The one script accent (`.script-accent`,
   Caveat 600, burgundy) is used once, on "changes." in the landing
   headline. Numbers keep `tabular-nums`.
6. Layout: sections and order unchanged. The landing hero is now a
   cream ground band with the white sample sheet below it. Entry pages
   centre vertically. The workspace shell no longer forces the document
   face onto page and section titles, so the serif page titles render.
7. Details: keycaps are 4px radius (was 8px). The landing demo keeps
   square corners on purpose, noted in the CSS: it is a sheet of paper
   on the desk, not a card. Cards stay 12px, controls 8px. Focus rings,
   badges, tabs and the Check icon on selected clauses are unchanged.
8. Visuals: the scenic ground is built in code (cream band plus white
   sheet), no generated image, no empty slot left on the page. The
   image prompt for a future photographic hero is in the report, not on
   the page: "A case file open on a pale oak desk in morning light,
   cream paper, a burgundy wax seal beside it, soft shadows, muted
   editorial photograph, no text, no logos." Save under
   `apps/web/public/hero-desk.webp` if it is ever made.
9. Motion: the easing curve is now exactly the unslop token,
   `cubic-bezier(0.22, 1, 0.36, 1)`, in the CSS tokens, `tokens.json`
   and `motion.ts` (was `0.23, 1, 0.32, 1`). Durations are unchanged:
   fast 140ms, drawer 220ms in and 160ms out, toast 200ms in and 160ms
   out, route 240ms. The 600ms evidence-mark wash is kept with the
   wave-4 reason: it is a background-only fade, and 300ms would read as
   a flicker rather than a highlight settling. The reduced-motion gate
   is untouched: PageTransition, ToastViewport and the finding panels
   still render plain elements with no motion at all when the reader
   prefers reduced motion. The migration
   `20261025000004_clause_matched_terms.sql` remains unapplied, as
   scoped outside the redesign.

## Palette

Unchanged from wave 4, plus the two display faces.

- Paper `#FFFFFF`, tint `#F7F3EE`, ink `#1E1C1A`, secondary `#57504A`,
  muted `#6B6560`, hairline `#E5E0D8`, control `#9A9186`
- Accent seal burgundy `#7C2D2D`, on-accent `#FFFFFF`
- Risk levels (semantic status, not accents): critical `#7C2D2D`,
  high `#96551A`, medium `#6F5D10`, low `#2E6B38`
- Dark: background `#1E1C1A`, panel `#262220`, hover `#322C28`, desk
  `#211D1A`, rule `#3A332E`, control `#8A8177`, text `#F5F1EA`,
  secondary `#D8D0C4`, muted `#B3A99C`, accent `#D08A8A`,
  on-accent `#1E1C1A`, risk critical `#E8A49B`, high `#EFC08D`,
  medium `#DCC982`, low `#A9D3AE`
- Radius: control 8px, surface 12px, keycap 4px. The landing demo is
  square on purpose, a paper sheet.

## Type

- Display: Newsreader Variable, weight 500, for large headlines only
  (landing headline and page titles). Tracking -.02em.
- Interface: Libre Franklin Variable, weights 400, 500 and 600 at most.
- Script accent: Caveat Variable, weight 600, burgundy, used once on
  the landing headline ("changes.").
- Sizes: display/page `clamp(2.375rem, 5vw, 3.5rem)`, section 1.5rem,
  body 1rem, small .875rem, prominent numbers 1.25rem.

## Contrast, measured

Every text pair is 4.5:1 or better, checked with a WCAG script run
during this wave. Light: ink on white 16.99, muted on white 5.74,
muted on tint 5.20, secondary on white 7.92, burgundy on white 9.25,
white on burgundy 9.25, high 5.82, medium 6.46, low 6.41. New pairs:
script accent burgundy on cream ground 8.37, ink on cream ground
15.38, secondary on cream ground 7.17. Dark: text on background 15.09,
secondary 11.11, muted 7.34, accent on desk 6.12, text on desk 14.86,
accent on panel 5.77, critical 8.26, high 10.19, medium 10.29, low
10.21.

## Motion timings

One easing curve for everything: `cubic-bezier(0.22, 1, 0.36, 1)`.
Hover and press 140ms, panels 220ms in and 160ms out, toasts 200ms in
and 160ms out, route fade 240ms, progress bars and ring 400ms
transform transitions, evidence-mark wash 600ms (background only).
Transform and opacity only, never layout properties. No looping
motion, no `transition-all`, no `hover:scale`, one entrance on load
(the route fade and rise). Under reduced motion every one of these is
removed (plain render), per the Tier 1 gate kept from wave 4.

## Tests

Before (baseline, base `051e5aaf`): web 52 pass, API 188 pass, ML 27
pass plus 63 subtests, scripts 3 pass, web build green. After (final
code): web 52 pass, API 188 pass, ML 27 pass plus 63 subtests, scripts
3 pass, web build green. No behaviour change beyond the redesign. The
motion chunk is unchanged at 152.24 kB / 52.12 kB gzip
(framer-motion 14.14.0, separate chunk).

## Screenshots

Local only, under `docs/redesign/wave5/screenshots/` (never pushed;
snapshot pushes are text only; the folder is now in `.gitignore`). 55
files: 12 before shots and 43 after shots, including a 1200x630
social preview.

- Before phase: 12 states (landing, login, not found, dashboard,
  analysis, comparison, chat, upload; mobile 390 landing, dashboard,
  analysis; dark analysis).
- After phase: 44 page states passed axe and viewport checks
  (landing, login, not found, dashboard, analysis, decision, document,
  comparison, chat, upload; mobile 390; widths 375, 768, 1024; dark
  analysis; loading, error and empty states for dashboard and review).
- Verify phase: 63 page states passed axe and viewport checks (dark
  screens, 320 width, 768 width).
- Contract text stays readable at 390 and at 320 with no horizontal
  scroll; the harness asserts no overflow on every state and it passed.

## How the screenshots were run

The harness is `scripts/shots.mjs` with the Playwright-managed
Chromium (no `CHROME_BIN`). The build it screenshots needs the
harness addresses baked in at build time:

```
VITE_SUPABASE_URL=https://dummy.supabase.co VITE_SUPABASE_ANON_KEY=dummy-anon-key VITE_API_URL=http://127.0.0.1:9462 VITE_WS_URL=ws://127.0.0.1:9462/ws npm run build:web
```

Without those, the login page renders the local demo (no email input)
and the dashboard cannot reach the mock API, and the harness times
out. The Meta Chromium build on this VM cannot be used for the
harness: it requires the WebGL policy flags, and its local network
access checks block the harness servers on 127.0.0.1 even with the
policy flags and the shared hardening flags. The ML suite needed two
repairs in this environment: pip used `/tmp`, which was 96% full, so
the setup ran with `TMPDIR` under the workdir; and `pytest` is not in
`requirements.txt`, so it was installed separately into the venv (the
venv itself is untracked and not part of the push).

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
- Nested radii add up: yes; the demo is square on purpose.
- Table row states read apart: header, value in use, selection and
  keyboard focus are each recognizable: yes, selection carries a Check
  icon, not color alone.
- Buttons share the control radius: yes, 8px.
- A hero has a real visual or a product preview with at least one
  moment: yes, the sample file on the cream desk ground, with the
  highlighted evidence passage.
- The first screen is composed as a whole with no dead empty band: yes.
- No looping or bouncy motion, one easing curve, no animated layout
  properties: yes.
- Template check: if you swapped the product name for another
  product's, would the screen still fit? No. The screen is a contract
  file with numbered clauses, matched terms and a signature; it could
  only be AuditMind.

## What I could not verify

- The verify phase does not write screenshot files (it only runs axe
  and viewport checks), so the 63 verify states have no saved images,
  same as wave 4.
- The photographic hero prompt above is unwritten copy for a future
  image, not a verified asset. No image was generated; no image service
  is connected.

## Files changed

14 files changed, plus this record. Notable: tokens and CSS rewritten
for the serif display and script accent, Libre Franklin weights
capped at 600, the landing hero rebuilt on the cream desk ground,
Newsreader and Caveat added (`@fontsource-variable/newsreader`,
`@fontsource-variable/caveat`, preloaded in the vite config),
the easing curve aligned to the unslop token, and `.gitignore`
updated so the wave-5 screenshots stay local only. Screenshots are
local only and are not part of the push.
