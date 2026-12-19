import { useId, useState } from 'react';
import { FileText, Highlighter } from 'lucide-react';
import { splitByMatchedTerms } from '../lib/evidence';

const samples = [
  {
    title: 'Limitation of liability',
    section: 'Section 5',
    risk: 'critical',
    text: 'Neither party’s total liability shall exceed the fees paid under this agreement, except for breaches of confidentiality, which carry unlimited liability.',
    terms: ['unlimited liability', 'confidentiality'],
    explanation: 'The exception takes confidentiality breaches outside the liability cap.',
  },
  {
    title: 'Governing law',
    section: 'Section 4',
    risk: 'high',
    text: 'This agreement is governed by the laws of the State of Delaware, and the parties submit to the exclusive jurisdiction of its courts.',
    terms: ['exclusive jurisdiction'],
    explanation: 'The clause requires disputes to be heard in Delaware, even if both parties operate elsewhere.',
  },
] as const;

export function SampleFolio() {
  const [selection, setSelection] = useState(0);
  const [showEvidence, setShowEvidence] = useState(true);
  const clauseRegion = useId();
  const clauseTitle = useId();
  const selected = samples[selection];

  return (
    <section className="frame folio-sample" id="sample-review" aria-labelledby="folio-sample-title">
      <header className="folio-file">
        <div><p className="folio-kicker">Sample file · No upload</p><h2 id="folio-sample-title">Read a sample finding</h2></div>
        <p><FileText size={17} aria-hidden="true" /> Fictional mutual NDA</p>
      </header>
      <div className="folio-body">
        <div className="folio-index" role="group" aria-label="Sample findings">
          <p className="folio-kicker" aria-hidden="true">Clause index</p>
          {samples.map(({ title, section }, index) => (
            <button key={section} type="button" onClick={() => setSelection(index)}
              aria-controls={clauseRegion} aria-pressed={selection === index}>
              <span className="folio-index-code">{section}</span><span>{title}</span>
            </button>
          ))}
          <p role="status" className="sr-only">{selected.section}: {selected.title}.</p>
        </div>
        <article className="folio-source" id={clauseRegion} aria-labelledby={clauseTitle}>
          <p className="folio-kicker">Original wording · {selected.section}</p>
          <h3 id={clauseTitle}>{selected.title}</h3>
          <blockquote data-marked={showEvidence}>
            {splitByMatchedTerms(selected.text, [...selected.terms]).map((segment, index) =>
              segment.matched ? (
                <mark key={`${selected.section}-${index}-${showEvidence}`} className="folio-evidence-mark">
                  {segment.text}
                </mark>
              ) : segment.text,
            )}
          </blockquote>
        </article>
        <aside className="folio-note" aria-label="Finding explanation">
          <p className="folio-risk" data-risk={selected.risk}>{selected.risk === 'critical' ? 'Critical finding' : 'High finding'}</p>
          <h3>Why it needs a look</h3>
          <p>{selected.explanation}</p>
          <button type="button" className="folio-mark-control" aria-pressed={showEvidence} aria-controls={clauseRegion} onClick={() => setShowEvidence((visible) => !visible)}>
            <Highlighter size={17} aria-hidden="true" /> Matched wording
          </button>
        </aside>
      </div>
      <p className="folio-disclaimer">Example excerpt and labels for demonstration only. AuditMind is a reading aid, not legal advice.</p>
    </section>
  );
}
