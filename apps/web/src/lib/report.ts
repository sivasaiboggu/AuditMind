import type { Clause, Contract, RiskLevel } from '@auditmind/shared-types';
import { boundedRiskScore } from './dashboard';
import { reviewLabels } from './review';

const RISK_ORDER: RiskLevel[] = ['critical', 'high', 'medium', 'low'];

/** Count clauses per risk level, in critical-first order. The lookup is
 * guarded against prototype keys: clause rows arrive from the API, so an
 * unexpected level such as "toString" must be ignored, not counted —
 * `counts["toString"] += 1` on a plain object would corrupt the counts
 * with a coerced function string instead. */
export function countByRisk(clauses: Clause[]): Record<RiskLevel, number> {
  const counts: Record<RiskLevel, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const clause of clauses) {
    if (Object.prototype.hasOwnProperty.call(counts, clause.riskLevel)) counts[clause.riskLevel] += 1;
  }
  return counts;
}

function clauseHeading(clause: Clause): string {
  const number = clause.number ? `${clause.number}: ` : '';
  return `## ${number}${clause.title}`;
}

/** File-safe name for the downloaded report, e.g. `auditmind-report-nda-2026-11-20.md`. */
export function reportFileName(contract: Contract, generatedAt = new Date()): string {
  const slug = contract.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'contract';
  const date = generatedAt.toISOString().slice(0, 10);
  return `auditmind-report-${slug}-${date}.md`;
}

/**
 * Build a plain-text Markdown risk report from the contract and its clauses.
 * Pure function: no network, no storage, no invented content — every line
 * comes from the contract record or the analysed clauses themselves.
 */
export function buildReportMarkdown(
  contract: Contract,
  clauses: Clause[],
  generatedAt = new Date(),
): string {
  const counts = countByRisk(clauses);
  const score = boundedRiskScore(contract.overallRiskScore);
  const lines: string[] = [
    `# Contract Risk Report: ${contract.name}`,
    '',
    `Generated ${generatedAt.toISOString().slice(0, 10)} by AuditMind.`,
    '',
    `Overall risk score: ${score === null ? 'Unavailable' : `${score} / 100`}`,
    '',
    '## Summary',
    '',
    `- Clauses analysed: ${clauses.length}`,
    `- Decisions recorded: ${clauses.filter((clause) => clause.review).length} of ${clauses.length}`,
    ...RISK_ORDER.map(
      (level) => `- ${level[0].toUpperCase()}${level.slice(1)} risk: ${counts[level]}`,
    ),
    '',
  ];

  if (clauses.length === 0) {
    lines.push('No clause results are available for this contract.', '');
  } else {
    for (const clause of clauses) {
      lines.push(
        clauseHeading(clause),
        '',
        `Risk level: ${clause.riskLevel}`,
        '',
      );
      // The evidence behind the tier, when the pipeline stored it — never
      // invented for clauses analysed before it was recorded.
      if (clause.matchedTerms && clause.matchedTerms.length > 0) {
        lines.push(`Matched words: ${clause.matchedTerms.join(', ')}`, '');
      }
      lines.push(
        clause.text,
        '',
        `Why it matters: ${clause.riskExplanation}`,
        '',
      );
      if (clause.suggestedRedline) {
        lines.push(`Suggested revision: ${clause.suggestedRedline}`, '');
      }
      if (clause.review) {
        lines.push(`Review decision: ${reviewLabels[clause.review.outcome]}`, '');
        if (clause.review.note) {
          lines.push('Reviewer note', '', ...clause.review.note.split(/\r?\n/).map((line) => `> ${line}`), '');
        }
      }
    }
  }

  lines.push(
    '---',
    '',
    'AI output needs legal review. This report is not legal advice.',
    '',
  );
  return lines.join('\n');
}
