import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

/**
 * The evidence file: the signature moment of the Terrazzo direction.
 * The agreement is photographed flat-on in a square plate card, ruled
 * in ink over a hard offset, with its clauses listed below the photo
 * as a specification sheet: the clause code in mono, the clause name,
 * and the risk word in rust. A rust seal stamps in last at the lower
 * right of the photo, like the file being closed and filed.
 *
 * Default photograph: a hand signing a paper agreement on a desk
 * covered with papers, from Unsplash under the Unsplash License (no
 * attribution required; the photographer name was not verified from the
 * photo page in this environment, so the credit in the footer reads
 * Unsplash). Source, curl verified 4 Dec 2026, HTTP 200, image/jpeg:
 * https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&h=675&q=80
 *
 * The card sits on an ink ground, so the frame holds even if the
 * photograph fails to load. There is no looping motion. The reduced
 * motion gate in index.css holds the seal already pressed.
 */
export function EvidenceFile({
  src = 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&h=675&q=80',
  alt = 'A hand signing a paper agreement on a desk covered with papers',
  code = 'Sample NDA',
  caption = 'A signed agreement, on the desk',
  children,
  wrapClassName = 'evidence-file-wrap',
}: {
  src?: string;
  alt?: string;
  code?: string;
  caption?: string;
  children?: ReactNode;
  wrapClassName?: string;
}) {
  return (
    <div className={wrapClassName}>
      <figure className="evidence-file">
        <div className="evidence-photo">
          <img
            src={src}
            alt={alt}
            width={900}
            height={675}
            loading="eager"
            /* If the photograph fails to load, hide the broken image and
               let the card hold on its ink ground with the seal. */
            onError={(event) => { event.currentTarget.style.display = 'none'; }}
          />
          <span className="evidence-seal" aria-hidden="true">
            <Check size={28} strokeWidth={2.5} aria-hidden="true" />
          </span>
        </div>
        <figcaption className="evidence-caption">
          <span className="code">{code}</span>
          <span>{caption}</span>
        </figcaption>
        {children}
      </figure>
    </div>
  );
}
