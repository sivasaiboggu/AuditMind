import { Check } from 'lucide-react';

/**
 * The framed arch: a real photograph of a desk with papers, framed in
 * a round arch with the silk aurora drifting behind it.
 *
 * Default photograph: a hand signing a paper agreement on a desk
 * covered with papers, from Unsplash under the Unsplash License (no
 * attribution required; the photographer name was not verified from the
 * photo page in this environment, so the credit in the footer reads
 * Unsplash). Source, curl verified 4 Dec 2026, HTTP 200, image/jpeg:
 * https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&h=1200&q=80
 *
 * The frame sits on a deep teal ground, so the arch holds even if the
 * photograph fails to load. The seal stamps in last, like the file
 * being closed and sealed. There is no looping motion. The reduced
 * motion gate in index.css holds the aurora still and the seal pressed.
 */
export function HeroArch({
  src = 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&h=1200&q=80',
  alt = 'A hand signing a paper agreement on a desk covered with papers',
  wrapClassName = 'hero-arch-wrap',
}: {
  src?: string;
  alt?: string;
  wrapClassName?: string;
}) {
  return (
    <div className={wrapClassName}>
      <div className="aurora" aria-hidden="true" />
      <figure className="hero-arch">
        <img
          src={src}
          alt={alt}
          width={900}
          height={1200}
          loading="eager"
          /* If the photograph fails to load, hide the broken image and
             let the frame hold on its deep teal ground with the seal. */
          onError={(event) => { event.currentTarget.style.display = 'none'; }}
        />
        <span className="hero-arch-frame" aria-hidden="true" />
        <span className="hero-arch-seal" aria-hidden="true">
          <Check size={28} strokeWidth={2.5} aria-hidden="true" />
        </span>
      </figure>
    </div>
  );
}
