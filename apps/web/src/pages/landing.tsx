import { Link, Navigate } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import { SampleFolio } from '../components/SampleFolio';
import { SiteFooter, SiteHeader } from '../components/SiteHeader';
import { useAuth } from '../lib/auth-context';

const workflow = [
  { title: 'Open the agreement', body: 'Upload a PDF, DOCX or TXT file up to 15 MB. If a scan has no readable text, add readable text before uploading.' },
  { title: 'Read the source', body: 'Open the flagged clause, look at its original wording and review the explanation. Compare two clauses if they belong together.' },
  { title: 'Record the decision', body: 'Accept the clause, ask for a revision, or escalate it with a note. Export the review as a Markdown report.' },
] as const;

const faqs = [
  { question: 'Is this legal advice?', answer: 'No. AuditMind is a reading aid. It points to parts of the agreement worth checking. A qualified legal reviewer should review the agreement and any suggested changes before you rely on them.' },
  { question: 'What can I upload?', answer: 'PDF, DOCX and TXT files up to 15 MB. A scanned page must contain readable text.' },
  { question: 'What happens to my decisions?', answer: 'They stay with the agreement. Decisions and review notes can be exported as a Markdown report.' },
  { question: 'Is an unflagged clause okay?', answer: 'Not necessarily. An unflagged clause can still carry risks the review rules did not identify. It still needs a human read.' },
] as const;

export default function Landing() {
  const { user, loading } = useAuth();

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="folio-landing" tabIndex={-1}>
        <section className="folio-mast">
          <div className="frame folio-mast-inner">
            <div>
              <p className="folio-kicker">Contract review, on the record</p>
              <h1>Read the clause.<span>Record the call.</span></h1>
            </div>
            <div className="folio-intent">
              <p className="lede">See the original wording beside each finding. Decide what needs a revision, and keep the decision with the agreement.</p>
              <div className="folio-actions">
                <Link to="/login" className="action action-primary">Start a review</Link>
                <a href="#sample-review" className="action action-outline">Read a sample <ArrowDown size={15} aria-hidden="true" /></a>
              </div>
              <p className="supporting-text">PDF, DOCX or TXT · Up to 15 MB</p>
            </div>
          </div>
        </section>

        <SampleFolio />

        <section className="frame folio-process" id="how-it-works" aria-labelledby="folio-workflow-title">
          <header>
            <p className="folio-kicker">The review</p>
            <h2 id="folio-workflow-title">From wording to decision</h2>
            <p>The source stays visible. You decide what to do with it.</p>
          </header>
          <ol className="folio-steps">
            {workflow.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div><h3>{step.title}</h3><p>{step.body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="frame folio-standard" aria-labelledby="faq-title">
          <p className="folio-kicker">Before you upload</p>
          <h2 id="faq-title">Questions about a review</h2>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p className="reading text-text-secondary">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="folio-note-band" aria-labelledby="folio-caution">
          <div className="frame">
            <h2 id="folio-caution">Keep a human in the review.</h2>
            <p>Use findings to decide what to read first. Have a qualified legal reviewer check the agreement and any suggested changes before you rely on them.</p>
          </div>
        </section>

        <section className="frame folio-final" aria-labelledby="closing-title">
          <p className="folio-kicker">Your agreement</p>
          <h2 id="closing-title">Open a contract for review.</h2>
          <p>Read the findings, check the source, and decide on the next step.</p>
          <Link to="/login" className="action action-primary">Start a review</Link>
          <p className="supporting-text">PDF, DOCX or TXT · Up to 15 MB</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
