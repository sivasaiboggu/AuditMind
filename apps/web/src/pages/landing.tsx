import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { FlowField } from '../components/FlowField';
import { CaseFilm } from '../components/CaseFilm';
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
          <FlowField />
          <section className="frame landing-masthead">
            <p className="news-pill">Contract review, on the record</p>
            <h1 className="display-hero">
              <span className="hero-word-mask"><span className="hero-word word-1">Read</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-2">the</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-3">contract.</span></span>
              <br />
              <span className="hero-word-mask"><span className="hero-word word-4">Decide</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-5">what</span></span>{' '}
              <span className="hero-word-mask"><span className="hero-word word-6 script-accent">changes.</span></span>
            </h1>
            <p className="lede landing-lede">AuditMind reads a contract, points to the parts that need a second look, and keeps your decisions with the agreement.</p>
            <div className="landing-actions">
              <Link to="/login" className="action action-primary">Start a review</Link>
              <a href="#how-it-works" className="action action-ghost">How it works</a>
            </div>
            <p className="supporting-text">Reads PDF, DOCX and TXT files up to 15 MB.</p>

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

        <section className="frame editorial-section last-editorial">
          <h2 className="section-title">Before you rely on a finding</h2>
          <p className="reading text-text-secondary">Use findings to decide what to read first. Ask a qualified legal reviewer to check the agreement and any suggested changes.</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
