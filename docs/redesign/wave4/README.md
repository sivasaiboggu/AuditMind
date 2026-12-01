# AuditMind redesign, wave 4: The evidence room

Date: 1 December 2026. Base: `e436c36a` (github.com/sivasaiboggu/AuditMind).
Workdir: `~/workspace/work/wave4/auditmind/`. Commit is direct to main, no pull
request, per Siva's standing rule for his own projects.

## Plan

AuditMind reads like a paper file on a desk. White paper, black ink, one seal
burgundy accent, one typeface, numbered clauses, findings shown as exhibits.
No purple-blue gradients, no violet or indigo, no AI-slop colors anywhere,
including charts, badges and empty states. Copy is plain human words: no
"AI-powered", no "cutting-edge", no "leverage", no model names, no test
counts, no technical labels on screens. Technical terms stay only where they
are genuinely needed (settings, API keys).

Inspiration was taken from the brief's reference set and the design playbook
(pick 2-3 references, design from those, never from tool defaults). The
evidence-room look comes from archival and legal-paper references: generous
white space, hairline rules, a single warm grey family, one burgundy seal.

## Palette

Light (default):

- Paper `#FFFFFF`, tint `#F7F3EE`, ink `#1E1C1A`, secondary `#57504A`,
  muted `#6B6560`, hairline `#E5E0D8`, control `#9A9186`
- Accent seal burgundy `#7C2D2D`, on-accent `#FFFFFF`
- Risk levels (semantic status, not accents): critical `#7C2D2D`,
  high `#96551A`, medium `#6F5D10`, low `#2E6B38`

Dark:

- Background `#1E1C1A`, panel `#262220`, hover `#322C28`, desk `#211D1A`,
  rule `#3A332E`, control `#8A8177`
- Text `#F5F1EA`, secondary `#D8D0C4`, muted `#B3A99C`
- Accent `#D08A8A`, on-accent `#1E1C1A`
- Risk: critical `#E8A49B`, high `#EFC08D`, medium `#DCC982`, low `#A9D3AE`

Radius: control 8px, surface 12px. Contrast verified by script: every text
pair is 4.5:1 or better (ink on white 16.99, muted on white 5.74, muted on
tint 5.20, burgundy on white 9.25, white on burgundy 9.25, high 5.82, medium
6.46, low 6.41, secondary on white 7.92; all dark pairs 6.22 or better).

## Type

One font everywhere: Libre Franklin Variable (`@fontsource-variable/libre-franklin`,
weight 100-900), for headings and body. Source Serif 4 and IBM Plex Mono
were removed, including the vite preload plugin, which now preloads Libre
Franklin. Sizes: display/page `clamp(2.375rem, 5vw, 3.5rem)`, section 1.5rem,
body 1rem, small .875rem, prominent numbers 1.25rem. Tracking -.03em on
display titles, -.02em on section titles. Tabular numerals for figures and
ids (no monospace as costume).

## New skills applied (section 17 round)

The library grew to 124 skills. These were used on AuditMind, per screen:

- theme-factory: ran against the brief's pinned palette and font. Its Modern
  Minimalist preset (grayscale, no accent) and Desert Rose preset (dusty
  rose, deep burgundy `#5d2e46`) do not fit the brief. Per the skill's
  "Create your Own Theme" path, the brief's palette IS the custom theme
  ("The Evidence Room"). Outcome: no palette or font change. The brief wins
  over the skill where they conflict (single font, pinned burgundy).
- motion-design (LottieFiles, MIT): Corporate archetype for all timing.
  Durations 200-400ms, easing cubic-bezier(0.2,0,0,1) (our signature curve
  is cubic-bezier(0.23,1,0.32,1)), 0-3 percent overshoot, entrance
  decelerates, exit accelerates, never linear for spatial movement, never
  opacity-only for important state changes.
- framer-motion-core, framer-motion-variants, framer-motion-react (C-Jeril,
  MIT): installed framer-motion 14.14.0. Lifecycle-tied animations are
  motion components: finding panels slide with AnimatePresence exit, toasts
  enter and exit with AnimatePresence, routes fade and rise. Shared variants
  live in `apps/web/src/lib/motion.ts` (hidden/visible/exit state machine).
- accessible-animation: tiered reduced motion. Movement is removed under
  reduced motion (Tier 1), not just softened. PageTransition, ToastViewport
  and the finding panels check `useReducedMotion()` and render plain
  elements when it is on. `MotionConfig reducedMotion="user"` in App.tsx
  stays as the safety net. The CSS global net uses 0.01ms durations (not
  0s), per the skill, so state changes still land.
- review-animations: self-review of the motion work against Emil Kowalski's
  craft bar. Findings applied: mark-in shortened 800ms to 600ms; reduced
  motion CSS changed from a kill switch (`animation: none`) to the 0.01ms
  net. See "Unapplied rules" for the two findings kept with reasons.
- micro-interaction, animation-vocabulary, page-transition-animation: press
  scale and hover/focus states on every interactive element; motion named
  by purpose (drawer, route, toast, mark-in); route transitions.
