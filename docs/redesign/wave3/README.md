# AuditMind wave 3: notary desk ledger

## Identity in one line

A notary desk ledger: deep green ink on cream ledger paper, monospace clause numbers, ruled lines, stamp-like status marks, subtle paper grain, and clause panels that pull open like drawers.

## Base

Base main head `0172ec42`. While this wave was running, main moved to `e17f6b13` ("Render an unexpected stored review outcome instead of undefined", a logic fix that adds `reviewLabel` in `apps/web/src/lib/review.ts` and uses it in `ReviewDecision.tsx`, `report.ts` and `contract-view.tsx`). The wave was rebased onto `e17f6b13` instead of pushing over it: the working copy now carries both the logic fix and the redesign, and the tests below ran on that merged state. The working copy is a fresh clone at `~/workspace/work/wave3/auditmind/`. The stale copy at `~/workspace/projects/AuditMind/` is not used. Wave 2 left a cool slate and cobalt "Counsel's ledger" theme; this wave replaces that identity while keeping every route, state, and behavior.

## References

| Source | Pattern borrowed |
| --- | --- |
| Mobbin, Stripe dashboard | Align comparative figures and keep their labels close. |
| Mobbin, Linear project dashboard | Let the active work surface lead the hierarchy. |
| Mobbin, Linear empty inbox | Keep the empty message short and give it room. |
| Page Flows, DocuSign upload and sign flow | Keep the operation that completes the step separate from the document body. |
| A notary ledger book | Ruled rows, a margin line, stamp marks, and one ink color for everything that acts. |

## Palette (exact colors)

One accent hue: deep green ink. One warm grey family: paper browns. Risk levels keep labelled semantic colors, and each carries a text label as well as its color.

Light theme, cream ledger paper:

| Token | Value | Role |
| --- | --- | --- |
| `--bg-base` | #f4efe2 | Desk, the paper the sheets sit on |
| `--bg-panel` | #fdfaf1 | Sheet, the surface that holds content |
| `--bg-desk` | #ece5d2 | Recessed desk area, reading surfaces |
| `--bg-hover` | #e9e1cb | Hover fill |
| `--rule` | #cfc3a2 | Ruled lines and borders |
| `--control` | #7d7260 | Control borders |
| `--text-primary` | #1d1a12 | Ink, headings and body |
| `--text-secondary` | #463f30 | Supporting text |
| `--text-muted` | #57503f | Captions and counts |
| `--accent` | #1e4d2e | Deep green ink, the only action color |
| `--on-accent` | #f8f5ec | Text on the accent fill |
| `--risk-critical` | #8a2f24 | Seal red, critical risk |
| `--risk-high` | #96551a | High risk |
| `--risk-medium` | #6f5d10 | Medium risk |
| `--risk-low` | #2e6b38 | Low risk |

Dark theme, inkwell green-black:

| Token | Value | Role |
| --- | --- | --- |
| `--bg-base` | #131c15 | Desk |
| `--bg-panel` | #1a271e | Sheet |
| `--bg-desk` | #16211a | Recessed area |
| `--bg-hover` | #223327 | Hover fill |
| `--rule` | #3a4636 | Ruled lines and borders |
| `--control` | #8b957f | Control borders |
| `--text-primary` | #f0ecdd | Ink |
| `--text-secondary` | #cfc8ae | Supporting text |
| `--text-muted` | #a8a488 | Captions and counts |
| `--accent` | #a7cfae | Light green ink |
| `--on-accent` | #131c15 | Text on the accent fill |
| `--risk-critical` | #f0a49b | Critical risk |
| `--risk-high` | #f2c08d | High risk |
| `--risk-medium` | #dcc982 | Medium risk |
| `--risk-low` | #a9d3ae | Low risk |

Contrast pairs measured against the surface they render on: ink on paper 16.6:1, green accent on paper 9.3:1, seal red on paper 8.0:1, muted text on paper 7.7:1. All pass 4.5:1. Dark pairs: paper text on sheet 13.1:1, light green accent on sheet 9.0:1.

## Typeface

One typeface for prose: Source Serif 4, for display, body, and labels. IBM Plex Mono has one job only: clause numbers, stamp marks, and numeric metadata. Clause numbers render in mono in the index, the finding header, the document view, and comparison columns. Numbers that change use tabular figures. Body text is 16 px with 1.6 line height. Headings are 1.1 line height with balanced wrapping. Reading measure is capped at 68 characters.

## Layout language

