# AuditMind Look Sheet (Signature Studio, wave 7)

## Signature Idea

This product feels like an evidence room with a case file open on a cream
desk, so everything looks and moves like cream paper, dark ink and one
burgundy wax seal.

## Color

One background, one ink, one accent. Colors come from the room itself:
paper, cream desk, sepia file folders, ink, burgundy sealing wax.

- Paper `#FFFFFF`, tint `#F7F3EE`, sepia `#EFE6D6`, ink `#1E1C1A`
- Secondary `#57504A`, muted `#6B6560`, hairline `#E5E0D8`, control `#9A9186`
- Seal burgundy `#7C2D2D`, on-accent `#FFFFFF`
- Risk levels are status, not accents: critical `#7C2D2D`, high `#96551A`,
  medium `#6F5D10`, low `#2E6B38`
- Dark: background `#1E1C1A`, panel `#262220`, desk `#211D1A`,
  sepia `#2A241F`, text `#F5F1EA`, accent `#D08A8A`

No violet, no lavender, no purple to blue glow, no rainbow gradient.

## Type

- Headlines: Newsreader Variable, weight 500, for large headlines only
  (landing headline, page titles, footer name). Tracking -.02em.
- Interface: Libre Franklin Variable, weights 400, 500 and 600 at most.
- Script accent: Caveat Variable, weight 600, burgundy, used once, on the
  landing headline word "changes."
- Body text never wider than about 70 characters per line. Figures are set
  as evidence numbers: tabular numerals, 1.5rem to 1.75rem at weight 500.

## Shape

- Control 8px, surface 12px, keycap 4px. Paper sheets are square on
  purpose: the landing demo and the comparison sheets have no radius,
  because they are sheets of paper on a desk, not cards.
- One line style (1px hairline), one shadow style (hairline inset only),
  one icon set (Lucide, 16 to 18px, stroke 1.5).
- Texture: paper. Used in two places only: the cream desk ground on the
  landing masthead and the sepia footer ground.

## Space

Slow and roomy on the landing page, tight and exact on the working
screens. Every spacing value sits on the 4px scale.

## Movement personality

Dramatic and cinematic. Exactly one easing curve for everything:
`cubic-bezier(0.22, 1, 0.36, 1)`.

- Page load: the hero arrives in a short staged entrance. The headline
  rises one word at a time out of a mask (400ms per word, 50ms apart),
  then the arch rises and settles (700ms), then the wax seal stamps in
  last (240ms). No looping motion.
- Hover and press: 140ms. Panels 220ms in and 160ms out. Toasts 200ms in
  and 160ms out. Route fade 240ms. Progress bars and rings 400ms.
- The evidence-mark wash is 600ms, background only.
- Under reduced motion every one of these is removed and the page renders
  plain. Nothing is lost.

## The Signature Moment

The framed arch hero built in code: a pointed arch framing an open case
file with ruled lines, one burgundy highlighted passage, a ribbon
bookmark, and a wax seal with a check. On load the seal stamps in last,
like the file being closed and sealed. The supporting moment is the
headline rising word at a time. One moment plus one supporting moment
per page, no more.

## Ledger check (Step 4)

Checked against `~/workspace/design-ledger.md` before building. The
closest row is HireMind, which shares only the movement personality
(Dramatic and cinematic); it differs on accent (forest vs burgundy),
headline font (Fraunces vs Newsreader), corners (pill vs 8/12/4) and
hero (arched window on sign-in vs framed arch case file on the landing
page). The arch form is shared with resumefit and followthrough, but no
two share the same placement and scene. No row matches on 2 or more of
accent family, headline font, corner style, movement personality and
hero layout type, so nothing in this sheet changed. The AuditMind row
already in the ledger stands as written.
