import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Clause, Contract } from '@auditmind/shared-types';
import { buildReportMarkdown, countByDecision, countByRisk, reportFileName, unfinishedReadingNote } from './report';

const contract: Contract = {
  id: 'c1',
  userId: 'u1',
  name: 'Master Services Agreement',
  filePath: '/tmp/msa.pdf',
  status: 'completed',
  overallRiskScore: 72,
  createdAt: '2026-11-20T00:00:00.000Z',
  updatedAt: '2026-11-20T00:00:00.000Z',
};

const clause = (overrides: Partial<Clause>): Clause => ({
  id: 'cl-1',
  contractId: 'c1',
  number: 'Section 4.2',
  title: 'Indemnification',
  text: 'The client shall indemnify the provider without limit.',
  riskLevel: 'critical',
  riskExplanation: 'Unlimited liability is unusual and risky.',
  suggestedRedline: 'Cap liability at the fees paid in the last 12 months.',
  ...overrides,
});

describe('countByRisk', () => {
  it('counts each level and defaults missing levels to zero', () => {
    assert.deepEqual(
      countByRisk([
        clause({}),
        clause({ id: 'cl-2', riskLevel: 'high' }),
        clause({ id: 'cl-3', riskLevel: 'high' }),
      ]),
      { critical: 1, high: 2, medium: 0, low: 0 },
    );
  });

  it('is empty for no clauses', () => {
    assert.deepEqual(countByRisk([]), { critical: 0, high: 0, medium: 0, low: 0 });
  });

  it('ignores unexpected risk levels instead of corrupting the counts', () => {
    // Rows arrive from the API: a level outside the four known ones must
    // be skipped. On a plain object, `counts["toString"] += 1` coerces
    // the inherited function to a string and stores garbage in the counts.
    assert.deepEqual(
      countByRisk([
        clause({}),
        clause({ id: 'cl-2', riskLevel: 'toString' as RiskLevel }),
        clause({ id: 'cl-3', riskLevel: 'constructor' as RiskLevel }),
        clause({ id: 'cl-4', riskLevel: '__proto__' as RiskLevel }),
      ]),
      { critical: 1, high: 0, medium: 0, low: 0 },
    );
  });
});

describe('reportFileName', () => {
  it('slugifies the contract name and stamps the date', () => {
    assert.equal(
      reportFileName(contract, new Date('2026-11-20T10:00:00.000Z')),
      'auditmind-report-master-services-agreement-2026-11-20.md',
    );
  });
});