- The centered workspace stays at 85 rem for the review desk and 80 rem for public pages.
- Sheets are flat paper with a 1 px ruled border. Elevation is reserved for floating surfaces only: the login form and toasts.
- Ruled lines separate rows in the register, the clause index, the document sections, and the step list. Groups are separated by space first, rules second.
- Reading surfaces carry a ruled baseline: a repeating 1.75 em line grid under the sample clause, the original clause text, and the document sections, so text sits on the lines.
- Paper grain is a subtle SVG turbulence tile on the desk background only, at 4 percent opacity. It never sits under text.
- The margin bracket from wave 2 stays as the recurring mark on notes and empty states.
- Radius scale: 0 for stamps and ruled rows, 8 for controls, 16 for sheets. Nothing else.

## Motion and animation plan

Motion answers an action. Nothing moves on load except the route itself, and nothing decorates.

| Moment | Motion | Duration and easing |
| --- | --- | --- |
| Clause panel opens | Drawer pull: content slides 10 px from the reading edge and fades in | 220 ms, ease-out |
| Review tab switches | Same drawer pull on the new panel | 220 ms, ease-out |
| Route changes | Page fades in | 160 ms, ease-out |
| Toast arrives | Slides up 8 px and fades in | 200 ms, ease-out |
| Button press | Scales to 0.97 | 140 ms, ease-out |
| Hover on rows and controls | Background color crossfade only | 140 ms, ease-out |
| Progress fills and risk bars | Scale from the leading edge | 200 ms, ease-out |
| Loading | Static skeleton blocks, no shimmer | None |

Rules: transform and opacity only, never width, height, top, or left. Never `transition: all`; every transition names its properties. No staggered entrances, no shimmer, no floating elements, no scroll-driven motion. `prefers-reduced-motion` removes every animation and transition through the existing global rule, and content stays visible.

## Detail states

- Empty: short sentence naming what belongs there, one next action. Demo, no contracts, no clauses, no matches, and empty chat each keep their existing copy.
- Error: the failure named beside the control that can fix it, with a retry action. Login, dashboard refresh, clause load, decision save, and chat reconnect keep their existing messages.
- Forms: visible label on every field, placeholder shows an example format only, errors sit under the field and focus moves to the first invalid field. Inputs are 16 px so mobile Safari does not zoom.
- Tables and lists: the register and clause index use ruled rows, mono numbers, and stamp marks. Scores are tabular numerals.
- Buttons: one primary style (green ink fill), one outline, one ghost, one danger. One label per action everywhere: "Upload contract", "Export report", "Clear filters", "Retry review".
- Focus: a 2 px ring in the accent color, offset 4 px, appearing instantly on keyboard focus.
- Touch targets: 44 px on touch, 40 px on desktop pointers.
- Dark theme: the same tokens remapped, grain stays off dark sheets, stamps keep their double border.

## What changes in this wave

1. `apps/web/src/styles/tokens.css`: warm cream and green ink tokens, both themes, new stamp and ruled tokens.
2. `apps/web/tokens.json`: the same values mirrored.
3. `apps/web/src/index.css`: grain, ruled lines, stamp marks, clause numbers, drawer animations, toast slide.
4. `apps/web/src/components/ui/badge.tsx`: status badges become stamp marks.
5. `apps/web/src/pages/contract-view.tsx`: clause numbers in mono, drawer panel keys on tab content.
6. `apps/web/src/pages/landing.tsx`: sample section label in mono, ruled sample paper.
7. `apps/web/src/lib/theme.tsx`: theme-color meta values match the new paper and ink.
8. `apps/web/src/components/PageTransition.tsx`: route fade-in.
9. `design-system/MASTER.md` and `.interface-design/system.md`: record the new identity.
10. No logic, API, ML, migration, or copy changes beyond the class and token edits above.
11. `apps/web/src/index.css` (second edit): `.ledger-status` gains `justify-items: start` so the status stamp hugs its text instead of stretching across the grid column. Found by reading the dashboard screenshot after the first build; verified with a fixture render against the rebuilt stylesheet (stamp 77 px wide, text 73 px).

## Rules not applied, with reasons

- Scroll-world: paid backends, needs Siva's approval. Not run.
- ThinkUI: needs Siva's account key. Not connected, not used.
- Stitch MCP: not configured. Not used.
- Uizze $9 reference library: not bought. The free anti-ui-slop skill rules are applied instead.
- Taste shader and WebGL moments: a contract review workspace is not a tech marketing page; shader effects would break the ledger identity.
- Hallmark hero rules (seven-word headline, one section per screen): the workspace is an Operate surface, not a landing page; the landing keeps its existing structure and the review desk keeps its working layout.

## Verification (actuals)

