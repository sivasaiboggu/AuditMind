import { Link } from 'react-router-dom';
import { EvidenceFile } from '../components/EvidenceFile';
import { SiteFooter, SiteHeader } from '../components/SiteHeader';

/**
 * About AuditMind, written with the auditmind-brand skill: the evidence
 * desk, off-white paper, ink and one rust signal, Syne titles, plain
 * human words, one hard fact, the evidence file photograph, no
 * decoration. Short on purpose: what it does, how a review works, and
 * what it is not.
 *
 * Second photograph: a notebook and a laptop on a wooden desk, from
 * Unsplash under the Unsplash License. Source, curl verified 4 Dec
 * 2026, HTTP 200, image/jpeg:
 * https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&h=600&q=80
 */
export default function About() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <div className="landing-ground">
          <section className="frame landing-masthead masthead-short">
            <div className="landing-intro">
              <p className="news-pill">About AuditMind</p>
              <h1 className="display-lg">About AuditMind</h1>
              <p className="lede">Read the contract, flag what needs a second look, keep the decisions.</p>
              <p className="supporting-text">Reads PDF, DOCX and TXT files up to 15 MB.</p>
              <div className="flex flex-wrap items-center gap-2">
                <Link to="/login" className="action action-primary">Start a review</Link>
              </div>
            </div>
            <EvidenceFile
              src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&h=600&q=80"
              alt="A notebook and a laptop on a wooden desk"
              code="Desk 02"
              caption="A notebook and a laptop on a wooden desk"
              wrapClassName="evidence-file-wrap-small"
            />
          </section>
        </div>

        <section className="frame editorial-section" aria-labelledby="about-what">
          <h2 id="about-what" className="section-title">What it does</h2>
          <div className="reading text-text-secondary">
            <p>Upload an agreement and AuditMind reads it clause by clause. It flags the parts that carry risk, shows you the original wording, and explains why each part was flagged. You decide what happens next: accept a clause as written, ask for a revision, or escalate it with a note.</p>
            <p className="mt-4">Every decision stays with the agreement, and you can export a Markdown report of the review when you are done.</p>
          </div>
        </section>

        <div className="rule-divider" aria-hidden="true" />

        <section className="frame editorial-section" aria-labelledby="about-how">
          <h2 id="about-how" className="section-title">How a review works</h2>
          <ol className="step-list">
            <li>
              <span className="step-number" aria-hidden="true">01</span>
              <div>
                <h3 className="font-semibold">Upload an agreement</h3>
                <p className="reading mt-1 text-text-secondary">Choose a PDF, DOCX or TXT file up to 15 MB. Scans need OCR before upload.</p>
              </div>
            </li>
            <li>
              <span className="step-number" aria-hidden="true">02</span>
              <div>
                <h3 className="font-semibold">Read the findings</h3>
                <p className="reading mt-1 text-text-secondary">Check the original text, matched wording and proposed revisions where available.</p>
              </div>
            </li>
            <li>
              <span className="step-number" aria-hidden="true">03</span>
              <div>
                <h3 className="font-semibold">Record your decisions</h3>
                <p className="reading mt-1 text-text-secondary">Accept, revise or escalate each clause, then export a report of the review.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="frame editorial-section last-editorial" aria-labelledby="about-not">
          <h2 id="about-not" className="section-title">What it is not</h2>
          <p className="reading text-text-secondary">AuditMind is a reading aid, not a lawyer. Use findings to decide what to read first. Ask a qualified legal reviewer to check the agreement and any suggested changes before you rely on them.</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
