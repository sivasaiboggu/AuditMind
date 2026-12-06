# AuditMind Look Sheet (Wave 11, Terrazzo)

## Signature Idea

This product feels like an evidence desk with the file itself on it, so
everything looks and moves like off-white paper, near-black ink and one
rust signal. The file is a specification sheet: the agreement
photographed flat-on in a square plate card, its clauses listed below
as ruled rows with mono codes, the clause that needs the closest look
marked in rust.

## Hallmark Picks

**Hallmark v2.0.0**

- **Shape** - Split Studio, from draw 295fd2 - genre modern-minimal - job: start a review, the action in the hero and in the closing band
- **Theme** - Terrazzo, dealt 3/3 (off-white paper, ink, rust signal, Syne 700 heads over Onest, JetBrains Mono codes, square cards ruled in ink over a hard offset) - clears Coral on the desk (too soft, too close to a journal) and Vantage (dark, lime, wrong for a calm legal desk)
- **Chrome** - nav: banner over a retracting bar (kept header, double rule under it) - footer: a colophon block, ink band, name large in Syne
- **Hero** - Poster: headline block left, the evidence file on the ledge right, the sample finding below as the product's own window
- **Signature** - the evidence file as a spec sheet: the sample NDA photographed flat-on, SEC-05 and SEC-04 listed as ruled rows, the critical row in rust
- **Sections** - Hero (the evidence file) - Pinned (the case film) - Numbered rows (three things, done plainly) - Spec table (the finding ledger) - FAQ - Caution note - Closing band (ink, one action) - Footer
- **Material** - real: the sample NDA clauses, the 15 MB limit, PDF, DOCX and TXT - pictures: the desk photograph (Unsplash, curl verified 4 Dec 2026) and the notebook photograph on About - absent: logos, quotes, metrics
- **Sweep** - sloplint 0 FAIL, 0 REFLEX, 2 WARN (1 waived on the record, 1 dismissed: the photographs are the project's own, supplied and verified in wave 10) - Impeccable regex scan: 8 findings, all the waived risk spine - render checks: 0px overflow at 1440, 768 and 390, no script errors

Swap from the draw: the hero leads with the evidence file, not with
people at work. No such photograph exists for this product, and the
file is the strongest real thing it has.

## Color

One paper, one ink, one signal. Colors come from the desk itself:
paper, ink, rust.

- Paper `#F5F1EB`, plate `#FEFDFB`, paper-2 `#E9E4DC`, paper-3 `#DBD5CC`
- Ink `#0F0D0B`, ink-2 `#292624`, muted `#5C5753`, rule `#C5C0B8`
- Rust `#B14420`, rust deep `#8F3413`, rust soft `#F6DBCF`, rust focus `#AA3606`, on-rust `#FFFFFF`
- Risk levels are status, not accents: critical `#7C2D2D`, high `#96551A`,
  medium `#6F5D10`, low `#2E6B38`
- Dark: background `#0B0907`, panel `#171410`, desk `#171410`,
  text `#F5F1EA`, accent rust lifted `#DF7752`

No violet, no lavender, no purple to blue glow, no rainbow gradient, no
aurora, no teal. Rust is the only signal color.

Measured contrast, all text pairs 4.5:1 or better: ink on paper 17.24:1,
muted on paper 6.34:1, rust on paper 5.02:1, rust on plate 5.56:1, white
on rust 5.65:1, rust lifted on dark ground 6.53:1, bone on dark ground
17.66:1.

## Type

- Headlines: Syne Variable 700, sentence case, tracking -.025em,
  line-height 1.0. Hero size is fluid: `clamp(2.5rem, 5.5vw, 4.5rem)`.
  The face sets wide, so heads stay short.
- Interface: Onest Variable, weights 400 and 500 at most.
- Codes and measures: JetBrains Mono Variable 500, for clause codes
  (`SEC-05`), file codes and counts, the size of the text beside it,
  never a label or a head.
- Labels, captions and table heads: Onest 500, a step smaller, sentence
  case, never tracked capitals.
- Body text never wider than about 70 characters per line. Figures are
  set as evidence numbers: tabular numerals, 1.5rem to 1.75rem at weight
  500, and the finding's risk figure large in Syne at 2.25rem.

## Shape

- Radius 0 everywhere: cards, controls, photographs, fields.
- Cards: plate inside a 2px ink border over a hard offset
  (`14px 14px 0` in paper-3, ink on hover), the page's one container.
- One line style (1px hairline, 2px ink rule for bands and card tops),
  one icon set (Lucide, 16 to 18px, stroke 1.5).
- The evidence file is a square plate card: the photograph edge to
  edge at 4/3, a caption row beneath it naming the file and the desk,
  then the clause rows as a specification sheet.
- No texture and nothing drawn on the paper: the surfaces in the
  photographs are the pattern.

## Space

Slow and roomy on the landing page, tight and exact on the working
screens. Every spacing value sits on the 4px scale.

## Movement personality

Still. A linked card swaps its offset from paper-3 to ink over 140ms;
a filtered row leaves without animation.

- Page load: the headline renders plain. The rust seal stamps in last
  on the evidence file (240ms, once). No looping motion.
- Hover and press: 140ms. Panels 220ms in and 160ms out. Toasts 200ms
  in and 160ms out. Route fade 240ms. Progress bars and rings 400ms.
- The evidence-mark wash is 600ms, background only.
- Scroll-driven motion is arithmetic on scroll progress, never a CSS
  transition on a property the scroll writes every frame.
- Under reduced motion every one of these is removed and the page renders
  plain. Nothing is lost.

## The Signature Moment

The evidence file (`apps/web/src/components/EvidenceFile.tsx`, styles
in `apps/web/src/index.css`): the agreement photographed flat-on in a
square plate card ruled in ink over a hard offset, the caption naming
the file, the clauses listed below as a specification sheet with mono
codes, and a rust seal with a check stamping in last at the lower
right of the photograph. The supporting moment is the critical row
resting on rust soft with its code in rust. One moment plus one
supporting moment per page, no more.

## Photographs

Real photographs only, from Unsplash, remote `images.unsplash.com`
URLs so the repo stays text only, every URL curl verified (HTTP 200,
content-type image) before use.

- Evidence file: a hand signing a paper agreement on a desk covered with
  papers. `photo-1450101499163-c8848c66ca85`, 4/3 crop 900x675.
- About: a notebook and a laptop on a wooden desk.
  `photo-1454165804606-c3d57bc86b40`, 4/3 crop 800x600.
- Credit sits in one footer line: "Photograph: Unsplash." No caption
  under any image except the file caption inside the card.
- Every card holds on an ink ground if its photograph fails to load,
  and a failed image hides itself instead of showing a broken frame.
  Headless Chrome on this VM cannot reach external HTTPS, so the
  photographs show as the ink ground in screenshots; the URLs are
  curl verified and the ground is the honest fallback.

## The Scroll Moment

The case film, vanilla JS and CSS only: a tall section with a sticky
frame inside it. Scrolling parts the file (the contract sheet slides
away, the findings sheet rises), turns and presses the rust seal, then
draws the ink route from Upload to Read to Decide. Phone and reduced
motion render the final state with no pin and no scroll morph. No
Three.js, no GSAP, no canvas flow field. Calm sections stay calm: no
scroll motion on the caution note, the FAQ, or the footer.

## Ledger check (Step 4)

Checked against `~/workspace/design-ledger.md` before building. The
closest row is followthrough, which shares only the paper-and-ink
ground and a ruled-sheet feel: it differs on accent (thread red vs
rust), headline font (Courier Prime vs Syne), corners (4px sheets vs
square cards with a hard offset) and movement personality (slow and
floaty vs still). No row matches on 2 or more of accent family,
headline font, corner style, movement personality and hero layout type.
The AuditMind row in the ledger is updated to this sheet.

## Waivers on the record

- Sloplint WARN 3 and Impeccable side-tab: the 3px left risk spine on
  ledger, clause and contract rows is the product's risk-at-a-glance
  marker, kept deliberately. Recorded in the CSS stamp.
- Sloplint WARN 76: the photographs are the project's own, supplied
  and verified in wave 10, not picked by an AI tool in this run.
- Dark mode plates stay dark: the Terrazzo Black colourway says cards
  stay white, but the working screens read as one desk at night only
  with dark panels, so panels stay dark and the rust is lifted instead.