| Check | Result |
| --- | --- |
| Web suite | 52 passed, 0 failed (11 suites). 51 from the wave plus the `reviewLabel` test that arrived with `e17f6b13`. |
| API suite | 188 passed, 0 failed |
| ML suite | 27 tests passed, 0 failed, 0 skipped, plus 63 subtests (36 clause battery, 6 label, 7 score, 5 response, 5 input, 4 route). The 12 service tests skipped on the first run because fastapi was missing from the venv; installing fastapi and httpx into the venv only (no repo change) brought all 27 green. |
| Scripts suite | 3 passed, 0 failed |
| Web build | Exit 0, built in 2m 30s (merged build, on top of `e17f6b13`, with the stamp fix) |
| Impeccable detect | Source scan of `apps/web/src` (48 files): no findings. Rendered-page scan of the landing, login and 404 pages (DOM dumped from the running preview through the relay route, stylesheet beside it): 0 errors, 6 warnings, all `cramped-padding` on the landing page. The 2 error-severity rules in the 62-rule catalog never fired, so there is nothing at P0 or P1. The 6 warnings are false positives: every flagged element already carries its inset through `padding-block` (step list items 16 px, editorial sections 32 px, sample panels 16 to 32 px), which the static detector does not resolve, and the rendered screenshots show the spacing plainly. No code was changed to chase the detector. The earlier `flat-type-hierarchy` note from a run without the stylesheet went away once the stylesheet was beside the HTML. 3 advisories, all `repeating-stripes-gradient`, cover the ruled baseline under clause text; the ruled lines are the ledger material itself, a deliberate choice, so they stay. |
| Unslop detect (33 rules) | `detect apps/web/src --platform web`: nothing found in 40 files, exit 0 |
| Slop counts per screen | See the table below |
| Screenshots | 17 files under `docs/redesign/wave3/screenshots/`, listed below |

## Slop counts per screen

Counted from the rendered screenshots and the token files, using the Uizze rules. One accent hue everywhere (deep green ink; risk colors are semantic and always carry a text label). Radius scale 0 for stamps and ruled rows, 8 for controls, 16 for sheets, and nothing outside it. No emoji, no decorative gradients, no glass, one warm grey family.

| Screen | Accent hues | Radii outside scale | Emoji | Decorative gradients | Duplicate action labels | Glass surfaces |
| --- | --- | --- | --- | --- | --- | --- |
| Landing, 1440 and 390 | 1 | 0 | 0 | 0 | 0 | 0 |
| Dashboard, 1440 and 390 | 1 | 0 | 0 | 0 | 0 | 0 |
| Contract view finding, 1440 | 1 | 0 | 0 | 0 | 0 | 0 |
| Contract view document, 1440 and 390 | 1 | 0 | 0 | 0 | 0 | 0 |
| Contract view chat, 1440 and 390 | 1 | 0 | 0 | 0 | 0 | 0 |
| Comparison, 1440 and 390 | 1 | 0 | 0 | 0 | 0 | 0 |
| Upload, 1440 and 390 | 1 | 0 | 0 | 0 | 0 | 0 |
| Login, 1440 | 1 | 0 | 0 | 0 | 0 | 0 |
| Not found, 1440 | 1 | 0 | 0 | 0 | 0 | 0 |
| Social preview, 1440 | 1 | 0 | 0 | 0 | 0 | 0 |

Contrast pairs measured from the shipped tokens with a WCAG calculation: ink on paper 16.6:1, green accent on paper 9.3:1, seal red on paper 8.0:1, muted text on paper 7.7:1, dark paper text on sheet 13.1:1, dark light-green accent on sheet 9.0:1. All pass 4.5:1.

## Screenshots

Saved under `docs/redesign/wave3/screenshots/` in the working copy only. PNG files stay local and never go through the text-only snapshot push.

- after-landing.png, after-landing-mobile.png
- after-dashboard.png, after-dashboard-mobile.png
- after-analysis.png, after-analysis-mobile.png
- after-decision.png
- after-document.png, after-document-mobile.png
- after-chat.png, after-chat-mobile.png
- after-comparison.png, after-comparison-mobile.png
- after-upload.png, after-upload-mobile.png
- after-login.png
- after-not-found.png
- after-social-preview.png

Before shots for this wave are the wave 2 ledger captures in `docs/redesign/ledger/screenshots/` (before-analysis-1440.webp, before-dashboard.webp and the rest), which show the base state this wave replaced. The layout did not change structurally in this wave, only the identity (tokens, stamps, ruled paper, mono clause numbers), so the wave 2 captures stand as the before record.

Two caveats, stated plainly. First, the dashboard shots predate the final one-line stamp fix: they show the status stamp stretched across its column. The fix was verified separately with a fixture render against the rebuilt stylesheet (stamp 77 px wide against 73 px of text), but the dashboard itself could not be re-rendered because it needs a live Supabase session and no credentials are in this checkout. Second, the fixture render used for that check lives only in /tmp (`/tmp/am-stamp-fixed.png`) and is not part of the repo.
