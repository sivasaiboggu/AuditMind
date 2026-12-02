# Wave 8: AuditMind redesign (video method, 2 Dec 2026)

Six prompts in order, from the video "This Claude Skill Changed Web
Design Forever!" (youtu.be/85Avki4ihNE). Base ea3bedd7. Worked in the
repo's own React and Vite stack, not as single HTML files.

1. Baseline: `screenshots/before-*.png` (1440, 768, 390). The wave 7
   evidence room as it stood: framed arch hero, sample NDA, three steps.
2. Taste Skill (software, AI contract review): the hero now owns the
   first screen on a wide desk (`min-height: calc(100svh - 4rem)`), and
   the first screen carries one hard fact: "Reads PDF, DOCX and TXT
   files up to 15 MB." No purple, no centered hero, no icon cards.
3. Algorithmic Art: "Ruled Current", a seeded flow field of thin ruled
   lines on the cream desk, one line in twenty four in seal burgundy.
   Chosen seed 42, 180 lines, speed 1, accent every 24. Philosophy in
   `generative-philosophy.md`, live explorer in
   `evidence-room-flow.html` (seed, speed, line count, color controls).
   Two canvases in the app: the lower one draws the whole page once on
   load, the upper one carries the slow drift. Fewer lines on phones,
   paused off-screen, still page under reduced motion.
4. Meng To Three.js and GSAP: the wax seal scroll story
   (`SealScroll.tsx`). The seal turns through the three steps while the
   matching text arrives in sync: flat on upload, on its edge and
   rougher while reading findings, ring closed once decisions are
   recorded. Pinned and scrubbed on desktop, plain and still on phones.
5. Stacked, with the four fixes: fewer lines and pause off-screen on
   phones, no 3D spin on calm sections (the seal only breathes), reduced
   motion respected (static seal, all steps full strength, still hero),
   every section checked at 1440, 768 and 390. See `final-*.png`,
   `final-seal-*.png`, `final-bottom-*.png`, `final-reduced-*.png`.
6. Skill Creator: brand skill at `~/.agents/skills/auditmind-brand/`,
   tested by building the About page (`/about`, linked in the footer).

## Tests

Baseline and final, all green: scripts 3, API 188, web 57 (52 before
plus 5 new flow-field determinism tests), ML service 27. Total 275.

Note: the checkout's node_modules arrived corrupt (esbuild binary
segfaulted, several packages missing package.json). Repaired with a
clean `npm ci`; no source or lockfile version changed. The task brief
said 250 tests; the measured total is 275.

## Notes

- Migration 20261025000004_clause_matched_terms.sql stays unapplied by
  design; nothing in this round touches it.
- No BERT claim anywhere in code, copy, or docs.
- The full-page screenshot leaves a blank stretch where the pinned
  seal section reserves scroll space; that is a capture artifact of
  pinned sections, not a page bug. The seal chapters, the caution note
  and the footer were verified in normal viewport shots instead.
- Screenshots are PNGs and stay local only; snapshot pushes are text
  only, so they need a real git push from Siva's machine.

## Rework, 2 Dec 2026 17:05 IST (four skills only, complete UI change)

Siva redirected the round: use only the four skills kept recently
(Taste Skill, Algorithmic Art, Meng To Three.js and GSAP, Scrolltide
AI Studio) and change the UI completely, best and perfect. The wave 8
work above is the starting point (head d09ec08); everything below
replaces it.

1. Baseline: `screenshots/rework/before-*.png` (1440, 768, 390, dark,
   mobile), the d09ec08 state as it stood.
2. Taste Skill (software, AI contract review): the hero is now the
   dealt centred hero: a news pill, a centred headline, two pill
   buttons, then the sample finding as the product's own window rising
   below. The dealt dark palettes clashed with the client's own brand
   colours, so the brand colours (cream desk, burgundy seal) were kept
   through `start.mjs brand`. The dealt type pairing (Instrument Sans
   + DM Mono) was passed over for the same reason: Newsreader and Libre
   Franklin are the client's own type. A mono face (system stack) was
   added for readouts only.
3. Algorithmic Art: Ruled Current, new page. Seed 17 (was 42), 200
   lines, speed 1, accent every 24. New: a clear zone across the top
   third of the hero, so the lines part around the headline block and
   gather under it. Philosophy and explorer updated.
4. Meng To Three.js and GSAP plus Scrolltide: the wax seal scroll story
   became the case film (`CaseFilm.tsx`, choreography in
   `lib/case-film.ts`, tested). One scroll moment: the file parts (the
   contract sheet slides away, the findings sheet rises), the seal
   turns and presses shut, then a burgundy route draws itself from
   Upload to Read to Decide with the seal riding it, and each step lands
   on its station. Pinned and scrubbed on desktop (2400px), open and
   still on phones, final state under reduced motion. Started from the
   SELENE shape (layered parting plus a drawn route), rebuilt in this
   project's own React, GSAP and Three.js stack with code-built layers,
   no downloaded media.
5. Stacked, with the four fixes: fewer lines and pause off-screen on
   phones, no 3D motion on calm sections (the caution note and footer
   stay still), reduced motion respected (static film, still hero),
   every section checked at 1440, 768 and 390. See
   `screenshots/rework/after-*.png` and the film checkpoints.
6. Skill Creator: the AuditMind brand skill at
   `~/.agents/skills/auditmind-brand/` was updated to the new complete
   design (no second skill), and tested by rebuilding the About page
   with it.

App screens were redesigned with the landing, not left as they were:
pill actions everywhere, mono readouts, risk spines on the clause index
and the contract rows, the risk figure set large in the display serif,
a saved decision stamped on the file, and the upload dropzone as a file
tray with a double rule. Every feature, all content, section order,
backend logic and the stack are unchanged. The framed arch hero and the
old seal scroll section are gone; `HeroArch.tsx` and `SealScroll.tsx`
were deleted.

## Tests (rework)

Scripts 3, API 188, web 66 (57 before plus 3 new clear-zone tests and
6 new case-film tests), ML service 27. Total 284.

## Notes (rework)

- Migration 20261025000004_clause_matched_terms.sql stays unapplied by
  design; nothing in this round touches it.
- No BERT claim anywhere in code, copy, or docs.
- The full-page screenshot leaves a blank stretch where the pinned
  film section reserves scroll space; that is a capture artifact of
  pinned sections, not a page bug. The film chapters were verified in
  normal viewport shots at scroll checkpoints instead.
- Screenshots are PNGs and stay local only; snapshot pushes are text
  only, so they need a real git push from Siva's machine.
