# AuditMind Look Sheet (Wave 10, the evidence desk)

## Signature Idea

This product feels like an evidence desk with a case file open on it, so
everything looks and moves like cream paper, dark ink and one deep teal
seal. The silk aurora drifts behind the framed arch photograph and in
the divider bands, the way light moves across a desk.

## Color

One background, one ink, one accent. Colors come from the desk itself:
paper, cream desk, ink, deep teal.

- Paper `#FFFFFF`, tint `#F7F3EE`, sepia `#EFE6D6`, ink `#1E1C1A`
- Secondary `#57504A`, muted `#6B6560`, hairline `#E5E0D8`, control `#9A9186`
- Deep teal `#155E63`, deep teal dark `#0E4A4E`, soft teal `#D9E9E9`, on-accent `#FFFFFF`
- Risk levels are status, not accents: critical `#7C2D2D`, high `#96551A`,
  medium `#6F5D10`, low `#2E6B38`
- Dark: background `#1E1C1A`, panel `#262220`, desk `#1C2424`,
  sepia `#2A241F`, text `#F5F1EA`, accent `#7FBFC3`

No violet, no lavender, no purple to blue glow, no rainbow gradient. The
aurora is teal on teal only, layered radial gradients, never a
multi-color wash.

## Type

- Headlines: Crimson Pro Variable, weight 500, for large headlines only
  (landing headline, page titles, footer name). Tracking -.02em, -.03em
  on the hero. Hero size is fluid: `clamp(2.75rem, 6vw, 5rem)`.
- Interface: Libre Franklin Variable, weights 400, 500 and 600 at most.
- Body text never wider than about 70 characters per line. Figures are set
  as evidence numbers: tabular numerals, 1.5rem to 1.75rem at weight 500.

## Shape

- Control 8px, surface 8px. The framed arch is a round arch top
  (999px) over an 8px base, framing a real photograph.
- One line style (1px hairline), one shadow style (hairline inset only),
  one icon set (Lucide, 16 to 18px, stroke 1.5).
- Texture: paper. Used in two places only: the cream desk ground on the
  landing masthead and the sepia footer ground in dark mode. The footer
  in light mode is solid deep teal.

## Space

Slow and roomy on the landing page, tight and exact on the working
screens. Every spacing value sits on the 4px scale.

## Movement personality

Dramatic and cinematic. Exactly one easing curve for everything:
`cubic-bezier(0.22, 1, 0.36, 1)`.

- Page load: the hero arrives in a short staged entrance. The headline
  rises one word at a time out of a mask (400ms per word, 50ms apart),
  then the seal stamps in last on the arch (240ms). No looping motion.
- The silk aurora drifts slowly (36s to 48s, alternate) behind the arch
  and in the divider bands. It never sits behind headline text.
- Hover and press: 140ms. Panels 220ms in and 160ms out. Toasts 200ms in
  and 160ms out. Route fade 240ms. Progress bars and rings 400ms.
- The evidence-mark wash is 600ms, background only.
- Scroll-driven motion is arithmetic on scroll progress, never a CSS
  transition on a property the scroll writes every frame.
- Under reduced motion every one of these is removed and the page renders
  plain. Nothing is lost.

## The Signature Moment

The framed arch hero: a real photograph of a desk with papers, framed
in a round arch, with the silk aurora drifting behind it and a deep teal
seal stamping in last. The supporting moment is the headline rising word
at a time. One moment plus one supporting moment per page, no more.

## Photographs

Real photographs only, from Unsplash, remote `images.unsplash.com`
URLs so the repo stays text only, every URL curl verified (HTTP 200,
content-type image) before use.

- Hero arch: a hand signing a paper agreement on a desk covered with
  papers. `photo-1450101499163-c8848c66ca85`, portrait crop 900x1200.
- About arch: a notebook and a laptop on a wooden desk.
  `photo-1454165804606-c3d57bc86b40`, portrait crop 800x1000.
- Credit sits in one footer line: "Photograph: Unsplash." No caption
  under any image.
- Every arch holds on a deep teal ground if its photograph fails to
  load, and a failed image hides itself instead of showing a broken
  frame.

## The Scroll Moment

The case film, vanilla JS and CSS only: a tall section with a sticky
frame inside it. Scrolling parts the file (the contract sheet slides
away, the findings sheet rises), turns and presses the teal seal, then
draws the teal route from Upload to Read to Decide. Phone and reduced
motion render the final state with no pin and no scroll morph. No
Three.js, no GSAP, no canvas flow field.

## The Aurora Layer

Hand built in plain CSS in the direction of the UX Pilot Gradient Studio
lab: layered radial gradients in teal tones, soft blur, slow drift.
It sits behind the hero arch and in the divider bands only, never behind
headline text. The exact lab export would need a free UX Pilot account;
the build uses hand written CSS in the same direction and claims
nothing else.

## Ledger check (Step 4)

Checked against `~/workspace/design-ledger.md` before building. The
closest row is HireMind, which shares only the hero form (an arch) and
the real photograph: it differs on accent (plum vs deep teal), headline
font (Bitter vs Crimson Pro), corners (6px vs 8px) and movement
personality (measured and stately vs dramatic and cinematic). No row
matches on 2 or more of accent family, headline font, corner style,
movement personality and hero layout type. Note: the AuditMind row in
the ledger still records the wave 8 burgundy and Newsreader version;
this sheet records the wave 10 direction (deep teal, Crimson Pro, real
photograph arch, silk aurora) and the ledger row needs updating to
match it.
