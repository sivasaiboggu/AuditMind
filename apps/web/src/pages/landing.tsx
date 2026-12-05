import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { CaseFilm } from '../components/CaseFilm';
import { HeroArch } from '../components/HeroArch';
import { SiteFooter, SiteHeader } from '../components/SiteHeader';
import { Badge } from '../components/ui';
import { useAuth } from '../lib/auth-context';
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
    explanation: 'A dispute would have to be heard in Delaware, even if both parties operate elsewhere.',
  },
] as const;

const features = [
  {
    title: 'Read the original wording',
    body: 'Every finding shows the clause as written, with the matched terms marked, so you check the source before you decide.',
  },
  {
    title: 'Decide, and keep the decision',
    body: 'Accept a clause as written, ask for a revision, or escalate it with a note. Your decisions stay with the agreement and export as a Markdown report.',
  },
  {
    title: 'Ask about the agreement',
    body: 'Ask a question about a clause and read the answer next to the wording it came from.',
  },
] as const;

const faqs = [
  {
    question: 'Is this legal advice?',
    answer: 'No. AuditMind is a reading aid. It points to the parts of a contract that need a second look, and a qualified legal reviewer should check the agreement and any suggested changes before you rely on them.',
  },
  {
    question: 'What can I upload?',
    answer: 'PDF, DOCX and TXT files up to 15 MB. A scanned page with no readable text needs readable text added first.',
  },
  {
    question: 'What happens to my decisions?',
    answer: 'They stay with the agreement. Accept a clause, ask for a revision, or escalate it with a note, then export a Markdown report of the review.',
  },
  {
    question: 'A clause has no finding. Is it fine?',
    answer: 'No finding means the review rules did not flag it. It still needs a human read, and a clean clause can still carry risk the rules did not catch.',
  },
] as const;

export default function Landing() {
  const { user, loading } = useAuth();
  const [sampleIndex, setSampleIndex] = useState(0);
  const sample = samples[sampleIndex];

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <div className="landing-ground">
          <section className="frame landing-masthead">
            <p className="news-pill">Contract review, on the record</p>
            <h1 className="display-hero">
              <span className="hero-word-mask"><span className="hero-word word-1">Read</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-2">the</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-3">contract.</span></span>
              <br />
              <span className="hero-word-mask"><span className="hero-word word-4">Decide</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-5">what</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-6">changes.</span></span>
            </h1>
            <p className="lede landing-lede">AuditMind reads a contract, points to the parts that need a second look, and keeps your decisions with the agreement.</p>
            <div className="landing-actions">
              <Link to="/login" className="action action-primary">Start a review</Link>
              <a href="#how-it-works" className="action action-ghost">How it works</a>
            </div>
            <p className="supporting-text">Reads PDF, DOCX and TXT files up to 15 MB.</p>

            <HeroArch />

            <div className="hero-window" aria-labelledby="sample-title">
              <div className="hero-window-bar">
                <span className="hero-window-dot" aria-hidden="true" />
                <span className="hero-window-dot" aria-hidden="true" />
                <span className="hero-window-dot" aria-hidden="true" />
                <span className="hero-window-file"><FileText size={15} aria-hidden="true" /> <span id="sample-title">Sample mutual NDA</span></span>
                <Badge tone={sample.risk}>{sample.risk[0].toUpperCase()}{sample.risk.slice(1)}</Badge>
              </div>
              <div className="hero-window-body">
                <div className="sample-tabs" role="group" aria-label="Sample findings">
                  {samples.map(({ title, section }, index) => (
                    <button key={title} type="button" aria-pressed={sampleIndex === index} onClick={() => setSampleIndex(index)}>
                      <span className="clause-number">{section}</span>
                      <span>{title}</span>
                    </button>
                  ))}
                </div>
                <div className="sample-reading" key={sample.section}>
                  <div className="sample-paper">
                    <h2 className="section-title">{sample.title}</h2>
                    <blockquote className="reading">
                      {splitByMatchedTerms(sample.text, [...sample.terms]).map((segment, index) =>
                        segment.matched ? <strong key={index} className="evidence-mark">{segment.text}</strong> : segment.text,
                      )}
                    </blockquote>
                  </div>
                  <div className="sample-evidence">
                    <h3>Why it was flagged</h3>
                    <p className="reading text-text-secondary">{sample.explanation}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <CaseFilm />

        <div className="aurora-divider" aria-hidden="true"><div className="aurora" /></div>

        <section className="frame sample-ledger" aria-labelledby="features-title">
          <div className="section-intro">
            <p className="news-pill">What it does</p>
            <h2 id="features-title" className="section-title">Three things, done plainly</h2>
            <p className="reading text-text-secondary">No scores to decode. Each finding carries its source wording, each decision stays on the file.</p>
          </div>
          <ol className="feature-list">
            {features.map((feature, index) => (
              <li key={feature.title}>
                <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="reading mt-1 text-text-secondary">{feature.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="frame sample-ledger" aria-labelledby="ledger-title">
          <div className="sample-ledger-head">
            <p className="news-pill">Two clauses, read closely</p>
            <h2 id="ledger-title" className="section-title sample-ledger-title">What a finding looks like</h2>
            <p className="reading text-text-secondary">Each finding shows the original wording, the matched terms underlined, and why it needs a second look. Nothing is hidden behind a score.</p>
          </div>
          <ol className="sample-ledger-rows">
            {samples.map((finding) => (
              <li key={finding.title} className="sample-ledger-row" data-risk={finding.risk}>
                <span className="sample-ledger-risk">{finding.risk[0].toUpperCase()}{finding.risk.slice(1)}</span>
                <div className="min-w-0">
                  <h3 className="font-semibold">{finding.title} <span className="clause-number">{finding.section}</span></h3>
                  <p className="reading mt-1 text-text-secondary">{finding.explanation}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="aurora-divider" aria-hidden="true"><div className="aurora" /></div>

        <section className="frame editorial-section" aria-labelledby="faq-title">
          <h2 id="faq-title" className="section-title">Asked, answered plainly</h2>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p className="reading text-text-secondary">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="frame editorial-section last-editorial">
          <h2 className="section-title">Before you rely on a finding</h2>
          <p className="reading text-text-secondary">Use findings to decide what to read first. Ask a qualified legal reviewer to check the agreement and any suggested changes.</p>
        </section>

        <section className="closing-cta" aria-labelledby="closing-title">
          <div className="aurora" aria-hidden="true" />
          <div className="frame closing-cta-inner">
            <h2 id="closing-title">Start with the agreement in front of you</h2>
            <p className="lede">Upload a contract and read the first finding.</p>
            <Link to="/login" className="action action-primary">Start a review</Link>
            <p className="supporting-text">Reads PDF, DOCX and TXT files up to 15 MB.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