describe('buildReportMarkdown', () => {
  it('includes the contract name, score, counts and every clause verbatim', () => {
    const md = buildReportMarkdown(contract, [
      clause({}),
      clause({ id: 'cl-2', number: '1.1', title: 'Term', riskLevel: 'low',
        text: 'This agreement lasts 12 months.', riskExplanation: 'Standard term.',
        suggestedRedline: undefined }),
    ]);
    assert.match(md, /# Contract Review: Master Services Agreement/);
    assert.match(md, /Overall: 72 \/ 100/);
    assert.match(md, /- Critical: 1/);
    assert.match(md, /- Low: 1/);
    assert.match(md, /## Section 4\.2: Indemnification/);
    assert.match(md, /The client shall indemnify the provider without limit\./);
    assert.match(md, /Why it matters: Unlimited liability is unusual and risky\./);
    assert.match(md, /Suggested revision: Cap liability at the fees paid in the last 12 months\./);
    assert.match(md, /## 1\.1: Term/);
    assert.match(md, /Findings need legal review/);
  });

  it('omits the revision line when a clause has no redline', () => {
    const md = buildReportMarkdown(contract, [
      clause({ suggestedRedline: undefined }),
    ]);
    assert.doesNotMatch(md, /Suggested revision:/);
  });

  it('lists the matched words that earned the tier, and omits the line when none were stored', () => {
    const md = buildReportMarkdown(contract, [
      clause({ matchedTerms: ['indemnify', 'negligence'] }),
      clause({ id: 'cl-2', matchedTerms: undefined }),
    ]);
    assert.match(md, /This part matches: indemnify, negligence/);
    assert.equal(md.match(/This part matches:/g)?.length, 1);
  });

  it('states plainly when there are no clauses', () => {
    const md = buildReportMarkdown(contract, []);
    assert.match(md, /No clause results are available for this contract\./);
    assert.match(md, /Clauses read: 0/);
  });

  it('does not invent content: every clause line comes from the input', () => {
    const md = buildReportMarkdown(contract, [clause({})]);
    assert.doesNotMatch(md, /AI-?generated|recommended|negotiate/i);
  });

  it('does not let an unexpected risk level corrupt the summary counts', () => {
    const md = buildReportMarkdown(contract, [
      clause({ riskLevel: 'toString' as RiskLevel }),
    ]);
    assert.match(md, /- Critical: 0/);
    assert.match(md, /- High: 0/);
    assert.doesNotMatch(md, /function toString/);
  });
});

it('reports an invalid overall score as unavailable', () => {
  for (const overallRiskScore of [Infinity, -Infinity, NaN]) {
    const md = buildReportMarkdown({ ...contract, overallRiskScore }, []);
    assert.match(md, /^Overall: Unavailable$/m);
  }
});

describe('awaiting-a-decision list', () => {
  const decided = { outcome: 'accepted' as const, note: '', updatedAt: '2026-12-06' };

  it('lists undecided clauses riskiest first and skips decided ones', () => {
    const md = buildReportMarkdown(contract, [
      clause({ id: 'a', number: '1.1', title: 'Term', riskLevel: 'low' }),
      clause({ id: 'b', number: '4.2', title: 'Indemnification', riskLevel: 'critical' }),
      clause({ id: 'c', number: '5', title: 'Fees', riskLevel: 'high', review: decided }),
    ]);
    assert.match(md, /## Awaiting a decision\n\n- 4\.2: Indemnification \(critical\)\n- 1\.1: Term \(low\)\n/);
    assert.doesNotMatch(md, /- 5: Fees/);
  });

  it('is omitted when every clause has a decision or there are no clauses', () => {
    assert.doesNotMatch(buildReportMarkdown(contract, [clause({ review: decided })]), /Awaiting a decision/);
    assert.doesNotMatch(buildReportMarkdown(contract, []), /Awaiting a decision/);
  });

  it('never lists a clause whose risk level is unexpected', () => {
    const md = buildReportMarkdown(contract, [clause({ riskLevel: 'toString' as RiskLevel })]);
    assert.doesNotMatch(md, /Awaiting a decision/);
  });
});

describe('decision summary', () => {
  const decided = (outcome: 'accepted' | 'revise' | 'escalate', note = '') => ({
    outcome,
    note,
    updatedAt: '2026-12-10',
  });

  it('counts decisions per outcome in a fixed order and skips undecided clauses', () => {
    const counts = countByDecision([
      clause({ id: 'a', review: decided('revise') }),
      clause({ id: 'b', review: decided('accepted') }),
      clause({ id: 'c', review: decided('accepted') }),
      clause({ id: 'd' }),
    ]);
    assert.deepEqual(counts, [
      { outcome: 'accepted', label: 'Accept as written', count: 2 },
      { outcome: 'revise', label: 'Request revision', count: 1 },
    ]);
  });

  it('keeps an outcome this build does not know under its own word', () => {
    const counts = countByDecision([
      clause({ id: 'a', review: { outcome: 'delegate' as never, note: '', updatedAt: '2026-12-10' } }),
      clause({ id: 'b', review: decided('accepted') }),
    ]);
    assert.deepEqual(counts, [
      { outcome: 'accepted', label: 'Accept as written', count: 1 },
      { outcome: 'delegate', label: 'delegate', count: 1 },
    ]);
  });

  it('puts the decision summary and the clauses needing attention before the clause text', () => {
    const md = buildReportMarkdown(contract, [
      clause({ id: 'a', number: '1.1', title: 'Term', riskLevel: 'low', review: decided('accepted') }),
      clause({ id: 'b', number: '4.2', title: 'Indemnification', riskLevel: 'critical', review: decided('revise', 'Cap it.') }),
      clause({ id: 'c', number: '9', title: 'Termination', riskLevel: 'high', review: decided('escalate') }),
    ]);
    assert.match(md, /## Decisions\n\n- Accept as written: 1\n- Request revision: 1\n- Escalate: 1\n/);
    assert.match(md, /Needs attention:\n\n- 4\.2: Indemnification \(critical\) - Request revision\n- 9: Termination \(high\) - Escalate\n/);
    assert.doesNotMatch(md, /- 1\.1: Term \(low\)/);
    assert.ok(md.indexOf('## Decisions') < md.indexOf('## 4.2: Indemnification'));
  });

  it('shows no attention list when every decision accepted the clause', () => {
    const md = buildReportMarkdown(contract, [clause({ review: decided('accepted') })]);
    assert.match(md, /## Decisions\n\n- Accept as written: 1\n/);
    assert.doesNotMatch(md, /Needs attention:/);
  });

  it('omits the whole section when nothing is decided', () => {
    assert.doesNotMatch(buildReportMarkdown(contract, [clause({})]), /## Decisions/);
    assert.doesNotMatch(buildReportMarkdown(contract, []), /## Decisions/);
  });
});

describe('an unfinished reading is stated in the report', () => {
  it('says nothing extra for a completed contract', () => {
    assert.equal(unfinishedReadingNote({ status: 'completed' }), null);
    const md = buildReportMarkdown(contract, [clause({})]);
    assert.doesNotMatch(md, /Reading not finished|Reading failed|Reading status:/);
  });

  it('warns that clauses may be missing while the reading is still running', () => {
    const md = buildReportMarkdown({ ...contract, status: 'processing' }, [clause({})]);
    assert.match(md, /Reading not finished: this report was exported while the contract was still being read, so clauses may be missing\./);
    // The warning comes before the score and the findings, not buried at the end.
    assert.ok(md.indexOf('Reading not finished') < md.indexOf('Overall:'));
    assert.ok(md.indexOf('Reading not finished') < md.indexOf('## Summary'));
  });

  it('says the reading failed rather than pretending the clauses are all there', () => {
    const md = buildReportMarkdown({ ...contract, status: 'failed' }, []);
    assert.match(md, /Reading failed: this report was exported after the reading failed, so clauses may be missing\./);
  });

  it('names any other status instead of guessing what it means', () => {
    assert.match(String(unfinishedReadingNote({ status: 'pending' })), /Reading status: pending/);
  });
});
