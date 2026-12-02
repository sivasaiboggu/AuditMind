/**
 * The landing arch: one framed illustration on the cream desk ground.
 * A pointed arch frames an open case file with a burgundy wax seal,
 * drawn in code in the evidence room palette. No generated image.
 * The arch arrives once on load and settles; the wax seal stamps in
 * last, like the file being closed and sealed. There is no looping
 * motion. The reduced-motion gate in index.css collapses the entrance
 * to its end state, and the illustration is decorative.
 */
export function HeroArch() {
  return (
    <div className="hero-arch" role="img" aria-label="An open case file with a burgundy wax seal, framed in a pointed arch">
      <svg viewBox="0 0 240 300" aria-hidden="true">
        <path d="M16 292 L16 128 Q16 56 120 16 Q224 56 224 128 L224 292 Z" fill="var(--bg-panel)" stroke="var(--text-primary)" strokeWidth="2" />
        <path d="M28 292 L28 130 Q28 66 120 30 Q212 66 212 130 L212 292 Z" fill="none" stroke="var(--rule)" strokeWidth="1" />
        <path d="M36 292 L36 132 Q36 74 120 40 Q204 74 204 132 L204 292 Z" fill="var(--bg-desk)" stroke="none" />
        <g stroke="var(--rule)" strokeWidth="1" opacity="0.8">
          <path d="M52 62 L136 62" />
          <path d="M52 74 L136 74" />
          <path d="M52 86 L124 86" />
        </g>
        <circle cx="160" cy="94" r="12" fill="var(--bg-sepia)" />
        <circle cx="160" cy="94" r="12" fill="none" stroke="var(--control)" strokeWidth="1" />
        <g stroke="var(--text-primary)" strokeWidth="1.5" fill="var(--bg-panel)">
          <path d="M62 236 L62 158 L116 148 L116 236 Z" />
          <path d="M116 148 L178 158 L178 236 L116 236 Z" />
        </g>
        <g stroke="var(--neutral-4)" strokeWidth="1">
          <path d="M70 172 L108 168" />
          <path d="M70 186 L108 182" />
          <path d="M70 200 L100 197" />
          <path d="M124 168 L170 172" />
          <path d="M124 200 L170 204" />
          <path d="M124 214 L158 217" />
        </g>
        <rect x="124" y="180" width="46" height="7" fill="var(--accent)" opacity="0.14" />
        <path d="M124 187 L170 191" stroke="var(--accent)" strokeWidth="2" />
        <path d="M116 236 L116 148" stroke="var(--text-primary)" strokeWidth="1.5" />
        <path d="M52 244 L188 244" stroke="var(--text-primary)" strokeWidth="1.5" />
        <path d="M52 258 L188 258" stroke="var(--rule)" strokeWidth="1" />
        <path d="M150 236 L150 252 L158 246 L166 252 L166 236 Z" fill="var(--accent)" />
        <g className="hero-seal">
          <circle cx="188" cy="228" r="13" fill="var(--accent)" />
          <circle cx="188" cy="228" r="8" fill="none" stroke="var(--on-accent)" strokeWidth="1" opacity="0.65" />
          <path d="M184 228 L187 231 L193 225" stroke="var(--on-accent)" strokeWidth="1.5" fill="none" />
        </g>
      </svg>
    </div>
  );
}