- animation-performance, optimize-web-animations, 60fps-animation:
  transform and opacity only, everywhere. Progress bars animate
  `transform: scaleX`, the progress ring animates `stroke-dashoffset`,
  panels animate x and opacity. No layout properties.
- find-animation-opportunities: audit that confirmed the progress bars and
  ring needed transitions (they had none) and that no screen needed a
  stagger (one entrance per container, no everything-at-once).

Skills checked and not used, with reasons: gsap-* (AuditMind animates with
React, so framer-motion fits; GSAP would add a second animation system),
lottie-animation (no Lottie assets in this app), staggered-word-reveal (no
word-by-word reveals; the brief wants plain reading), cinematic-gsap-lenis
(motion system for marketing pages, not a working tool), tailwind-v4 /
tailwindcss (project is on Tailwind v3 config; no migration in a redesign),
oklch-skill (tokens are hex by brief; no OKLCH migration), swiss-design /
minimalist-ui / industrial-brutalist-ui (look directions that conflict with
the evidence-room brief), vercel-* composition and view transitions (React
Router app, not Next.js). The four brief exclusions still stand: ThinkUI
(needs Siva's account key), Stitch MCP (not configured), scroll-world
(needs Siva's say-so plus budget), Uizze paid library (not bought).

## Animations per screen

All durations below are the standard timings. Under reduced motion every
one of these is removed (plain render), per accessible-animation Tier 1.

- Landing: route fade and rise on entry, 240ms. Hover and focus states on
  buttons and links. No decorative pulse.
- Dashboard: route fade and rise, 240ms. Progress bars draw with a 400ms
  transform transition when values change. Press scale on buttons.
  Skeleton loading while contracts load.
- Contract view, finding tab: panel slides in from 10px with a fade,
  220ms in, 160ms out (AnimatePresence mode="wait"). Clause highlights
  fade in with a 600ms burgundy tint wash plus a 2px burgundy underline
  when a finding is selected. Clause rows show a Check icon for the
  selected clause, so selection is not carried by color alone.
- Contract view, document tab: same panel slide, 220ms in, 160ms out.
- Contract view, compare tab: same panel slide, 220ms in, 160ms out.
- Contract view, chat tab: same panel slide, 220ms in, 160ms out.
- Upload: progress ring draws in while a contract is read (400ms
  stroke-dashoffset transition, real percent), plus the progress bar.
  Skeleton loading while a document loads.
- Login, not found: route fade and rise, 240ms. Toasts slide up and fade,
  200ms in, 160ms out, with AnimatePresence exit.
- Toasts everywhere: 200ms in, 160ms out.

CSS keeps only value-driven or state-driven motion: the evidence-mark
keyframe, progress ring and bars, press scale, hovers. Lifecycle-tied
motion (panel enter/exit, toast enter/exit, route enter) is framer-motion,
because exit animations are impossible in pure CSS without manual
orchestration.

Route transition deviation: 240ms, not motion-design's 400-600ms page
transition row. Emil's frequency rule says frequent actions (route changes
tens of times a day in a working tool) get reduced animation, so the route
fade is kept short and shallow (4px rise).

## Copy changes

- "AI contract review" becomes "Read a contract". "Clause matched" becomes
  "This part matches". "Risk score" becomes "What needs a second look".
  "Analyzed / Analyzing" becomes "Read / Reading". "Analysis pipeline
  processing failed" becomes "The reading failed. Try again." "Risk
  rationale" becomes "Why it needs a second look". "Risk level" becomes
  "Level". "Clauses analysed" becomes "Clauses read". "AI output needs
  legal review" becomes "Findings need legal review". "Average score"
  becomes "Average". "Risk distribution" becomes "What needs a second
  look". "Risk over time" becomes "Findings over time". "Go to contracts"
  becomes "All contracts" (one label per action). Page title is now
  "AuditMind | Read a contract". Report markdown uses the same plain words
  ("# Contract Review", "Overall:", "Critical:", "Level:", "This part
  matches:", "Clauses read:").
- Harness assertions constrain some strings; those were not renamed
  (aria-labels, button names, headings and report regexes the screenshot
  harness asserts on).

## Detector results

- Uizze slop count, per screen (manual, section 1 rules): 1 accent hue
  for primary actions (burgundy; risk hues are semantic status, not
  accents); 0 radii outside the stated scale (control 8, surface 12);
  0 emoji; 0 gradients; 0 different labels for the same action after the
  "All contracts" fix; 0 glass effects; one warm grey family; loading,
  empty, error and retry states all present.
- Unslop detector: `detect --list-rules` shows exactly 33 rules. Scan of
  `apps/web/src` finds nothing in 41 files, 0 findings, no waivers needed.
- Impeccable: source scan of `apps/web/src`, 49 files, no findings (regex
  rules only; page-level rules need a rendered page). Page-level scan of
  the built app at `/` and `/login` via the running preview server: 0
  findings after one fix. The first scan found
  `border-accent-on-rounded` on the login card (3px burgundy top border on
  a 12px rounded card); the border was removed and the scan re-run clean.
  Authenticated screens are covered by axe in the screenshot harness
  (see below), which runs the same tiny-text and contrast checks on the
  rendered page.
- Hallmark sloplint: clean. 0 FAIL, 0 REFLEX, 0 WARN across 25 files.
  (First run had 3 WARNs: two dark surfaces with no text colour, one
  hairline border with a wide soft shadow. All three fixed and re-run.)
- better-interface review, applied in order (accessibility, layout,
  writing, typography, colors, UI): one HIGH finding, selection carried by
  color alone on clause rows, fixed with a Check icon on the selected
  row. Everything else passed: aria-labels on icon-only buttons,
  focus-visible rings, native elements, labels, reduced motion respected,
  44px targets, one spacing scale, verb-first buttons, plain copy, one
  font and scale, contrast 4.5:1 or better, one button style, one radius
  scale, no dead buttons. Rendered review confirmed against the
  screenshots below.
- Unslop vs Impeccable comparison: both clean on source. Impeccable's
  page-level rules were then run on the built output (above) to cover what
  the source scan cannot see.

## Tests

Before (baseline, base `e436c36a`): web 52 pass, API 188 pass, ML 27 pass
plus 63 subtests, scripts 3 pass. After (final code): web 52 pass, API 188
pass, ML 27 pass plus 63 subtests, scripts 3 pass. No behaviour change
beyond the redesign. ML setup needed a retry: the first pip install was
interrupted by a daemon restart mid-install (partial transformers, no
pytest); the venv was repaired with a re-run of `setup:ml` plus a pytest
install, and the suite then passed 27 plus 63 subtests in 7.90s.

## Screenshots

Local only, under `docs/redesign/wave4/screenshots/` (never pushed;
snapshot pushes are text only). 55 files: 12 before shots (wave-3 build
from a pristine clone at `e436c36a`) and 43 after shots, including a
1200x630 social preview.

- After phase: 44 page states passed axe and viewport checks (landing,
  login, not found, dashboard, analysis, decision, document, comparison,
  chat, upload; mobile 390; widths 375, 768, 1024; dark analysis).
- Verify phase: 63 page states passed axe and viewport checks (dark
  screens, 320 width, 768 width).
- Contract text stays readable at 390 and at 320 with no horizontal
  scroll; the harness asserts no overflow on every state and it passed.
- The wave-3 known gap does not apply here: the harness mocks Supabase
  auth and the API, so real dashboard and contract-view screenshots were
  captured without a live Supabase session.

## Reduced-motion bypass and the frozen timeline

While verifying, the harness failed twice on panel swaps after a page
reload. Root cause, proven with a minimal repro: the harness sets a fixed
clock (`page.clock.setFixedTime`), which holds the animation timeline
still. After a reload, framer-motion enter animations froze at opacity 0
and exit animations froze mid-flight (opacity stuck at 1, x at 10px), so
AnimatePresence mode="wait" never mounted the next panel. Without the
fixed clock the same sequence works. Real users are unaffected (their
timelines run normally), but the failure is real: any held-still timeline
freezes an exit-gated swap.

Fix: when the reader prefers reduced motion, PageTransition, ToastViewport
and the finding panels render plain elements with no motion at all
(`useReducedMotion()` gate, Tier 1 removal per accessible-animation). The
harness always sets reduced motion, so its screenshots are deterministic
and its swaps are instant. After the fix, the full after phase passed
(44 states) and the verify phase passed (63 states), and the minimal repro
of the failing sequence (save decision, reload, swap clause, Next
undecided) passes with the fixed clock on.

## Unapplied rules, with reasons

- review-animations: panel animation fires on keyboard navigation (arrow
  keys move between clauses) as well as on pointer clicks. Kept, because
  the slide marks which finding is open (state indication) and is minimal
  (220ms, 10px); giving keyboard and pointer two different feels would be
  worse. The alternative (no animation on keyboard) was considered and
  rejected for that reason.
- review-animations sub-300ms budget: the evidence-mark wash runs 600ms.
  Kept, because it is a background-only fade (no movement, no layout
  impact), the content is readable at once, and 300ms would read as a
  flicker rather than a highlight settling. Shortened from 800ms to 600ms
  in review.
- No stagger anywhere: entrances are single-element per container, so
  there is nothing to stagger. Staggering single panels would add motion
  with no purpose.
- Impeccable craft floor lists progress rings as a refuse when they stand
  in for content. The brief explicitly asks for a progress ring while a
  contract is read, and this one shows real progress data (percent from
  the reading job), so the brief wins here.

## Files changed

27 files changed, 455 insertions, 604 deletions, plus new
`apps/web/src/lib/motion.ts`. Notable: tokens and CSS rewritten to the
evidence-room palette, Libre Franklin throughout, framer-motion added
(`framer-motion ^14.14.0`, separate `motion` chunk, 152 kB / 52 kB gzip),
font preload plugin retargeted to Libre Franklin, copy rewritten in plain
words across landing, dashboard, upload, contract view, login, report
markdown and job status strings. Screenshots are local only and are not
part of the push.
